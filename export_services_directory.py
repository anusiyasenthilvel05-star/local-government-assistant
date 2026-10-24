import datetime as dt
import argparse
import json
import re
from collections import defaultdict
from pathlib import Path
from urllib.parse import urlparse

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor



ROOT = Path(__file__).resolve().parent
DOCX_PATH = ROOT / "government-services-directory-A-to-Z.docx"
SUMMARY_PATH = ROOT / "government-services-directory-summary.txt"


def hyperlink(paragraph, text, url):
    relationship = paragraph.part.relate_to(url, "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink", is_external=True)
    link = OxmlElement("w:hyperlink")
    link.set(qn("r:id"), relationship)
    run = OxmlElement("w:r")
    props = OxmlElement("w:rPr")
    color = OxmlElement("w:color")
    color.set(qn("w:val"), "0563C1")
    underline = OxmlElement("w:u")
    underline.set(qn("w:val"), "single")
    props.append(color)
    props.append(underline)
    run.append(props)
    node = OxmlElement("w:t")
    node.text = text
    run.append(node)
    link.append(run)
    paragraph._p.append(link)


def add_field(paragraph, instruction):
    run = paragraph.add_run()
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = instruction
    separate = OxmlElement("w:fldChar")
    separate.set(qn("w:fldCharType"), "separate")
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run._r.extend([begin, instr, separate, end])


def shade(cell, fill):
    props = cell._tc.get_or_add_tcPr()
    shading = OxmlElement("w:shd")
    shading.set(qn("w:fill"), fill)
    props.append(shading)


def set_cell_margins(cell, top=100, start=120, bottom=100, end=120):
    props = cell._tc.get_or_add_tcPr()
    margins = props.first_child_found_in("w:tcMar")
    if margins is None:
        margins = OxmlElement("w:tcMar")
        props.append(margins)
    for key, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = margins.find(qn(f"w:{key}"))
        if node is None:
            node = OxmlElement(f"w:{key}")
            margins.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def is_url(value):
    parsed = urlparse(str(value or ""))
    return parsed.scheme in {"http", "https"} and bool(parsed.netloc)


def short_description(value):
    text = " ".join(str(value or "").split())
    if not text:
        return "Not available"
    sentences = re.split(r"(?<=[.!?])\s+", text)
    return " ".join(sentences[:2])[:600]


def fetch_services(input_json=None):
    if input_json:
        return json.loads(Path(input_json).read_text(encoding="utf-8"))
    from server import db
    with db() as conn:
        return conn.execute(
            "SELECT id, name, department, official_website, description, direct_service_url, navigation_verification_status FROM services"
        ).fetchall()


def set_document_defaults(doc):
    section = doc.sections[0]
    section.top_margin = Inches(0.65)
    section.bottom_margin = Inches(0.65)
    section.left_margin = Inches(0.72)
    section.right_margin = Inches(0.72)
    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "Aptos"
    normal.font.size = Pt(9.5)
    normal.paragraph_format.space_after = Pt(3)
    for name, size, color in (("Title", 22, "17365D"), ("Heading 1", 15, "17365D"), ("Heading 2", 11.5, "1F4E79")):
        style = styles[name]
        style.font.name = "Aptos Display" if name == "Title" else "Aptos"
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = RGBColor.from_string(color)
    footer = section.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    footer.add_run("Local Government Assistant | Complete Services Directory | Page ").font.size = Pt(8)
    add_field(footer, "PAGE")


def add_service_table(doc, service):
    table = doc.add_table(rows=4, cols=2)
    table.style = "Table Grid"
    table.autofit = False
    widths = (Inches(1.55), Inches(5.85))
    values = [
        ("Service Name", service["name"] or "Not available"),
        ("Department", service["department"] or "Not available"),
        ("Official Link", service.get("official_website") or "Not available"),
        ("What This Service Provides", short_description(service.get("description"))),
    ]
    for row, (label, value) in zip(table.rows, values):
        row.cells[0].width = widths[0]
        row.cells[1].width = widths[1]
        for cell in row.cells:
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            set_cell_margins(cell)
        shade(row.cells[0], "DCE6F1")
        p = row.cells[0].paragraphs[0]
        p.paragraph_format.space_after = Pt(0)
        run = p.add_run(label)
        run.bold = True
        run.font.size = Pt(8.5)
        out = row.cells[1].paragraphs[0]
        out.paragraph_format.space_after = Pt(0)
        if label == "Official Link" and is_url(value):
            hyperlink(out, value, value)
        else:
            out.add_run(value).font.size = Pt(8.5)
    doc.add_paragraph().paragraph_format.space_after = Pt(1)


