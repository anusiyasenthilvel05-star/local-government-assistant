"""Audit existing service destinations without inventing navigation instructions.

This is a resumable, idempotent batch check. It records reachability evidence in
service_navigation_research, but never marks a service verified merely because a
homepage responds and never overwrites existing service guidance.
"""

import argparse
import datetime as dt
import html
import json
import re
import time
import urllib.error
import urllib.request
from html.parser import HTMLParser

from server import db


USER_AGENT = "LocalGovernmentAssistant-navigation-audit/1.0"

GUIDANCE_COLUMNS = (
    "navigation_steps", "navigation_steps_ta", "direct_service_url",
    "portal_section", "portal_section_ta", "application_instructions",
    "application_instructions_ta", "application_tracking_instructions",
    "application_tracking_instructions_ta", "navigation_verification_status",
    "navigation_last_verified_at",
)


def now():
    return dt.datetime.now(dt.timezone.utc).isoformat()


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = []
        self.headings = []
        self.links = []
        self._tag = ""
        self._capture = None
        self._buffer = []

    def handle_starttag(self, tag, attrs):
        self._tag = tag.lower()
        if self._tag == "a":
            self.links.append(dict(attrs).get("href", ""))
        if self._tag == "title" or self._tag in {"h1", "h2", "h3"}:
            self._capture = self._tag
            self._buffer = []

    def handle_data(self, data):
        if self._capture:
            self._buffer.append(data)

    def handle_endtag(self, tag):
        tag = tag.lower()
        if self._capture == tag:
            value = " ".join("".join(self._buffer).split())
            if value:
                if tag == "title":
                    self.title.append(value[:300])
                else:
                    self.headings.append(value[:300])
            self._capture = None
            self._buffer = []
        self._tag = ""


def safe_url(value):
    value = str(value or "").strip()
    return value if value.startswith(("http://", "https://")) else ""


def fetch_evidence(url, timeout):
    if not url:
        return {"url": "", "reachable": False, "http_status": None, "title": "", "error": "no URL"}
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT}, method="GET")
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            body = response.read(256 * 1024).decode("utf-8", "replace")
            title = ""
            lower = body.lower()
            start = lower.find("<title")
            if start >= 0:
                start = body.find(">", start)
                end = lower.find("</title>", start + 1)
                if start >= 0 and end > start:
                    title = " ".join(body[start + 1:end].split())[:300]
            return {
                "url": url,
                "reachable": True,
                "http_status": getattr(response, "status", 200),
                "title": title,
                "final_url": response.geturl(),
                "error": "",
            }
    except urllib.error.HTTPError as exc:
        return {"url": url, "reachable": False, "http_status": exc.code, "title": "", "error": str(exc.reason)}
    except Exception as exc:
        return {"url": url, "reachable": False, "http_status": None, "title": "", "error": type(exc).__name__}


def fetch_page_evidence(url, timeout, service_name):
    if not url:
        return {"url": url, "reachable": False, "error": "no URL"}
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT}, method="GET")
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            body = response.read(512 * 1024).decode("utf-8", "replace")
            parser = PageParser()
            parser.feed(body)
            visible = " ".join(re.sub(r"<[^>]+>", " ", body).split())
            tokens = [t for t in re.findall(r"[a-z0-9]+", service_name.lower()) if len(t) > 2]
            haystack = " ".join(parser.title + parser.headings + [html.unescape(visible[:50000])]).lower()
            matched = sorted({token for token in tokens if token in haystack})
            return {
                "url": url,
                "reachable": True,
                "http_status": getattr(response, "status", 200),
                "final_url": response.geturl(),
                "title": parser.title[0] if parser.title else "",
                "headings": parser.headings[:20],
                "links": [link for link in parser.links if link][:50],
                "matched_service_terms": matched,
                "evidence_excerpt": html.unescape(visible[:1200]),
                "error": "",
            }
    except urllib.error.HTTPError as exc:
        return {"url": url, "reachable": False, "http_status": exc.code, "error": str(exc.reason)}
    except Exception as exc:
        return {"url": url, "reachable": False, "http_status": None, "error": type(exc).__name__}


