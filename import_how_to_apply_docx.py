import argparse
import datetime as dt
import json
import re
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

from server import db


ROOT = Path(__file__).resolve().parent
DEFAULT_DOC = Path(r"C:\Users\lenovo\Downloads\government-services-how-to-apply-en-ta.docx")
DEFAULT_REPORT = ROOT / "how-to-apply-import-report.json"
NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}


def paragraphs_from_docx(path):
    with zipfile.ZipFile(path) as archive:
        root = ET.fromstring(archive.read("word/document.xml"))
    output = []
    for paragraph in root.findall(".//w:body/w:p", NS):
        text = "".join(node.text or "" for node in paragraph.findall(".//w:t", NS)).strip()
        if text:
            output.append(text)
    return output


def parse_docx(path):
    lines = paragraphs_from_docx(path)
    entries = []
    index = 0
    while index < len(lines):
        match = re.match(r"^(\d+)\.\s+(.+)$", lines[index])
        if not match or index + 1 >= len(lines) or not lines[index + 1].startswith("Link /"):
            index += 1
            continue
        number = int(match.group(1))
        name = match.group(2).strip()
        link_match = re.search(r"https?://\S+", lines[index + 1])
        link = link_match.group(0).rstrip(".,)") if link_match else ""
        cursor = index + 2
        while cursor < len(lines) and not lines[cursor].startswith("English —"):
            cursor += 1
        english_start = cursor + 1
        while cursor < len(lines) and not lines[cursor].startswith("தமிழ் —"):
            cursor += 1
        english = lines[english_start:cursor]
        tamil_start = cursor + 1
        while cursor < len(lines) and not lines[cursor].startswith("Required documents /"):
            cursor += 1
        tamil = lines[tamil_start:cursor]
        docs_en = lines[cursor] if cursor < len(lines) else ""
        docs_ta = lines[cursor + 1] if cursor + 1 < len(lines) and "தேவையான" in lines[cursor + 1] else ""
        entries.append({
            "number": number,
            "name": name,
            "link": link,
            "application_instructions": "\n".join(english),
            "application_instructions_ta": "\n".join(tamil),
            "required_documents": docs_en.split(":", 1)[1].strip() if ":" in docs_en else docs_en,
            "required_documents_ta": docs_ta.split(":", 1)[1].strip() if ":" in docs_ta else docs_ta,
        })
        index = cursor + 2
    return entries


def normalize(value):
    value = str(value or "").casefold()
    value = re.sub(r"[^\w\s]", " ", value, flags=re.UNICODE)
    return re.sub(r"\s+", " ", value).strip()


def load_services():
    with db() as conn:
        return conn.execute("SELECT id, name, department, official_website, required_documents, required_documents_en, required_documents_ta, application_instructions, application_instructions_ta, navigation_verification_status FROM services").fetchall()


def make_matches(entries, services):
    by_name = {}
    for service in services:
        by_name.setdefault(normalize(service.get("name")), []).append(service)
    results = []
    for entry in entries:
        matches = by_name.get(normalize(entry["name"]), [])
        if len(matches) == 1:
            service = matches[0]
            results.append({"entry": entry, "service": service, "match": "exact", "reason": "Exact normalized service name."})
        elif len(matches) > 1:
            results.append({"entry": entry, "service": None, "match": "ambiguous", "candidates": [s["id"] for s in matches], "reason": "Multiple services share the same normalized name."})
        else:
            results.append({"entry": entry, "service": None, "match": "unmatched", "reason": "No exact normalized service name match."})
    return results


def import_entries(doc_path, report_path, apply_changes):
    entries = parse_docx(doc_path)
    services = load_services()
    matches = make_matches(entries, services)
    counts = {
        "document_entries": len(entries),
        "database_services": len(services),
        "exact_matches": sum(1 for item in matches if item["match"] == "exact"),
        "updated": 0,
        "unmatched": sum(1 for item in matches if item["match"] == "unmatched"),
        "ambiguous": sum(1 for item in matches if item["match"] == "ambiguous"),
        "missing_english_instructions": sum(1 for item in entries if not item["application_instructions"].strip()),
        "missing_tamil_instructions": sum(1 for item in entries if not item["application_instructions_ta"].strip()),
        "unconfirmed_document_guidance": sum(1 for item in entries if not item["required_documents"].strip() or "not applicable" in item["required_documents"].casefold() or "could not be confirmed" in item["required_documents"].casefold()),
        "link_mismatches": 0,
    }
    if apply_changes:
        with db() as conn:
            for item in matches:
                if item["match"] != "exact":
                    continue
                entry = item["entry"]
                service = item["service"]
                existing_link = str(service.get("official_website") or "").strip()
                link = existing_link or entry["link"]
                if existing_link and entry["link"] and existing_link.rstrip("/") != entry["link"].rstrip("/"):
                    counts["link_mismatches"] += 1
                conn.execute(
                    """
                    UPDATE services SET
                      application_instructions=?, application_instructions_ta=?,
                      required_documents=?, required_documents_en=?, required_documents_ta=?,
                      official_website=CASE WHEN COALESCE(official_website, '')='' THEN ? ELSE official_website END,
                      navigation_verification_status=CASE WHEN COALESCE(navigation_verification_status, '')='verified' THEN navigation_verification_status ELSE 'partially_verified' END,
                      updated_at=?
                    WHERE id=?
                    """,
                    (entry["application_instructions"], entry["application_instructions_ta"], entry["required_documents"], entry["required_documents"], entry["required_documents_ta"], link, dt.datetime.now(dt.timezone.utc).isoformat(), service["id"]),
                )
                counts["updated"] += 1
    report = {
        "generated_at": dt.datetime.now(dt.timezone.utc).isoformat(),
        "document": str(doc_path),
        "applied": apply_changes,
        "counts": counts,
        "unmatched": [{"number": x["entry"]["number"], "name": x["entry"]["name"], "reason": x["reason"]} for x in matches if x["match"] == "unmatched"],
        "ambiguous": [{"number": x["entry"]["number"], "name": x["entry"]["name"], "candidates": x.get("candidates", []), "reason": x["reason"]} for x in matches if x["match"] == "ambiguous"],
        "link_mismatches": [{"number": x["entry"]["number"], "name": x["entry"]["name"], "database_link": x["service"].get("official_website"), "document_link": x["entry"]["link"]} for x in matches if x["match"] == "exact" and x["service"].get("official_website") and x["entry"]["link"] and x["service"].get("official_website").rstrip("/") != x["entry"]["link"].rstrip("/")],
    }
    Path(report_path).write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"applied": apply_changes, **counts}, ensure_ascii=False))
    return report


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--docx", default=str(DEFAULT_DOC))
    parser.add_argument("--report", default=str(DEFAULT_REPORT))
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    import_entries(Path(args.docx), Path(args.report), args.apply)


if __name__ == "__main__":
    main()