def build_document(services):
    doc = Document()
    set_document_defaults(doc)
    title = doc.add_paragraph(style="Title")
    title.add_run("Local Government Assistant – Complete Government Services Directory")
    subtitle = doc.add_paragraph()
    subtitle.paragraph_format.space_after = Pt(10)
    subtitle.add_run(f"Generated {dt.date.today().strftime('%d %B %Y')} | {len(services)} services").italic = True
    intro = doc.add_paragraph()
    intro.add_run("About this directory. ").bold = True
    intro.add_run("This document lists every government service currently stored in the Local Government Assistant service catalog, arranged alphabetically by service name. Official links and descriptions are reproduced from the existing catalog; unavailable fields are identified rather than guessed.")
    doc.add_heading("Contents", level=1)
    toc = doc.add_paragraph()
    add_field(toc, 'TOC \\o "1-2" \\h \\z \\u')
    doc.add_page_break()
    doc.add_heading("Services A to Z", level=1)
    current_letter = None
    for service in services:
        name = (service.get("name") or "Not available").strip()
        letter = name[:1].upper() if name else "#"
        if letter != current_letter:
            current_letter = letter
            doc.add_heading(letter, level=1)
        doc.add_heading(name, level=2)
        add_service_table(doc, service)
    doc.core_properties.title = "Local Government Assistant Complete Government Services Directory"
    doc.core_properties.subject = "Complete A to Z government service directory"
    doc.core_properties.author = "Local Government Assistant"
    doc.save(DOCX_PATH)


def write_summary(services):
    missing_links = [s for s in services if not is_url(s.get("official_website"))]
    missing_departments = [s for s in services if not str(s.get("department") or "").strip()]
    missing_descriptions = [s for s in services if not str(s.get("description") or "").strip()]
    duplicates = defaultdict(list)
    for service in services:
        key = re.sub(r"\s+", " ", str(service.get("name") or "").strip().lower())
        duplicates[key].append(service.get("id"))
    suspected = {key: ids for key, ids in duplicates.items() if key and len(ids) > 1}
    lines = [
        "Local Government Assistant Services Directory Export",
        f"Generated: {dt.date.today().isoformat()}",
        f"Total records retrieved: {len(services)}",
        f"Exported records: {len(services)}",
        f"Missing or invalid official links: {len(missing_links)}",
        f"Missing department names: {len(missing_departments)}",
        f"Missing descriptions: {len(missing_descriptions)}",
        f"Suspected duplicate-name groups: {len(suspected)}",
        "",
        "No records were deleted, merged, or modified during export.",
    ]
    if suspected:
        lines.append("\nSuspected duplicates:")
        for name, ids in sorted(suspected.items()):
            lines.append(f"- {name}: {', '.join(str(item) for item in ids)}")
    SUMMARY_PATH.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return missing_links, missing_departments, missing_descriptions, suspected


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input-json", default="")
    args = parser.parse_args()
    services = fetch_services(args.input_json or None)
    services = sorted(services, key=lambda item: (str(item.get("name") or "").casefold(), str(item.get("id") or "")))
    build_document(services)
    missing_links, missing_departments, missing_descriptions, suspected = write_summary(services)
    print({"retrieved": len(services), "exported": len(services), "missing_links": len(missing_links), "missing_departments": len(missing_departments), "missing_descriptions": len(missing_descriptions), "suspected_duplicate_groups": len(suspected), "docx": str(DOCX_PATH), "summary": str(SUMMARY_PATH)})


if __name__ == "__main__":
    main()
