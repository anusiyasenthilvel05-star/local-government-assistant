from pathlib import Path
from datetime import date
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "Government_Services_Directory_MCA_Project_Report.docx"

doc = Document()


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=100, start=120, bottom=100, end=120):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for m, v in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{m}"))
        if node is None:
            node = OxmlElement(f"w:{m}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(v))
        node.set(qn("w:type"), "dxa")


def set_table_borders(table, color="000000", size="6"):
    tbl = table._tbl
    tbl_pr = tbl.tblPr
    borders = tbl_pr.first_child_found_in("w:tblBorders")
    if borders is None:
        borders = OxmlElement("w:tblBorders")
        tbl_pr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        tag = f"w:{edge}"
        element = borders.find(qn(tag))
        if element is None:
            element = OxmlElement(tag)
            borders.append(element)
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), size)
        element.set(qn("w:space"), "0")
        element.set(qn("w:color"), color)


def set_page_border(section):
    sect_pr = section._sectPr
    borders = sect_pr.first_child_found_in("w:pgBorders")
    if borders is None:
        borders = OxmlElement("w:pgBorders")
        sect_pr.append(borders)
    borders.set(qn("w:offsetFrom"), "page")
    for edge in ("top", "left", "bottom", "right"):
        tag = f"w:{edge}"
        element = borders.find(qn(tag))
        if element is None:
            element = OxmlElement(tag)
            borders.append(element)
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), "8")
        element.set(qn("w:space"), "18")
        element.set(qn("w:color"), "000000")


def add_field(paragraph, instruction):
    run = paragraph.add_run()
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = instruction
    separate = OxmlElement("w:fldChar")
    separate.set(qn("w:fldCharType"), "separate")
    text = OxmlElement("w:t")
    text.text = "1"
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run._r.extend([begin, instr, separate, text, end])


def set_run_font(run, size=14, bold=False, italic=False, color="000000"):
    run.font.name = "Times New Roman"
    run._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    run.font.size = Pt(size)
    run.bold = bold
    run.italic = italic
    run.font.color.rgb = RGBColor.from_string(color)


def set_para(paragraph, align=WD_ALIGN_PARAGRAPH.JUSTIFY, before=0, after=8, line=1.5):
    fmt = paragraph.paragraph_format
    fmt.alignment = align
    fmt.space_before = Pt(before)
    fmt.space_after = Pt(after)
    fmt.line_spacing = line


def add_para(text="", bold_lead=None, align=WD_ALIGN_PARAGRAPH.JUSTIFY, after=8):
    p = doc.add_paragraph()
    set_para(p, align=align, after=after)
    if bold_lead and text.startswith(bold_lead):
        r = p.add_run(bold_lead)
        set_run_font(r, bold=True)
        r2 = p.add_run(text[len(bold_lead):])
        set_run_font(r2)
    else:
        r = p.add_run(text)
        set_run_font(r)
    return p


def add_bullets(items, numbered=False):
    for item in items:
        p = doc.add_paragraph(style="List Number" if numbered else "List Bullet")
        set_para(p, align=WD_ALIGN_PARAGRAPH.LEFT, after=4)
        r = p.add_run(item)
        set_run_font(r)


def add_heading(text, level=1):
    p = doc.add_heading(text, level=level)
    p.style.font.name = "Times New Roman"
    p.style._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    p.style.font.size = Pt(16 if level == 1 else 14)
    p.style.font.bold = True
    p.style.font.color.rgb = RGBColor(0, 0, 0)
    p.paragraph_format.space_before = Pt(12 if level == 1 else 8)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.line_spacing = 1.5
    for run in p.runs:
        set_run_font(run, size=16 if level == 1 else 14, bold=True, color="000000")
    return p