def ensure_audit_table(conn):
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS service_navigation_research (
            service_id TEXT PRIMARY KEY,
            service_name TEXT NOT NULL,
            source_evidence TEXT NOT NULL DEFAULT '[]',
            research_status TEXT NOT NULL DEFAULT 'needs_verification',
            uncertainty_reason TEXT NOT NULL DEFAULT '',
            checked_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
        """
    )
    conn.execute("ALTER TABLE service_navigation_research ADD COLUMN IF NOT EXISTS research_notes TEXT NOT NULL DEFAULT ''")
    conn.execute("ALTER TABLE service_navigation_research ADD COLUMN IF NOT EXISTS researched_at TEXT")


def ensure_guidance_columns(conn):
    for column in GUIDANCE_COLUMNS:
        conn.execute(f"ALTER TABLE services ADD COLUMN IF NOT EXISTS {column} TEXT")


def audit_services(batch_size, delay, timeout, max_records, apply_changes, report_path):
    with db() as conn:
        ensure_guidance_columns(conn)
        if apply_changes:
            ensure_audit_table(conn)
        rows = conn.execute(
            """
            SELECT id, name, official_website, application_url, payment_url,
                   status_url, download_url, navigation_steps,
                   navigation_verification_status
            FROM services ORDER BY id
            """
        ).fetchall()

    if max_records:
        rows = rows[:max_records]

    counts = {"discovered": len(rows), "checked": 0, "existing_guidance": 0, "needs_verification": 0, "unresolved": 0}
    for offset in range(0, len(rows), batch_size):
        batch = rows[offset:offset + batch_size]
        with db() as conn:
            if apply_changes:
                ensure_audit_table(conn)
            for row in batch:
                sources = []
                seen = set()
                for key in ("official_website", "application_url", "payment_url", "status_url", "download_url"):
                    url = safe_url(row.get(key))
                    if url and url not in seen:
                        seen.add(url)
                        sources.append(fetch_evidence(url, timeout))
                        if delay:
                            time.sleep(delay)
                has_guidance = bool(str(row.get("navigation_steps") or "").strip())
                status = row.get("navigation_verification_status") or "needs_verification"
                reason = (
                    "Existing guidance retained; automated reachability does not verify exact menu paths."
                    if has_guidance else
                    "No service-specific navigation steps supplied; official destination requires manual verification."
                )
                if not sources:
                    reason = "No valid official source URL is stored for automated checking."
                elif not any(item.get("reachable") for item in sources):
                    reason = "Stored official sources were not reachable during this check."
                counts["checked"] += 1
                counts["existing_guidance"] += int(has_guidance)
                counts["needs_verification"] += int(status != "verified")
                counts["unresolved"] += int(not has_guidance or status != "verified")
                if apply_changes:
                    conn.execute(
                        """
                        INSERT INTO service_navigation_research (
                            service_id, service_name, source_evidence, research_status,
                            uncertainty_reason, checked_at, updated_at
                        ) VALUES (?,?,?,?,?,?,?)
                        ON CONFLICT(service_id) DO UPDATE SET
                            service_name=excluded.service_name,
                            source_evidence=excluded.source_evidence,
                            research_status=excluded.research_status,
                            uncertainty_reason=excluded.uncertainty_reason,
                            checked_at=excluded.checked_at,
                            updated_at=excluded.updated_at
                        """,
                        (row["id"], row["name"], json.dumps(sources, ensure_ascii=False), status, reason, now(), now()),
                    )
        print(json.dumps({"batch_start": offset, "batch_size": len(batch), "counts": counts}, ensure_ascii=False))
    report = {"complete": True, "counts": counts, "applied": apply_changes, "checked_at": now()}
    if report_path:
        with open(report_path, "w", encoding="utf-8") as handle:
            json.dump(report, handle, ensure_ascii=False, indent=2)
    return counts


def phase1_markdown(report):
    c = report["counts"]
    return "\n".join([
        "# Navigation Phase 1 Report", "",
        f"- Original sources: {report['original_sources']}",
        f"- Reachable sources: {report['reachable_sources']}",
        f"- Deferred unreachable sources: {report['unreachable_sources']}",
        f"- Distinct reachable service records: {report['reachable_service_records']}",
        f"- Services researched: {c['researched']}",
        f"- Services with persisted evidence: {c['updated']}",
        f"- Verified: {c['verified']}",
        f"- Partially verified: {c['partially_verified']}",
        f"- Needs verification: {c['needs_verification']}",
        f"- Detailed source failures: {c['source_failures']}", "",
        f"- Pending source entries listed for Phase 2: {len(report['pending_sources'])}", "",
        "Reachability and extracted page text do not prove an exact application path, fee, document checklist, or direct application URL. Those claims remain pending verification.", "",
        "## Phase 2 pending", "",
        "Unreachable sources and services without service-specific official evidence remain pending."
    ]) + "\n"


def research_phase1(batch_size, delay, timeout, max_records, apply_changes, report_json, report_md):
    with db() as conn:
        ensure_guidance_columns(conn)
        if apply_changes:
            ensure_audit_table(conn)
        audit_rows = conn.execute("SELECT service_id, service_name, source_evidence FROM service_navigation_research ORDER BY service_id").fetchall()

    scope = []
    pending_sources = []
    reachable_sources = 0
    unreachable_sources = 0
    for row in audit_rows:
        evidence = json.loads(row.get("source_evidence") or "[]")
        reachable = [item for item in evidence if item.get("reachable")]
        reachable_sources += len(reachable)
        unreachable_sources += len(evidence) - len(reachable)
        pending_sources.extend({"service_id": row["service_id"], "service_name": row["service_name"], "url": item.get("url", ""), "reason": "Deferred from Phase 1 because the original reachability audit could not reach this source."} for item in evidence if not item.get("reachable"))
        if reachable:
            scope.append({
                "service_id": row["service_id"],
                "service_name": row["service_name"],
                "sources": reachable,
                "deferred": [item for item in evidence if not item.get("reachable")],
            })
    if max_records:
        scope = scope[:max_records]

    counts = {"researched": 0, "updated": 0, "verified": 0, "partially_verified": 0, "needs_verification": 0, "source_failures": 0}
    services = []
    for offset in range(0, len(scope), batch_size):
        batch = scope[offset:offset + batch_size]
        for item in batch:
            detailed = [dict(source, phase1_status="deferred_unreachable") for source in item.get("deferred", [])]
            for source in item["sources"]:
                result = fetch_page_evidence(source.get("url", ""), timeout, item["service_name"])
                detailed.append(result)
                counts["source_failures"] += int(not result.get("reachable"))
                if delay:
                    time.sleep(delay)
            matched = sorted({term for source in detailed for term in source.get("matched_service_terms", [])})
            status = "partially_verified" if matched else "needs_verification"
            reason = (
                "Reachable official page contains service-name evidence; exact navigation, documents, and application claims still require verification."
                if matched else
                "Reachable source did not provide reliable service-specific text for automated extraction."
            )
            counts["researched"] += 1
            counts["updated"] += int(apply_changes)
            counts[status] += 1
            services.append({"service_id": item["service_id"], "service_name": item["service_name"], "research_status": status, "reason": reason, "sources": detailed})
            if apply_changes:
                with db() as conn:
                    ensure_audit_table(conn)
                    conn.execute(
                        "UPDATE service_navigation_research SET source_evidence=?, research_status=?, uncertainty_reason=?, research_notes=?, researched_at=?, updated_at=? WHERE service_id=?",
                        (json.dumps(detailed, ensure_ascii=False), status, reason, "Automated evidence only; no unsupported service fields were overwritten.", now(), now(), item["service_id"]),
                    )
                    if status == "partially_verified":
                        conn.execute("UPDATE services SET navigation_verification_status='partially_verified' WHERE id=? AND COALESCE(navigation_verification_status, '') <> 'verified'", (item["service_id"],))
        print(json.dumps({"batch_start": offset, "batch_size": len(batch), "counts": counts}, ensure_ascii=False), flush=True)

    report = {
        "complete": True, "phase": 1, "original_sources": 224,
        "reachable_sources": reachable_sources, "unreachable_sources": unreachable_sources,
        "reachable_service_records": len(scope), "counts": counts,
        "applied": apply_changes, "checked_at": now(), "services": services,
        "pending_sources": pending_sources,
    }
    with open(report_json, "w", encoding="utf-8") as handle:
        json.dump(report, handle, ensure_ascii=False, indent=2)
    with open(report_md, "w", encoding="utf-8") as handle:
        handle.write(phase1_markdown(report))
    print(json.dumps({"complete": True, "counts": counts, "reachable_service_records": len(scope), "applied": apply_changes}, ensure_ascii=False), flush=True)
    return report


def rebuild_phase1_report(report_json, report_md):
    with db() as conn:
        rows = conn.execute("SELECT service_id, service_name, source_evidence, research_status, uncertainty_reason FROM service_navigation_research ORDER BY service_id").fetchall()
    services = []
    pending_sources = []
    reachable_sources = 0
    unreachable_sources = 0
    counts = {"researched": 0, "updated": 0, "verified": 0, "partially_verified": 0, "needs_verification": 0, "source_failures": 0}
    for row in rows:
        evidence = json.loads(row.get("source_evidence") or "[]")
        reachable = [item for item in evidence if item.get("reachable") and item.get("phase1_status") != "deferred_unreachable"]
        deferred = [item for item in evidence if not item.get("reachable") or item.get("phase1_status") == "deferred_unreachable"]
        if not reachable:
            pending_sources.extend({"service_id": row["service_id"], "service_name": row["service_name"], "url": item.get("url", ""), "reason": "Deferred from Phase 1."} for item in deferred)
            unreachable_sources += len(deferred)
            continue
        reachable_sources += len(reachable)
        unreachable_sources += len(deferred)
        status = row.get("research_status") or "needs_verification"
        counts["researched"] += 1
        counts["updated"] += 1
        counts[status] = counts.get(status, 0) + 1
        services.append({"service_id": row["service_id"], "service_name": row["service_name"], "research_status": status, "reason": row.get("uncertainty_reason") or "", "sources": evidence})
        pending_sources.extend({"service_id": row["service_id"], "service_name": row["service_name"], "url": item.get("url", ""), "reason": "Deferred from Phase 1."} for item in deferred)
    report = {"complete": True, "phase": 1, "original_sources": 224, "reachable_sources": reachable_sources, "unreachable_sources": unreachable_sources, "reachable_service_records": len(services), "counts": counts, "applied": True, "checked_at": now(), "services": services, "pending_sources": pending_sources}
    with open(report_json, "w", encoding="utf-8") as handle:
        json.dump(report, handle, ensure_ascii=False, indent=2)
    with open(report_md, "w", encoding="utf-8") as handle:
        handle.write(phase1_markdown(report))
    print(json.dumps({"complete": True, "reachable_service_records": len(services), "pending_sources": len(pending_sources), "counts": counts}, ensure_ascii=False), flush=True)


def main():
    parser = argparse.ArgumentParser(description="Audit official service URLs in resumable batches.")
    parser.add_argument("--phase1", action="store_true", help="Research reachable audit sources and write phase reports.")
    parser.add_argument("--rebuild-phase1-report", action="store_true", help="Rebuild Phase 1 reports from persisted evidence without refetching.")
    parser.add_argument("--apply", action="store_true", help="Persist audit evidence; without this, perform a dry run.")
    parser.add_argument("--batch-size", type=int, default=20)
    parser.add_argument("--delay", type=float, default=1.0, help="Seconds between source requests.")
    parser.add_argument("--timeout", type=float, default=15.0)
    parser.add_argument("--max-records", type=int, default=0)
    parser.add_argument("--report", default="", help="Optional JSON report path.")
    parser.add_argument("--markdown-report", default="navigation-phase1-report.md")
    args = parser.parse_args()
    if args.rebuild_phase1_report:
        rebuild_phase1_report(args.report or "navigation-phase1-report.json", args.markdown_report)
        return
    if args.phase1:
        report_path = args.report or "navigation-phase1-report.json"
        research_phase1(
            max(1, args.batch_size), max(0, args.delay), max(1, args.timeout),
            max(0, args.max_records), args.apply, report_path, args.markdown_report,
        )
        return
    counts = audit_services(
        max(1, args.batch_size), max(0, args.delay), max(1, args.timeout),
        max(0, args.max_records), args.apply, args.report,
    )
    print(json.dumps({"complete": True, "counts": counts, "applied": args.apply}, ensure_ascii=False))


if __name__ == "__main__":
    main()