def add_table(headers, rows, widths=None):
    table = doc.add_table(rows=1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = True
    set_table_borders(table)
    hdr = table.rows[0].cells
    for i, h in enumerate(headers):
        hdr[i].text = ""
        p = hdr[i].paragraphs[0]
        set_para(p, align=WD_ALIGN_PARAGRAPH.CENTER, after=0, line=1.0)
        r = p.add_run(h)
        set_run_font(r, size=12, bold=True, color="000000")
        hdr[i].vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        set_cell_margins(hdr[i])
    for row_index, row in enumerate(rows):
        cells = table.add_row().cells
        for i, value in enumerate(row):
            cells[i].text = ""
            p = cells[i].paragraphs[0]
            set_para(p, align=WD_ALIGN_PARAGRAPH.LEFT, after=0, line=1.0)
            r = p.add_run(str(value))
            set_run_font(r, size=11)
            cells[i].vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            set_cell_margins(cells[i])
    if widths:
        for row in table.rows:
            for idx, width in enumerate(widths):
                row.cells[idx].width = Inches(width)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    return table


def page_break():
    doc.add_page_break()


def add_figure_placeholder(caption, instruction, lines=4):
    """Reserve a clearly labelled monochrome space for a student-supplied figure."""
    p = doc.add_paragraph()
    set_para(p, align=WD_ALIGN_PARAGRAPH.CENTER, before=8, after=4, line=1.0)
    r = p.add_run(caption)
    set_run_font(r, size=12, bold=True)
    box = doc.add_table(rows=1, cols=1)
    box.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(box, color="000000", size="8")
    cell = box.cell(0, 0)
    cell.text = ""
    set_cell_margins(cell, top=120, start=140, bottom=120, end=140)
    p = cell.paragraphs[0]
    set_para(p, align=WD_ALIGN_PARAGRAPH.CENTER, after=0, line=1.0)
    r = p.add_run(instruction + "\n" + ("\n" * lines))
    set_run_font(r, size=12, bold=False)
    doc.add_paragraph().paragraph_format.space_after = Pt(4)


def set_document_defaults():
    sec = doc.sections[0]
    sec.page_width = Inches(8.27)
    sec.page_height = Inches(11.69)
    sec.top_margin = Inches(1)
    sec.bottom_margin = Inches(1)
    sec.left_margin = Inches(1)
    sec.right_margin = Inches(1)
    set_page_border(sec)
    for s in doc.sections:
        set_page_border(s)
    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    normal.font.size = Pt(14)
    normal.paragraph_format.line_spacing = 1.5
    normal.paragraph_format.space_after = Pt(8)
    for style_name, size in (("Title", 22), ("Heading 1", 16), ("Heading 2", 14), ("Heading 3", 14)):
        style = doc.styles[style_name]
        style.font.name = "Times New Roman"
        style._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = RGBColor(0, 0, 0)
    footer = sec.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_para(footer, align=WD_ALIGN_PARAGRAPH.CENTER, after=0, line=1.0)
    add_field(footer, "PAGE")


set_document_defaults()

# Title page
p = doc.add_paragraph()
set_para(p, align=WD_ALIGN_PARAGRAPH.CENTER, after=18, line=1.5)
r = p.add_run("AN INTELLIGENT DIGITAL PLATFORM FOR DISCOVERING OFFICIAL LOCAL GOVERNMENT SERVICES, GUIDANCE, AND CITIZEN SUPPORT")
set_run_font(r, size=20, bold=True)
p = doc.add_paragraph()
set_para(p, align=WD_ALIGN_PARAGRAPH.CENTER, after=24)
r = p.add_run("MCA MINI / MAJOR PROJECT REPORT")
set_run_font(r, size=16, bold=True)
for text in [
    "A Project Report",
    "Submitted in partial fulfilment of the requirements for the degree of",
    "MASTER OF COMPUTER APPLICATIONS (MCA)",
    "",
    "Student Name: [Student Name]",
    "Register Number: [Register Number]",
    "Department: [Department Name]",
    "College: [College Name]",
    "University: [University Name]",
    "Project Guide: [Guide Name]",
    "Academic Year: [Academic Year]",
]:
    p = doc.add_paragraph()
    set_para(p, align=WD_ALIGN_PARAGRAPH.CENTER, after=6)
    r = p.add_run(text)
    set_run_font(r, size=14, bold=text in {"A Project Report", "MASTER OF COMPUTER APPLICATIONS (MCA)"})
page_break()

# Front matter
add_heading("BONAFIDE CERTIFICATE", 1)
add_para("This is to certify that the project report entitled “An Intelligent Digital Platform for Discovering Official Local Government Services, Guidance, and Citizen Support” is a bonafide record of the work carried out by [Student Name], Register Number [Register Number], in partial fulfilment of the requirements for the award of the degree of Master of Computer Applications during the academic year [Academic Year].")
add_para("Institutional and approval details require confirmation by the department. Signature fields are intentionally left as placeholders.")
add_para("Project Guide: ____________________        Head of Department: ____________________")
add_para("Date: ____________________             Place: ____________________")
page_break()

add_heading("DECLARATION", 1)
add_para("I, [Student Name], declare that this project report entitled “An Intelligent Digital Platform for Discovering Official Local Government Services, Guidance, and Citizen Support” is prepared for academic submission to [College Name]. The implementation description in this report is based on the project repository and available project evidence. Institutional details, signatures, and any independently collected evaluation data must be completed or confirmed by the student and department.")
add_para("Signature of the Student: ____________________")
add_para("Date: ____________________")
page_break()

add_heading("ACKNOWLEDGEMENT", 1)
add_para("I express my sincere gratitude to [Guide Name], the Department of [Department Name], and [College Name] for their academic guidance and support. I also acknowledge the official government sources, database documentation, browser platform documentation, and open technical standards that informed the implementation and evaluation of this project.")
add_para("The project is designed as an academic service-discovery application. Its purpose is to help citizens locate official government information while preserving the official government website as the place where applications and transactions are completed.")
page_break()

add_heading("ABSTRACT", 1)
add_para("Citizens often need to search across multiple government department websites and local-body portals to discover a service, identify the responsible department, understand the application process, and locate the correct official link. The Government Services Directory addresses this information-discovery problem through a database-backed web application for Tamil Nadu local-government services. The system provides a searchable directory, category and local-body filters, detailed service records, application instructions where available, required-document guidance, bilingual English/Tamil presentation, official-link navigation, authentication, user-owned convenience features, and an administrator service-management interface.")
add_para("The verified implementation uses a custom Python HTTP server, browser HTML/CSS/JavaScript, PostgreSQL accessed through psycopg, cookie-based sessions, password authentication, optional Google OAuth, SMTP password-reset support, browser Web Speech API voice search, and an optional retrieval-grounded AI assistant. The AI path searches the current services table before producing deterministic answers or optionally invoking a configured pre-trained provider; no model-training or fine-tuning pipeline was found. A bilingual Word-document import updated 209 exact service matches out of 213 records at the time of import, while four ambiguous matches were deliberately left unresolved.")
add_para("The system is a gateway and directory rather than a government transaction processor. It does not submit forms, collect payments, issue certificates, create official portal accounts, or automatically upload documents. Live PostgreSQL inspection during report preparation was blocked because the configured Supabase hostname did not resolve through DNS. Therefore, live row counts, live row-level-security policies, production deployment, and external service availability require final verification before institutional submission.")
page_break()

add_heading("TABLE OF CONTENTS", 1)
p = doc.add_paragraph()
set_para(p, align=WD_ALIGN_PARAGRAPH.LEFT, after=10)
add_field(p, 'TOC \\o "1-3" \\h \\z \\u')
add_para("In Microsoft Word, right-click the table of contents and select Update Field to refresh page numbers after editing.", align=WD_ALIGN_PARAGRAPH.LEFT)
page_break()

add_heading("LIST OF FIGURES", 1)
add_bullets([
    "Figure 4.1 Verified system architecture",
    "Figure 4.2 Service discovery and response data flow",
    "Figure 4.3 Conceptual entity relationship view",
])
page_break()

add_heading("LIST OF TABLES", 1)
add_bullets([
    "Table 2.1 Comparison of service-discovery approaches",
    "Table 3.1 Functional requirements and implementation status",
    "Table 3.2 Non-functional requirements",
    "Table 4.1 Confirmed database entities",
    "Table 5.1 Verified technology stack",
    "Table 6.1 Functional test cases and observed status",
    "Table 7.1 Objective achievement summary",
])
page_break()

add_heading("LIST OF ABBREVIATIONS", 1)
add_table(["Abbreviation", "Meaning"], [
    ("AI", "Artificial Intelligence"),
    ("API", "Application Programming Interface"),
    ("CRUD", "Create, Read, Update, Delete"),
    ("DB", "Database"),
    ("ER", "Entity Relationship"),
    ("HTTP", "Hypertext Transfer Protocol"),
    ("MCA", "Master of Computer Applications"),
    ("OAuth", "Open Authorization"),
    ("RAG", "Retrieval-Augmented Generation"),
    ("SMTP", "Simple Mail Transfer Protocol"),
    ("SQL", "Structured Query Language"),
    ("URL", "Uniform Resource Locator"),
])
page_break()

# Chapter 1
add_heading("CHAPTER I  INTRODUCTION", 1)
add_heading("1.1 Background", 2)
add_para("Digital government services are increasingly distributed across department portals, state-level e-governance systems, municipal websites, local-body pages, and official information resources. A citizen may know that an income certificate, birth certificate, property-tax service, land-record service, or welfare scheme exists, but still need to identify the responsible authority, the correct portal, the documents to prepare, and the steps required to reach the relevant online or offline process. A directory that organises these discovery tasks can reduce unnecessary searching while still directing citizens to the authoritative government source.")
add_para("The Government Services Directory is an academic web application that addresses this discovery and guidance problem for Tamil Nadu local-government services. Its central principle is that the application provides information and navigation support, whereas the official government website remains responsible for the actual application, payment, certificate, record, or transaction. This boundary is expressed in the project README and in the user interface policy messages.")
add_heading("1.2 Problem Statement", 2)
add_para("The problem is the fragmentation and uneven accessibility of government-service information. Service details may be distributed across multiple official websites, and a general department homepage may not reveal the exact menu, application route, document checklist, or tracking option. In addition, a stored link can become outdated or may lead to a portal homepage rather than a direct service page. These conditions create uncertainty and increase the effort required from citizens, especially users unfamiliar with government terminology or online portals.")
add_heading("1.3 Need for the Project", 2)
add_para("A central directory is useful because it can provide a consistent vocabulary for service names, categories, departments, eligibility, documents, application guidance, and links. It can also provide bilingual presentation and search assistance. The implementation is especially useful as a navigation layer: it avoids pretending to be the official transaction system and instead gives the citizen a structured route to the official source.")
add_heading("1.4 Objectives", 2)
add_bullets([
    "Maintain an organised database-backed directory of government services.",
    "Enable service search and filtering by category and local-body coverage.",
    "Display service names, descriptions, departments, eligibility, documents, processing information, and fees where data exists.",
    "Display service-specific application instructions in English and Tamil where imported or stored.",
    "Provide existing official website, application, payment, status, and download links without fabricating URLs.",
    "Support authenticated functions such as bookmarks, recent visits, feedback, settings, and form-assist details.",
    "Provide an authorized administrative workflow for service CRUD and link/report management.",
    "Provide browser voice search and an optional database-grounded AI assistant.",
])
add_para("The directory, service details, authentication, user-scoped features, administration, voice-search code, and AI endpoint are implemented in the inspected repository. Complete official-link verification, live deployment verification, live row-level-security verification, and exhaustive Tamil content quality remain subject to confirmation.")
add_heading("1.5 Scope", 2)
add_para("The scope includes Tamil Nadu local-government service discovery, catalog search, service-detail presentation, bilingual content fields, official-link navigation, authenticated convenience functions, admin maintenance, and optional guidance features. The scope does not include direct government application submission, payment processing, issuance of certificates, automatic official-portal login, CAPTCHA or OTP automation, or automatic government-record retrieval.")
add_heading("1.6 Organization Profile", 2)
add_para("This project was not developed for a specific company or external organisation. It is an academic MCA mini/major project developed as a Government Services Directory and citizen-support application. Institutional details and student information are intentionally retained as placeholders on the title and certification pages until confirmed by the department.")
add_heading("1.7 Intended Users", 2)
add_bullets([
    "Visitors who need to browse or search for an official service.",
    "Registered citizens who want saved services, recent visits, feedback, and form-assist information.",
    "Administrators who maintain service records and review broken-link reports and feedback.",
    "Academic evaluators who need a demonstrable example of a database-backed e-governance information system.",
])
add_heading("1.8 Benefits", 2)
add_para("The likely benefits are improved discoverability, reduced search effort, a clearer separation between information and transactions, and a reusable structure for future service updates. These are design benefits; the repository does not contain a measured citizen-adoption study or a validated social-impact survey. The application also provides an educational example of integrating a browser interface, relational database, authentication, role-based administration, and optional AI retrieval.")
add_heading("1.9 Chapter Organisation", 2)
add_para("Chapter 1 introduces the problem and objectives. Chapter 2 reviews related e-governance and service-discovery approaches. Chapter 3 analyses requirements and feasibility. Chapter 4 explains system design, architecture, actors, data flow, and database entities. Chapter 5 describes implementation modules and technology choices. Chapter 6 presents testing, observed results, limitations, and evaluation. Chapter 7 concludes the report and proposes future improvements. References and appendices provide sources, demonstration steps, requirements, database-field notes, and test summaries.")
page_break()

# Chapter 2
add_heading("CHAPTER II  LITERATURE REVIEW", 1)
add_heading("2.1 Relevance of Existing Systems", 2)
add_para("Reviewing government portals and service-discovery systems is relevant because the project does not replace those systems. It organises access to them. Official portals provide the authoritative transaction context, while a directory can improve discovery, classification, and user orientation. The distinction is important: a portal homepage, a direct service page, an application form, and a payment or login page are different destinations and should not be described as interchangeable.")
add_heading("2.2 Government Department Websites", 2)
add_para("Department websites normally publish departmental responsibilities, schemes, notices, forms, contact details, and links to service portals. Their strength is authority and ownership of information. Their limitation from a citizen-discovery perspective is that a user may need to understand the department structure before locating the relevant service. The project therefore stores department information alongside a service record and links back to the official site.")
add_heading("2.3 State and Local-Body Portals", 2)
add_para("State e-governance portals and local-body portals can provide online application, payment, status, and certificate workflows. The project research artifacts reference official domains including Tamil Nadu urban ePay and planning-permission resources, but the report does not claim that every source is current or direct. The phase-1 navigation report explicitly distinguishes reachable source pages from verified service-specific instructions.")
add_heading("2.4 Search-Based Information Systems", 2)
add_para("A conventional search-based system indexes records and matches user input against fields. The directory UI uses client-side filtering over the catalog loaded from the backend. The AI endpoint adds server-side normalization, intent detection, scoring, and optional generation. This layered design allows useful deterministic behavior even when an AI key is absent.")
add_heading("2.5 Comparison with the Government Services Directory", 2)
add_table(["Criterion", "Department site", "State/local portal", "This project"], [
    ("Information centralisation", "Department-specific", "Portal-specific", "Directory across catalog records"),
    ("Search", "Depends on site", "Depends on portal", "Client-side catalog search plus AI matching"),
    ("Department classification", "Usually authoritative", "Usually contextual", "Stored service field"),
    ("Application instructions", "May be present", "May be present", "Stored when available; verification status retained"),
    ("Required documents", "May be authoritative", "May be authoritative", "Stored guidance; incomplete items are not proof"),
    ("Official links", "Native destination", "Native destination", "Existing stored URLs opened externally"),
    ("Bilingual support", "Varies by source", "Varies by source", "English/Tamil UI and service fields where available"),
    ("Authentication", "Portal-specific", "Portal-specific", "Gateway account for convenience functions"),
    ("Administration", "Owner-controlled", "Owner-controlled", "Role-protected service CRUD"),
    ("Evidence status", "Source-owned", "Source-owned", "Research artifacts distinguish partial/unverified"),
])
add_heading("2.6 Research Gap", 2)
add_para("The practical gap addressed by the project is not the absence of government portals. It is the difficulty of discovering and comparing service information distributed across those portals. The project attempts to fill that gap through a searchable, bilingual directory that stores service context and directs citizens to official websites. It does not claim to be the first such system; it is an academic implementation of a focused service-discovery layer.")
add_heading("2.7 Chapter Summary", 2)
add_para("Existing government systems provide authoritative transactions, while the project contributes organisation, search, guidance presentation, user convenience features, and administrative catalog maintenance. The comparison also shows why the project must preserve official links and clearly label information that has not been verified.")
page_break()

# Chapter 3
add_heading("CHAPTER III  SYSTEM ANALYSIS / PROBLEM DEFINITION", 1)
add_heading("3.1 Requirement Analysis Approach", 2)
add_para("The repository shows an iterative implementation approach rather than a formally documented named methodology. Features were added around an existing service directory: catalog loading, authentication, private user modules, administration, bilingual fields, guidance import, navigation research, and AI assistance. This report describes that actual evidence instead of claiming a formal Agile, Waterfall, or Scrum process that was not documented.")
add_heading("3.2 Functional Requirements", 2)
add_table(["ID", "Requirement", "Implementation status", "Evidence"], [
    ("FR-01", "View the service directory", "Implemented", "GET /api/bootstrap; renderDirectory()"),
    ("FR-02", "Search and filter services", "Implemented", "filteredServices(); category/local-body controls"),
    ("FR-03", "Open service details", "Implemented", "openService(serviceId); service dialog"),
    ("FR-04", "View department and guidance", "Implemented where data exists", "service payload and details grid"),
    ("FR-05", "View required documents", "Implemented where data exists", "documents fields in service payload"),
    ("FR-06", "Open official links", "Implemented", "officialWebsite/applicationLink and new-tab handlers"),
    ("FR-07", "Register and log in", "Implemented in code", "POST /api/register and /api/login"),
    ("FR-08", "Google OAuth", "Implemented in code; external configuration required", "Google OAuth routes and state table"),
    ("FR-09", "Password reset", "Implemented in code; SMTP required", "reset token and SMTP functions"),
    ("FR-10", "User bookmarks and visits", "Implemented", "bookmarks and recent_visits routes"),
    ("FR-11", "Profile Vault and document notes", "Implemented", "profile_vault and document_checklist"),
    ("FR-12", "Admin service CRUD", "Implemented", "admin APIs and admin.html"),
    ("FR-13", "Voice search", "Implemented where browser supports it", "Web Speech API"),
    ("FR-14", "AI-assisted service help", "Implemented with optional providers", "/api/ai/chat and retrieval"),
    ("FR-15", "Full official-link verification", "Partially implemented", "research reports preserve pending states"),
])
add_heading("3.3 Non-Functional Requirements", 2)
add_table(["Quality", "Importance", "Actual status"], [
    ("Usability", "Citizens need simple discovery and clear details", "Responsive UI and structured views are implemented; formal usability study not found"),
    ("Performance", "Search should respond quickly", "Client-side filtering avoids a query per keystroke; measurements not collected"),
    ("Reliability", "Official links and data should remain useful", "Errors are handled, but external portal availability is outside the system"),
    ("Maintainability", "Services and guidance change", "Admin CRUD and migrations support updates; translation mechanisms are not fully unified"),
    ("Security", "Accounts and admin operations need protection", "Server-side sessions, role checks, hashes, URL validation, and rate limits exist; production hardening needs review"),
    ("Privacy", "Profile data is user-owned", "Private routes are user-scoped; live RLS and deployment configuration require verification"),
    ("Accessibility", "Users need readable labels and controls", "ARIA/status elements exist; complete accessibility audit was not performed"),
    ("Scalability", "Catalog may grow", "Dynamic database retrieval and batch scripts exist; no load test was performed"),
    ("Compatibility", "Citizens use different browsers", "Browser APIs are feature-detected; Web Speech and BarcodeDetector vary by browser"),
    ("Data accuracy", "Incorrect instructions can mislead citizens", "Verification statuses and evidence reports exist; complete verification is pending"),
])
add_heading("3.4 Software Requirements", 2)
add_bullets([
    "Python runtime with the dependencies imported by server.py, including psycopg and python-dotenv.",
    "A PostgreSQL-compatible database reachable through DATABASE_URL.",
    "A modern web browser with JavaScript enabled.",
    "Optional SMTP configuration for password-reset delivery.",
    "Optional Google OAuth configuration for Google login/register.",
    "Optional AI and web-search provider keys for external fallback behavior.",
])
add_heading("3.5 Hardware Requirements", 2)
add_para("The repository does not publish measured hardware requirements. Reasonable development requirements are a computer capable of running Python and a modern browser, sufficient memory for a local server and browser, and network access to PostgreSQL and official providers. These are recommendations, not measured acceptance thresholds.")
add_heading("3.6 Feasibility Study", 2)
add_heading("3.6.1 Technical Feasibility", 3)
add_para("The system is technically feasible because it uses a small Python server, standard browser APIs, a relational database, and ordinary HTTP/JSON integration. The current repository demonstrates the major flows. The main technical dependency is reliable PostgreSQL connectivity and correct external configuration.")
add_heading("3.6.2 Operational Feasibility", 3)
add_para("The directory matches a practical citizen workflow: search, inspect, and open the official source. Administrators can maintain records through the protected dashboard. Operational success depends on keeping data and URLs current.")
add_heading("3.6.3 Economic Feasibility", 3)
add_para("The project uses standard Python and browser technologies and does not require a new paid dependency for local catalog behavior. Optional AI, web search, SMTP, hosting, and database services may have provider costs. No approved budget or cost study is present in the repository.")
add_heading("3.6.4 Schedule Feasibility", 3)
add_para("The existing modular structure supports incremental work: schema changes, frontend rendering, import scripts, research scripts, and admin fields are separate concerns. A complete research refresh remains an ongoing activity rather than a proven one-time completion.")
add_heading("3.6.5 Legal, Privacy, and Ethical Feasibility", 3)
add_para("The gateway boundary is ethically important: it does not impersonate an official portal or automatically submit citizen transactions. Privacy risks remain for stored profile details and session records, so production use requires clear consent, retention rules, HTTPS, secret management, and confirmation of database policies.")
page_break()

# Chapter 4
add_heading("CHAPTER IV  SYSTEM DESIGN / METHODOLOGY", 1)
add_heading("4.1 Design Overview", 2)
add_para("The design separates presentation, request routing, authentication, persistent data, optional external providers, and official government destinations. The browser is responsible for display and interaction. The Python server is responsible for credentials, session validation, authorization, database access, and provider calls. The database is the source of truth for service records and user-owned gateway data.")
add_heading("4.2 System Architecture", 2)
add_para("Figure 4.1 describes the verified architecture. The browser loads static HTML, CSS, and JavaScript. Same-origin fetch requests reach GatewayHandler in server.py. The server uses psycopg and DATABASE_URL to access PostgreSQL/Supabase. Optional integrations include Google OAuth, SMTP, OpenAI Responses API, official-domain web search, and browser-native APIs.")
add_figure_placeholder("Figure 4.1  System Architecture", "Insert the verified system architecture diagram here: Browser → Frontend → Python server → PostgreSQL/Supabase → External providers and official portals.", lines=5)
add_heading("4.3 Data Flow", 2)
add_para("For public service discovery, the browser requests bootstrap data, the server selects services, maps rows to a safe public payload, and returns JSON. For a private request, the server first reads the HttpOnly session cookie, obtains the user record, checks authorization or vault requirements, executes a user-scoped query, and returns only permitted data. For an admin change, the server validates URLs and fields, checks the role, updates the service row, and returns a refreshed representation.")
add_figure_placeholder("Figure 4.2  Service Discovery and Response Data Flow", "Insert the data-flow diagram here: User action → Frontend event → API route → Database query → JSON response → UI rendering.", lines=5)
add_heading("4.4 Actors and Use Cases", 2)
add_table(["Actor", "Primary use cases"], [
    ("Visitor", "Open home page, browse services, search, filter, read details, open official links, use supported voice search"),
    ("Registered user", "All visitor use cases plus login, bookmarks, recent visits, feedback, Profile Vault, portal notes, document checklist, settings, locks"),
    ("Administrator", "Admin login, service create/read/update/delete, report review, feedback view, ratings availability view, link-history view"),
    ("External official portal", "Receives the citizen after the gateway opens the stored official URL; completes the real transaction"),
])
add_heading("4.5 Conceptual Entity Relationship View", 2)
add_figure_placeholder("Figure 4.3  Conceptual Entity Relationship Diagram", "Insert the ER diagram here showing users, services, sessions, bookmarks, recent visits, feedback, profile vault, settings, documents, and reports.", lines=5)
add_heading("4.6 Database Design", 2)
add_table(["Entity", "Key", "Purpose"], [
    ("users", "id; unique email", "Gateway identity, password hash, role, Google provider metadata"),
    ("services", "text id", "Government service catalog and bilingual/navigation fields"),
    ("sessions", "token", "Active session and vault timeout"),
    ("bookmarks", "user_id + service_id", "Saved service relationship"),
    ("recent_visits", "id", "User service history"),
    ("profile_vault", "user_id", "One form-assist profile per user"),
    ("portal_accounts", "id", "Portal notes and password hints"),
    ("document_checklist", "id", "Document checklist metadata"),
    ("user_settings", "user_id", "Notifications and lock preferences"),
    ("vault_security", "user_id", "PIN/pattern hashes and protected modules"),
    ("feedback / broken_link_reports", "id", "User feedback and link reports"),
    ("oauth_states / password_reset_tokens", "hashed token keys", "Short-lived authentication workflow records"),
])
add_heading("4.7 Design Boundaries", 2)
add_para("The database stores gateway catalog and support data, not government application records. The official link is an external boundary. The project should therefore report missing or unverified information rather than fill it with invented instructions. The design also avoids exposing private profile data in the public bootstrap payload.")
page_break()

# Chapter 5
add_heading("CHAPTER V  IMPLEMENTATION", 1)
add_heading("5.1 Programming Environment", 2)
add_para("The implementation uses Python, the standard-library HTTP server, browser HTML/CSS/JavaScript, PostgreSQL through psycopg, and python-dotenv. The repository has no package.json, requirements file, or frontend framework configuration. The local launcher scripts use the bundled Python runtime and run server.py.")
add_heading("5.2 Home and Navigation Module", 2)
add_para("`static/index.html` provides the fixed shell: sidebar navigation, page title, language control, dark-mode control, authentication buttons, status area, dialogs, and the AI panel. `setView()` and `render()` in `static/app.js` select the visible module. `loadBootstrap()` obtains the catalog and user state, while `clearPrivateSessionState()` removes private state after logout.")
add_figure_placeholder("Figure 5.1  Home Page and Navigation", "Insert a screenshot of the home page showing the header, navigation, language switcher, search area, and service categories.", lines=4)
add_heading("5.3 Government Service Directory", 2)
add_para("The backend selects all rows from services in `bootstrap()`. `service_row_to_payload()` exposes the public service fields and maps URL fields into browser-friendly names. The directory displays cards with translated display helpers, status labels, and actions. The browser keeps the current catalog in state and applies client-side filters.")
add_figure_placeholder("Figure 5.2  Government Service Directory", "Insert a screenshot of the service directory showing service cards, search, category filter, and local-body filter.", lines=4)
add_heading("5.4 Service Search and Filtering", 2)
add_para("The normal directory search is conventional programmed filtering. The input is combined with category and local-body selection, then `filteredServices()` checks a searchable text haystack. The AI search is a separate backend pipeline and should not be confused with the normal directory filter.")
add_heading("5.5 Service Details, How to Apply, and Documents", 2)
add_para("`openService()` opens the selected service and displays its fields. Required documents appear in the main detail grid. The current `serviceGuidance()` creates one How to Apply expandable section and reads the selected service's English or Tamil application instructions. The Word-document importer populated 209 exact matches; four ambiguous entries were not guessed. Navigation research fields retain verification status and timestamps when available.")
add_figure_placeholder("Figure 5.3  Service Details and How to Apply", "Insert a screenshot of a service details view showing description, department, required documents, How to Apply, and Official Website.", lines=4)
add_heading("5.6 Official Website Navigation", 2)
add_para("The gateway preserves stored URLs and opens official destinations in a new browser tab. Admin URL validation accepts only HTTP(S) forms. Research scripts can record reachable source evidence, but the implementation does not claim that every reachable URL is a direct service application page. A department homepage must be described as a homepage, not as a verified form.")
add_heading("5.7 Registration, Login, and Session Management", 2)
add_para("The browser submits credentials to `/api/register` or `/api/login`. The backend normalizes email, validates the request, verifies or stores a password hash, creates a session row, and sets a cookie. Logout deletes the session row. Google OAuth uses a short-lived hashed state and then creates the same normal session type after verified database checks. Password reset uses hashed expiring tokens and SMTP delivery when configured.")
add_heading("5.8 User Profile and Preferences", 2)
add_para("Authenticated users can store form-assist profile fields, bookmarks, visits, settings, portal account notes, document checklist metadata, feedback, and broken-link reports. The server protects private modules with session checks and optional PIN/pattern vault checks. The application intentionally does not store real portal passwords or automatically submit forms.")
add_heading("5.9 Administrator Dashboard and Service Management", 2)
add_para("`static/admin.html` provides overview metrics, service management, broken-link reports, feedback, ratings availability, and link history. The backend applies `require_admin_json()` to admin endpoints. Service creation validates required fields and URLs, edit preserves the service ID and records changed links, and delete removes the service and selected dependent gateway records. User management and role administration were not found.")
add_figure_placeholder("Figure 5.4  Administrator Dashboard and Service Management", "Insert a screenshot of the admin dashboard and service editor. Do not include real credentials, private user records, or secret values.", lines=4)
add_heading("5.10 Voice Search", 2)
add_para("The microphone control uses the browser's Web Speech API. It selects `ta-IN` or `en-IN`, receives a transcript, updates the normal search state, and rerenders the directory. Unsupported browsers and recognition errors produce user-facing messages. The AI microphone sends a transcript to the AI chat endpoint; it is separate from normal catalog filtering.")
add_figure_placeholder("Figure 5.5  Voice Search Workflow", "Insert a workflow diagram or screenshot showing microphone activation, speech recognition, transcript, search, and displayed results.", lines=4)
add_heading("5.11 AI Integration", 2)
add_para("The implemented AI assistant is a retrieval-grounded feature. The backend normalizes Tamil and English expressions, searches the services table, scores matches, detects intent, and returns a focused answer. Without an AI key, deterministic database formatting remains available. With the configured OpenAI provider, a selected service summary and question are sent to the Responses API. Official-domain web search is optional and restricted to government-domain results. No training, fine-tuning, embeddings, vector database, or model checkpoint was found.")
add_figure_placeholder("Figure 5.6  AI Retrieval-Grounded Answer Workflow", "Insert a workflow diagram showing question, service matching, database context, local model/provider, answer validation, and response.", lines=4)
add_heading("5.12 Logging and Error Handling", 2)
add_para("HTTP access logging is suppressed by the custom handler. Provider failures and selected operational errors are written to the server process output or launcher log files. The frontend uses status text, toast messages, console errors, and retry actions. No complete persistent audit trail was confirmed; service link history is a focused administrative history rather than a general event log.")
add_heading("5.13 Database Integration", 2)
add_para("The active database client is created from `DATABASE_URL` in `_new_pg_connection()`. The connection wrapper translates placeholder styles, supports dictionary rows, commits normal context exits, and rolls back exceptions. Public and private bootstrap paths use different payloads so private records are not sent to visitors.")
page_break()

# Chapter 6
add_heading("CHAPTER VI  RESULTS AND DISCUSSION", 1)
add_heading("6.1 Evaluation Purpose", 2)
add_para("Testing evaluates whether the implemented functions satisfy the directory, authentication, administration, guidance, language, AI, and browser-integration objectives. Because this report is based on repository evidence and a current DNS limitation, tests are reported conservatively. A function found in code is not treated as a successful live integration unless it was actually executed and observed.")
add_heading("6.2 Test Environment", 2)
add_para("The inspected environment is a Windows project directory using the bundled Python runtime and a browser-oriented static frontend. The intended database is PostgreSQL/Supabase through DATABASE_URL. The live database connection could not be established during report generation because the configured Supabase hostname failed DNS resolution. Therefore, live database and external provider cases remain pending verification.")
add_heading("6.3 Functional Test Cases", 2)
add_table(["ID", "Feature", "Test action", "Expected result", "Actual result", "Status"], [
    ("T01", "Python syntax", "Compile server and project scripts", "No syntax errors", "Passed", "Pass"),
    ("T02", "JavaScript syntax", "Run node check on static/app.js", "No syntax errors", "Passed", "Pass"),
    ("T03", "Public bootstrap", "Request catalog from live server", "Services returned", "Not executed in this report", "Pending verification"),
    ("T04", "Directory search", "Search for an existing service", "Relevant service cards appear", "Code path verified; runtime pending", "Pending verification"),
    ("T05", "Service details", "Open a service card", "Correct selected record appears", "Code path verified; runtime pending", "Pending verification"),
    ("T06", "How to Apply", "Expand guidance", "Selected service instructions appear", "Importer and renderer verified in code", "Partial"),
    ("T07", "Required Documents", "Open details", "Documents appear once in main grid", "Renderer code verified", "Partial"),
    ("T08", "Official link", "Click main official button", "Correct stored URL opens", "Code path verified; destination pending", "Pending verification"),
    ("T09", "Registration", "Submit valid account", "User row created", "Not live tested because DB DNS failed", "Pending verification"),
    ("T10", "Login", "Submit valid credentials", "Session cookie and private bootstrap", "Not live tested", "Pending verification"),
    ("T11", "Invalid login", "Submit incorrect password", "Error response and no session", "Code path verified", "Partial"),
    ("T12", "Google login", "Complete OAuth flow", "Verified email rules and session", "External credentials/configuration unavailable", "Pending verification"),
    ("T13", "Password reset", "Request reset email", "Generic response and SMTP delivery", "Code path verified; delivery pending", "Partial"),
    ("T14", "Admin authorization", "Call admin route without admin", "HTTP 403", "Server-side check verified in code", "Partial"),
    ("T15", "Admin CRUD", "Create/update/delete service", "Validated database change", "Not live tested", "Pending verification"),
    ("T16", "Language", "Switch English/Tamil", "Visible labels rerender", "Code paths verified; exhaustive UI audit pending", "Partial"),
    ("T17", "Voice search", "Use microphone in supported browser", "Transcript reaches search", "Code path verified; browser pending", "Partial"),
    ("T18", "AI chat", "Ask for application guidance", "Database-grounded focused answer", "Code path verified; live DB/provider pending", "Partial"),
    ("T19", "Database connectivity", "Connect with DATABASE_URL", "PostgreSQL connection", "DNS resolution failed for configured host", "Fail / configuration issue"),
])
add_heading("6.4 Import and Research Results", 2)
add_para("The saved Word import report records 213 document entries and 213 database services at import time. It applied 209 exact matches, left four ambiguous records unchanged, found no unmatched records, and recorded 69 cases where document guidance was not confirmed. The navigation phase-1 report records 224 original sources, 132 reachable sources, 92 deferred sources, 121 distinct reachable service records, 78 partially verified services, 43 needing verification, and no fully verified services. These figures are repository evidence from the saved reports, not a claim that every official service route is current.")
add_heading("6.5 Security and Privacy Testing Discussion", 2)
add_para("The source contains server-side role checks, session checks, user-scoped queries, hashed password/reset credentials, URL validation, admin login lockout, and protected vault routes. A live penetration test, cross-user isolation test against the running database, CSRF assessment, and Supabase RLS verification were not completed in this report. They should be performed before production deployment.")
add_heading("6.6 Usability and Compatibility Discussion", 2)
add_para("The frontend includes responsive CSS, dialogs, labels, status regions, bilingual toggling, dark mode, and feature detection for browser APIs. Formal user testing, screen-reader testing, measured mobile layout testing, and browser matrix testing were not found. These should be treated as evaluation work rather than completed evidence.")
add_heading("6.7 Performance Evaluation", 2)
add_para("No measured response times, loading times, query timings, throughput, or search latency results are present in the repository. The current directory search is client-side after bootstrap, which can reduce request frequency but does not by itself prove performance at very large catalog sizes. A future evaluation should measure first-content timing, bootstrap payload size, search response time, database query time, AI-provider latency, and concurrent-user behavior.")
add_figure_placeholder("Figure 6.1  Performance Graph or Evaluation Chart", "Insert measured performance graphs or charts here only after collecting real response-time, search-latency, or loading-time data. Leave this space blank if measurements are not available.", lines=4)
add_heading("6.8 Results Discussion", 2)
add_para("The implementation achieves the core directory, service-detail, authentication, user-convenience, administration, voice-search, and optional AI objectives at source-code level. It partially achieves the navigation-verification objective because the research process distinguishes evidence and pending work but has not established complete verification. It also requires live confirmation for database connectivity, external OAuth, SMTP delivery, production deployment, and database security policies.")
page_break()

# Chapter 7
add_heading("CHAPTER VII  CONCLUSION AND FUTURE WORK", 1)
add_heading("7.1 Conclusion", 2)
add_para("The Government Services Directory is a database-backed digital government-service discovery platform for Tamil Nadu local-government information. Its verified architecture combines a browser interface, custom Python HTTP server, PostgreSQL persistence, cookie sessions, role-protected administration, bilingual service fields, browser voice search, and a retrieval-grounded AI assistant. The system helps citizens find and understand official service information while respecting the boundary that the official government website must complete the actual transaction.")
add_para("The principal achievement is an integrated service-discovery workflow: the user opens the website, retrieves the current catalog, searches or filters services, opens a selected record, reads the available description, department, eligibility, documents, application instructions, and links, and then opens the stored official destination. User and administrator workflows extend the directory with saved services, form-assist details, feedback, and service maintenance.")
add_para("The project should not be presented as a fully verified government portal. The saved research reports show that many sources still require verification, and live database connectivity was unavailable during report preparation. These limitations are important academic findings because they distinguish software implementation from information accuracy and external operational availability.")
add_heading("7.2 Objective Achievement Summary", 2)
add_table(["Objective", "Status", "Evidence"], [
    ("Organised service directory", "Achieved in code", "services table, bootstrap, renderDirectory"),
    ("Search and filtering", "Achieved in code", "filteredServices and category/local-body controls"),
    ("Service details", "Achieved in code", "openService and service dialog"),
    ("Application/document guidance", "Partially achieved", "fields/importer exist; some guidance remains unconfirmed"),
    ("Official links", "Achieved as navigation", "stored URL fields and new-tab handlers"),
    ("Authentication and user functions", "Achieved in code", "sessions, private routes, user tables"),
    ("Administration", "Achieved in code", "role checks and CRUD routes"),
    ("Bilingual interface", "Partially achieved", "translation maps and bilingual fields; complete audit pending"),
    ("Voice search", "Achieved where browser supports it", "Web Speech API handlers"),
    ("AI assistance", "Achieved with optional provider", "database retrieval and /api/ai/chat"),
    ("Complete external verification", "Incomplete", "phase-1 report has pending records"),
])
add_heading("7.3 Technical and Operational Limitations", 2)
add_bullets([
    "The active PostgreSQL connection could not be resolved in the report environment.",
    "The README contains outdated SQLite descriptions that should be corrected.",
    "Official links and navigation instructions require ongoing evidence-based verification.",
    "The translation architecture is broad but not a single fully centralized key system.",
    "No formal automated test suite or performance benchmark was found.",
    "Production hosting, HTTPS, live RLS, monitoring, backup, and deployment workflow are not confirmed in the repository.",
])
add_heading("7.4 Future Enhancements", 2)
add_bullets([
    "Repair and continuously monitor the PostgreSQL/Supabase connection and confirm live RLS policies.",
    "Complete official-source verification for service-specific navigation, documents, and direct application links.",
    "Unify all English/Tamil strings under one translation-key architecture and automate visible-English audits.",
    "Add a formal automated test suite for API routes, authorization, import idempotency, and frontend workflows.",
    "Add privacy consent, retention/deletion controls, HTTPS deployment, CSRF protection, and production secret management.",
    "Add complete audit logging for administrative and security-sensitive events.",
    "Measure database, search, page-load, provider, and concurrent-user performance.",
    "Improve AI matching, multilingual answers, citations, and safe official-source fallback while keeping the database primary.",
    "Provide a controlled service-data review workflow for administrators and source evidence.",
])
page_break()

# References
add_heading("REFERENCES", 1)
refs = [
    "[1] Python Software Foundation, “http.server — HTTP servers,” Python Documentation. [Online]. Available: https://docs.python.org/3/library/http.server.html",
    "[2] Psycopg Developers, “Psycopg 3 Documentation,” [Online]. Available: https://www.psycopg.org/psycopg3/docs/",
    "[3] PostgreSQL Global Development Group, “CREATE TABLE,” PostgreSQL Documentation. [Online]. Available: https://www.postgresql.org/docs/current/sql-createtable.html",
    "[4] Google, “OAuth 2.0 for Web Server Applications,” Google Identity Documentation. [Online]. Available: https://developers.google.com/identity/protocols/oauth2/web-server",
    "[5] Mozilla Developer Network, “Fetch API,” [Online]. Available: https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API",
    "[6] Mozilla Developer Network, “Web Speech API,” [Online]. Available: https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API",
    "[7] Mozilla Developer Network, “BarcodeDetector,” [Online]. Available: https://developer.mozilla.org/en-US/docs/Web/API/BarcodeDetector",
    "[8] OpenAI, “Responses API Reference,” Platform Documentation. [Online]. Available: https://platform.openai.com/docs/api-reference/responses",
    "[9] Government of Tamil Nadu, “Tamil Nadu e-Sevai,” official citizen service portal. [Online]. Available: https://www.tnesevai.tn.gov.in/",
    "[10] Government of Tamil Nadu, “Tamil Nadu Urban ePay,” official urban local-body payment portal. [Online]. Available: https://tnurbanepay.tn.gov.in/",
    "[11] T. Janowski, “Digital government evolution: From transformation to contextualization,” Government Information Quarterly, vol. 32, no. 3, pp. 221–236, 2015, doi: 10.1016/j.giq.2015.07.001.",
    "[12] J. Nielsen, Usability Engineering. San Francisco, CA, USA: Morgan Kaufmann, 1994.",
]
for ref in refs:
    add_para(ref, align=WD_ALIGN_PARAGRAPH.LEFT, after=6)

# Appendices
page_break()
add_heading("APPENDIX A  USER DEMONSTRATION PROCEDURE", 1)
add_heading("A.1 Public Directory Demonstration", 2)
add_bullets([
    "Start the local server using the project launcher and open http://127.0.0.1:8000.",
    "Open the Service Directory from the navigation menu.",
    "Enter a service name such as Income Certificate in the search box.",
    "Use the category or local-body filter if required.",
    "Open Details for a selected service.",
    "Read the department, description, eligibility, required documents, application instructions, and status.",
    "Open How to Apply and explain that the content belongs to the selected service record.",
    "Select the Official Website button and explain that the external government portal completes the transaction.",
])
add_heading("A.2 Authenticated Demonstration", 2)
add_bullets([
    "Use a prepared non-production demo account.",
    "Open Login, submit credentials, and explain the session cookie and sessions table.",
    "Save a service, open it again, and explain the bookmarks and recent_visits tables.",
    "Open Profile Vault only if the vault is configured and demonstrate form-assist copying without submitting to a government site.",
    "Log out and explain that private state is cleared in the browser and the server session is deleted.",
])
add_heading("A.3 Administrator Demonstration", 2)
add_bullets([
    "Open /admin/login with an authorized administrator account only.",
    "Show the service list and open the service editor.",
    "Update a safe test field or add a controlled test record in a non-production environment.",
    "Explain server-side role validation, field validation, and database persistence.",
    "Do not display credentials, tokens, private users, or production secrets.",
])

add_heading("APPENDIX B  SOFTWARE AND HARDWARE REQUIREMENTS", 1)
add_para("Verified software includes the Python runtime used by the project launcher, psycopg, python-dotenv, PostgreSQL-compatible database access, and a modern JavaScript-enabled browser. Optional external configurations include SMTP, Google OAuth, AI provider, and web-search provider settings. A practical computer with network access and enough memory for the Python server and browser is sufficient for local demonstration; no measured minimum specification is published by the project.")

add_heading("APPENDIX C  SERVICE DATABASE FIELDS", 1)
add_table(["Field group", "Representative fields", "Meaning"], [
    ("Identity", "id, name, name_en, name_ta", "Stable service identity and bilingual name"),
    ("Classification", "category, category_en, category_ta, local_body, local_bodies, tags", "Directory grouping and coverage"),
    ("Description", "description, description_en, description_ta, department, eligibility", "Citizen-facing context"),
    ("Documents/process", "required_documents*, application_steps*, application_instructions*", "Guidance stored for the service"),
    ("Timing/fee", "processing_time*, fee*", "Available operational guidance"),
    ("Links", "official_website, application_url, payment_url, status_url, download_url, direct_service_url", "Official destinations"),
    ("Navigation evidence", "navigation_steps*, portal_section*, navigation_verification_status, navigation_last_verified_at", "Research and verification metadata"),
])

add_heading("APPENDIX D  TEST SUMMARY", 1)
add_para("The current report's tested checks are Python compilation and JavaScript syntax validation, both passed. The live database check is pending because the configured Supabase hostname did not resolve. Live authentication, admin CRUD, external OAuth, SMTP delivery, browser voice recognition, complete service rendering, and complete link verification should be marked pending until executed in a reachable configured environment.")

add_heading("APPENDIX E  IMPLEMENTATION SOURCE MAP", 1)
add_table(["Area", "Actual project file"], [
    ("Backend routes, database, authentication, AI", "server.py"),
    ("Citizen page structure", "static/index.html"),
    ("Citizen behavior and rendering", "static/app.js"),
    ("Shared styling", "static/styles.css"),
    ("Admin dashboard", "static/admin.html"),
    ("Admin login", "static/admin-login.html"),
    ("Password reset", "static/reset-password.html"),
    ("PostgreSQL schema reference", "supabase_postgres_schema.sql"),
    ("Tamil/navigation migration", "supabase_add_tamil_service_fields.sql"),
    ("Navigation evidence", "research_service_navigation.py and navigation-phase1-report.json"),
    ("Bilingual Word import", "import_how_to_apply_docx.py and how-to-apply-import-report.json"),
    ("Local launch", "run_app.cmd and run_app.ps1"),
])

add_heading("APPENDIX F  FIGURE AND PHOTO INSERTION PAGES", 1)
add_para("The following pages are intentionally reserved for photographs, screenshots, architecture diagrams, workflow diagrams, database diagrams, and measured charts. Insert only genuine screenshots or diagrams from the implemented project. Do not include credentials, private user data, access tokens, API keys, or other confidential information.")
figure_pages = [
    ("Figure F.1  Home Page", "Add a screenshot of the public home page with the project title, navigation, language controls, search, and category tiles."),
    ("Figure F.2  Service Directory", "Add a screenshot of the complete service directory showing service cards and the service count."),
    ("Figure F.3  Search and Filter Controls", "Add a screenshot showing a service search query, category filter, and local-body filter."),
    ("Figure F.4  Service Details", "Add a screenshot of one selected service details view."),
    ("Figure F.5  How to Apply", "Add a screenshot showing the selected service's numbered application steps."),
    ("Figure F.6  Required Documents", "Add a screenshot showing the required-document section for a selected service."),
    ("Figure F.7  Official Website Navigation", "Add a screenshot of the official website button and the external-link guidance."),
    ("Figure F.8  Local Bodies Module", "Add a screenshot of the rural and urban local-body sections."),
    ("Figure F.9  Login Page", "Add a screenshot of the user login form without real credentials."),
    ("Figure F.10  Registration Page", "Add a screenshot of the registration form without real personal information."),
    ("Figure F.11  Password Reset", "Add a screenshot of the forgot-password or reset-password interface."),
    ("Figure F.12  User Profile", "Add a screenshot of the authenticated profile page with demonstration data only."),
    ("Figure F.13  Profile Vault", "Add a screenshot of the Profile Vault form with all personal values removed or replaced with sample values."),
    ("Figure F.14  Portal Accounts", "Add a screenshot of the portal-account notes module with sensitive values hidden."),
    ("Figure F.15  Document Checklist", "Add a screenshot of the document checklist module with sample data."),
    ("Figure F.16  Saved Services", "Add a screenshot of the saved-services or bookmarks module."),
    ("Figure F.17  Recently Visited", "Add a screenshot of the recent-visits module."),
    ("Figure F.18  Notifications", "Add a screenshot of the notifications and preference controls."),
    ("Figure F.19  Settings", "Add a screenshot of the settings page in English or Tamil."),
    ("Figure F.20  Security and Locks", "Add a screenshot of PIN protection and protected-module settings without revealing a PIN."),
    ("Figure F.21  Feedback", "Add a screenshot of the feedback form using demonstration text."),
    ("Figure F.22  Broken Link Reports", "Add a screenshot of the broken-link report form or report list."),
    ("Figure F.23  Administrator Login", "Add a screenshot of the administrator login page without credentials."),
    ("Figure F.24  Administrator Dashboard", "Add a screenshot of the admin dashboard with private records hidden."),
    ("Figure F.25  Service Management", "Add a screenshot of the admin service list and search controls."),
    ("Figure F.26  Add Service Form", "Add a screenshot of the admin add-service form."),
    ("Figure F.27  Edit Service Form", "Add a screenshot of the admin edit-service form."),
    ("Figure F.28  Voice Search", "Add a screenshot showing microphone activation, transcript, and search results."),
    ("Figure F.29  AI Mode", "Add a screenshot of the AI chat panel showing a service-specific answer."),
    ("Figure F.30  AI Retrieval Workflow", "Add a workflow diagram showing question, service matching, database context, Ollama model, and final answer."),
    ("Figure F.31  System Architecture", "Add the final system architecture diagram."),
    ("Figure F.32  Entity Relationship Diagram", "Add the final ER diagram generated from the confirmed database schema."),
    ("Figure F.33  User Search Workflow", "Add a flowchart from homepage loading to search, details, guidance, and official website."),
    ("Figure F.34  Administrator Workflow", "Add a flowchart for admin login, authorization, service edit, database update, and response."),
    ("Figure F.35  Test Case Evidence", "Add screenshots or evidence for representative functional test cases."),
    ("Figure F.36  Performance Evaluation", "Add measured charts only after collecting real loading, search, database, or AI response timings."),
    ("Figure F.37  Deployment Configuration", "Add a deployment or local-runtime diagram without showing environment-variable values."),
    ("Figure F.38  Viva Demonstration Sequence", "Add a one-page demonstration sequence diagram for the project viva."),
    ("Figure F.39  English Interface", "Add a screenshot of the English interface showing complete navigation."),
    ("Figure F.40  Tamil Interface", "Add a screenshot of the Tamil interface showing translated headings and service content."),
    ("Figure F.41  Language Switching", "Add a before-and-after screenshot showing English to Tamil switching."),
    ("Figure F.42  Mobile Layout", "Add a mobile screenshot showing responsive navigation and service cards."),
    ("Figure F.43  Dark Mode", "Add a screenshot of the dark-mode interface."),
    ("Figure F.44  Empty and Error States", "Add screenshots of loading, empty-search, validation, and error states."),
    ("Figure F.45  Database Connection Flow", "Add a diagram showing environment configuration, connection helper, query, and response."),
    ("Figure F.46  Authentication Flow", "Add a diagram showing registration, login, session creation, protected request, and logout."),
    ("Figure F.47  Official Link Safety", "Add a diagram showing stored URL validation and safe external navigation."),
    ("Figure F.48  Final Project Demonstration", "Add a final composite page showing the major modules demonstrated during viva."),
]
for caption, instruction in figure_pages:
    page_break()
    add_figure_placeholder(caption, instruction, lines=12)

doc.core_properties.title = "An Intelligent Digital Platform for Discovering Official Local Government Services, Guidance, and Citizen Support"
doc.core_properties.subject = "MCA academic project report for the Government Services Directory"
doc.core_properties.author = "[Student Name]"
doc.core_properties.keywords = "MCA, Government Services Directory, e-Governance, PostgreSQL, Authentication, AI Assistant"
doc.core_properties.comments = "Institutional and student metadata remain placeholders until confirmed."

# Ask Microsoft Word to refresh the table of contents and page fields when the
# document is opened or updated by the student.
settings = doc.settings.element
update_fields = settings.find(qn("w:updateFields"))
if update_fields is None:
    update_fields = OxmlElement("w:updateFields")
    settings.append(update_fields)
update_fields.set(qn("w:val"), "true")

doc.save(OUT)
print(OUT)
