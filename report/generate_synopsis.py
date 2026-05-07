from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn, nsdecls
from docx.oxml import parse_xml
import os

output_dir = os.path.dirname(os.path.abspath(__file__))


def set_shading(cell, color):
    shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{color}"/>')
    cell._tc.get_or_add_tcPr().append(shading)


def page_num(doc):
    for sec in doc.sections:
        footer = sec.footer
        footer.is_linked_to_previous = False
        p = footer.paragraphs[0] if footer.paragraphs else footer.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r1 = p.add_run()
        r1._r.append(parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="begin"/>'))
        r2 = p.add_run()
        r2._r.append(
            parse_xml(
                f'<w:instrText {nsdecls("w")} xml:space="preserve"> PAGE </w:instrText>'
            )
        )
        r3 = p.add_run()
        r3._r.append(parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="end"/>'))
        for r in [r1, r2, r3]:
            r.font.size = Pt(10)


def spacing(p, ls=1.5, sa=Pt(6), sb=Pt(0)):
    pf = p.paragraph_format
    pf.line_spacing = ls
    pf.space_after = sa
    pf.space_before = sb


def heading(doc, text, fs=16, bold=True, align=WD_ALIGN_PARAGRAPH.LEFT):
    p = doc.add_paragraph()
    p.alignment = align
    r = p.add_run(text)
    r.bold = bold
    r.font.size = Pt(fs)
    r.font.name = "Times New Roman"
    r._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    spacing(p, 1.5, Pt(12), Pt(12))
    return p


def numbered_h(doc, num, title, fs=16):
    return heading(doc, f"{num}. {title}", fs=fs)


def body(doc, text):
    p = doc.add_paragraph()
    r = p.add_run(text)
    r.font.size = Pt(12)
    r.font.name = "Times New Roman"
    r._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    spacing(p, 1.5, Pt(6), Pt(0))
    p.paragraph_format.first_line_indent = Cm(1.27)
    return p


def bullet(doc, text):
    p = doc.add_paragraph()
    p.style = doc.styles["List Bullet"]
    r = p.add_run(text)
    r.font.size = Pt(12)
    r.font.name = "Times New Roman"
    r._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    spacing(p, 1.5, Pt(3), Pt(0))
    return p


def centered(doc, text, size=12, bold=False):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(text)
    r.bold = bold
    r.font.size = Pt(size)
    r.font.name = "Times New Roman"
    r._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    spacing(p, 1.5, Pt(6), Pt(0))
    return p


def decl_line(doc, label, value=""):
    p = doc.add_paragraph()
    r1 = p.add_run(label)
    r1.bold = True
    r1.font.size = Pt(12)
    r1.font.name = "Times New Roman"
    if value:
        r2 = p.add_run(value)
        r2.font.size = Pt(12)
        r2.font.name = "Times New Roman"
    spacing(p, 1.5, Pt(6), Pt(0))
    return p


def add_table(doc, headers, rows, caption=None):
    if caption:
        p = doc.add_paragraph()
        r = p.add_run(caption)
        r.bold = True
        r.font.size = Pt(11)
        r.font.name = "Times New Roman"
        r.italic = True
        spacing(p, 1.5, Pt(3), Pt(12))
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, h in enumerate(headers):
        cell = table.rows[0].cells[i]
        cell.text = ""
        p = cell.paragraphs[0]
        r = p.add_run(h)
        r.bold = True
        r.font.size = Pt(11)
        r.font.name = "Times New Roman"
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_shading(cell, "D9E2F3")
    for ri, row in enumerate(rows):
        for ci, val in enumerate(row):
            cell = table.rows[ri + 1].cells[ci]
            cell.text = ""
            p = cell.paragraphs[0]
            r = p.add_run(str(val))
            r.font.size = Pt(11)
            r.font.name = "Times New Roman"
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    return table


def add_bold_p(doc, label, desc):
    p = doc.add_paragraph()
    r1 = p.add_run(label)
    r1.bold = True
    r1.font.size = Pt(12)
    r1.font.name = "Times New Roman"
    r2 = p.add_run(desc)
    r2.font.size = Pt(12)
    r2.font.name = "Times New Roman"
    spacing(p, 1.5, Pt(4), Pt(0))
    return p


# ============================================================
# SYNOPSIS REPORT
# ============================================================
def create_synopsis():
    doc = Document()
    sec = doc.sections[0]
    sec.top_margin = Cm(2.54)
    sec.bottom_margin = Cm(2.54)
    sec.left_margin = Cm(3.18)
    sec.right_margin = Cm(3.18)

    # ---- Title Page ----
    for _ in range(6):
        doc.add_paragraph()
    centered(
        doc,
        "ResearchOS: Autonomous Self-Correcting AI Research System",
        size=20,
        bold=True,
    )
    doc.add_paragraph()
    centered(doc, "A Synopsis Submitted", size=14)
    centered(
        doc, "In partial fulfillment of the requirements for the degree of", size=12
    )
    centered(doc, "BACHELOR OF COMPUTER APPLICATION", size=14, bold=True)
    centered(doc, "(BCA)", size=12)
    for _ in range(3):
        doc.add_paragraph()
    decl_line(doc, "Submitted by: ", "[Your Name]")
    decl_line(doc, "Roll No.: ", "[Your Roll No.]")
    doc.add_paragraph()
    centered(doc, "under the guidance of", size=12)
    centered(doc, "[Guide Name]", size=12)
    for _ in range(3):
        doc.add_paragraph()
    centered(doc, "COMPUTER DEPARTMENT", size=12, bold=True)
    centered(doc, "Delhi Skill and Entrepreneurship University (DSEU)", size=12)
    centered(doc, "Dwarka campus, Sector 9, Dwarka, New Delhi-110077", size=12)
    page_num(doc)

    # ---- Table of Contents ----
    doc.add_page_break()
    heading(doc, "Table of Contents", fs=16, align=WD_ALIGN_PARAGRAPH.CENTER)
    doc.add_paragraph()
    toc = [
        "1.  Introduction",
        "2.  Motivation",
        "3.  Related Work",
        "4.  Objectives of the Work",
        "5.  Analysis",
        "6.  Proposed Method",
        "7.  Hardware and Software Requirement Specifications",
        "8.  Plan of Work",
        "9.  Future Scope",
        "10. Conclusion",
        "    References",
    ]
    for item in toc:
        p = doc.add_paragraph()
        r = p.add_run(item)
        r.font.size = Pt(12)
        r.font.name = "Times New Roman"
        spacing(p, 1.5, Pt(3), Pt(0))

    # =====================================================================
    # 1. INTRODUCTION
    # =====================================================================
    doc.add_page_break()
    numbered_h(doc, 1, "Introduction")
    body(
        doc,
        "ResearchOS is an AI-powered research system built to automate the process of gathering, "
        "validating, and presenting information on any given topic. The system uses a pipeline of 13 "
        "specialized AI agents that work one after another — each handling a specific part of the research "
        "workflow. Starting from understanding the user's question, it searches the web, checks facts, "
        "finds contradictions, synthesizes information, generates a report, and even runs a debate "
        "between AI agents to give balanced perspectives.",
    )
    body(
        doc,
        "The system is built with Next.js 14 and TypeScript on the frontend, with a backend that uses "
        "LangChain and Mistral AI models to power the agents. For data storage, MongoDB is used, and "
        "authentication is handled through NextAuth.js supporting both Google login and email/password "
        "registration with OTP verification. The pipeline progress is shown in real-time using React Flow "
        "graph visualization, making it easy to see which stage is currently running.",
    )
    body(
        doc,
        "This synopsis covers the motivation behind building ResearchOS, a review of existing tools, "
        "the objectives, system analysis, proposed methodology, requirements, and the work plan.",
    )

    # =====================================================================
    # 2. MOTIVATION
    # =====================================================================
    doc.add_page_break()
    numbered_h(doc, 2, "Motivation")
    body(
        doc,
        "Doing proper research on a topic these days takes a lot of time. You have to search multiple "
        "websites, check if the information is credible, cross-check facts across sources, and then "
        "put everything together in a coherent report. Most people end up relying on a few sources "
        "or use ChatGPT which can give inaccurate information without any verification.",
    )
    body(
        doc,
        "Existing AI research tools either give shallow summaries (like Perplexity) or focus only on "
        "academic papers (like Scholarcy). There is no tool that does the full cycle — plan, search, "
        "verify, check for contradictions, check plagiarism, score trustworthiness, and generate a "
        "proper report. ResearchOS was built to fill this gap. The idea was to create a system that "
        "does what a good human researcher would do, but faster and more systematically.",
    )
    body(
        doc,
        "Another motivation was to make the research process transparent. Most AI tools work like a "
        "black box — you type something and get an answer. With ResearchOS, you can see each agent "
        "working in real-time, which sources are being used, and how the trust score is calculated.",
    )

    # =====================================================================
    # 3. RELATED WORK
    # =====================================================================
    doc.add_page_break()
    numbered_h(doc, 3, "Related Work")
    body(
        doc,
        "There are several tools that try to automate parts of the research process. Perplexity AI "
        "is a search engine that gives conversational answers with citations. It is useful for quick "
        "queries but does not have multi-stage validation or structured report generation.",
    )
    body(
        doc,
        "Scholarcy and Scite.ai focus on summarizing academic papers. They work well for research "
        "papers but do not support general web research. AutoGPT and similar autonomous agents can "
        "browse the web and perform tasks but often produce unreliable results and lack proper output "
        "formatting for academic use.",
    )
    body(
        doc,
        "LangChain provides a framework for building LLM-powered applications including research "
        "agents. There are templates for research assistants but they typically lack dedicated "
        "fact-checking, contradiction detection, and plagiarism scoring. ResearchOS extends this "
        "by implementing a complete 13-stage pipeline with quality checks at every stage.",
    )
    body(
        doc,
        "The concept of multi-agent systems for research was explored in academic work like "
        "Generative Agents by Park et al. (2023), which showed how multiple AI agents can "
        "collaborate on complex tasks. ResearchOS applies a similar idea but with a focus on "
        "structured research output and real-time visualization.",
    )

    # =====================================================================
    # 4. OBJECTIVES
    # =====================================================================
    doc.add_page_break()
    numbered_h(doc, 4, "Objectives of the Work")
    objs = [
        "To build a multi-agent AI research system that automates the complete research process from planning to report generation.",
        "To implement a 13-stage pipeline with quality checks at each stage — fact checking, contradiction detection, plagiarism analysis, and trust scoring.",
        "To provide real-time visualization of the pipeline using an interactive graph so users can monitor each agent's progress.",
        "To include a debate mode that generates arguments for and against a topic, along with a judge analysis for balanced perspective.",
        "To support multi-language translation of research outputs so the system is accessible to non-English users.",
        "To store research history securely with user authentication and provide persistent access to past research results.",
    ]
    for obj in objs:
        bullet(doc, obj)

    # =====================================================================
    # 5. ANALYSIS
    # =====================================================================
    doc.add_page_break()
    numbered_h(doc, 5, "Analysis")
    body(
        doc,
        "The system follows a modular architecture where each component is independent and communicates "
        "through well-defined interfaces. The data flow starts when a user submits a research query "
        "through the web interface. The frontend sends this to the backend API, which triggers the "
        "LangGraph pipeline. Each agent in the pipeline processes the data and passes it to the next stage.",
    )
    body(
        doc,
        "The key entities in the system are: User (stores authentication details and research history), "
        "ResearchQuery (the topic, depth, and debate mode settings), ResearchState (tracks pipeline "
        "progress and intermediate results from each agent), Source (URLs and reliability scores of "
        "web sources used), and Report (the final structured output). MongoDB is used for persisting "
        "all this data, with separate collections for users, queries, and research results.",
    )
    body(
        doc,
        "The system uses Server-Sent Events (SSE) to stream real-time updates to the frontend. "
        "As each pipeline stage completes, the backend sends events containing the stage name, "
        "progress percentage, and graph updates. A Normalizer module transforms raw pipeline "
        "output into a consistent format before storing it in the database.",
    )

    # =====================================================================
    # 6. PROPOSED METHOD
    # =====================================================================
    doc.add_page_break()
    numbered_h(doc, 6, "Proposed Method")
    body(
        doc,
        "ResearchOS uses LangChain and LangGraph to build a pipeline of 13 AI agents that execute "
        "in strict sequence. Each agent is defined with a specific prompt template that tells it "
        "what to do, and an output parser that extracts structured data from the LLM response. "
        "The agents and their roles are:",
    )
    agents = [
        (
            "Planner: ",
            "Extracts the research intent from the user query and breaks it into sub-questions and search terms.",
        ),
        (
            "Researcher: ",
            "Searches the web using Tavily API and gathers information from 5 or more credible sources.",
        ),
        (
            "FactChecker: ",
            "Validates claims from the gathered information against known facts and calculates reliability scores.",
        ),
        (
            "Contradiction: ",
            "Detects conflicting information across different sources and flags inconsistencies.",
        ),
        (
            "Reflection: ",
            "Evaluates the quality of the collected information and identifies weak areas that need improvement.",
        ),
        (
            "Synthesis: ",
            "Combines all findings into a coherent narrative that draws from multiple sources.",
        ),
        (
            "Report: ",
            "Generates a structured report with title, executive summary, key findings, and detailed analysis.",
        ),
        (
            "Validator: ",
            "Checks that the report stays relevant to the original topic and has valid JSON structure.",
        ),
        (
            "Plagiarism: ",
            "Calculates similarity scores to detect if content is too similar to source material.",
        ),
        (
            "Rewrite: ",
            "Improves the content if plagiarism scores go above a threshold.",
        ),
        (
            "Trust-Score: ",
            "Calculates a credibility score based on source reliability, fact-check validity, and originality.",
        ),
        (
            "OutputFormatter: ",
            "Cleans up the final JSON output into a consistently structured format.",
        ),
        (
            "Debate: ",
            "Generates pro/con arguments on the topic with a judge that evaluates both sides.",
        ),
    ]
    for label, desc in agents:
        add_bold_p(doc, label, desc)

    # =====================================================================
    # 7. HARDWARE/SOFTWARE REQUIREMENTS
    # =====================================================================
    doc.add_page_break()
    numbered_h(doc, 7, "Hardware and Software Requirement Specifications")

    heading(doc, "Hardware Requirements", fs=14)
    add_table(
        doc,
        ["Component", "Specification"],
        [
            ("Processor", "Intel Core i5 or equivalent"),
            ("RAM", "8 GB minimum, 16 GB recommended"),
            ("Storage", "1 GB free disk space"),
            ("Network", "Broadband internet (2 Mbps+)"),
        ],
        "Table 7.1: Hardware Requirements",
    )

    doc.add_paragraph()
    heading(doc, "Software Requirements", fs=14)
    add_table(
        doc,
        ["Component", "Specification"],
        [
            ("Operating System", "Windows 10+, macOS 12+, Linux (Ubuntu 20.04+)"),
            ("Runtime", "Node.js 18+"),
            ("Database", "MongoDB 6.0+"),
            ("Package Manager", "npm 9+"),
            ("Browser", "Chrome 90+, Firefox 88+, Edge 90+"),
        ],
        "Table 7.2: Software Requirements",
    )

    doc.add_paragraph()
    heading(doc, "Technology Stack", fs=14)
    add_table(
        doc,
        ["Layer", "Technology"],
        [
            ("Frontend", "Next.js 14, TypeScript, Tailwind CSS, Shadcn UI"),
            ("Visualization", "React Flow, Recharts, Framer Motion"),
            ("Backend", "Next.js Route Handlers (API routes)"),
            ("AI / ML", "Mistral AI (via LangChain), LangGraph"),
            ("Database", "MongoDB"),
            ("Authentication", "NextAuth.js (Google OAuth + Credentials)"),
            ("Translation", "LibreTranslate / Google Translate"),
        ],
        "Table 7.3: Technology Stack",
    )

    # =====================================================================
    # 8. PLAN OF WORK
    # =====================================================================
    doc.add_page_break()
    numbered_h(doc, 8, "Plan of Work")
    body(
        doc,
        "The project was executed in phases over about 16 weeks. The Gantt chart below shows the "
        "timeline and key deliverables for each phase.",
    )
    doc.add_paragraph()
    add_table(
        doc,
        ["Phase", "Timeline", "Deliverables"],
        [
            (
                "Requirement Analysis & Planning",
                "Week 1-2",
                "Scope definition, requirements gathering, tech stack finalization",
            ),
            (
                "System Architecture Design",
                "Week 3-4",
                "Pipeline architecture, database schema, API design",
            ),
            (
                "Authentication & Database Setup",
                "Week 5-6",
                "NextAuth setup, MongoDB models, API routes",
            ),
            (
                "Core Agent Implementation",
                "Week 7-10",
                "Build all 13 pipeline agents with LangChain",
            ),
            (
                "Frontend Dashboard Development",
                "Week 11-13",
                "UI components, graph visualization, SSE streaming",
            ),
            (
                "Integration & Testing",
                "Week 14-15",
                "Module integration, testing, bug fixing",
            ),
            (
                "Deployment & Documentation",
                "Week 16",
                "Production deployment, documentation",
            ),
        ],
        "Table 8.1: Project Timeline",
    )

    # =====================================================================
    # 9. FUTURE SCOPE
    # =====================================================================
    doc.add_page_break()
    numbered_h(doc, 9, "Future Scope")
    future = [
        "Support for additional LLM providers like OpenAI GPT-4, Google Gemini, and Anthropic Claude for model diversity and fallback.",
        "RAG (Retrieval-Augmented Generation) with vector embeddings to enable research on user-uploaded documents.",
        "Multimedia source analysis — images, videos, and audio content as research sources.",
        "Citation graph visualization showing how different sources relate to each other.",
        "Collaborative research features where multiple users can contribute to the same project.",
        "Mobile app for on-the-go research monitoring.",
        "Integration with academic databases like PubMed, IEEE, and arXiv for specialized research.",
    ]
    for item in future:
        bullet(doc, item)

    # =====================================================================
    # 10. CONCLUSION
    # =====================================================================
    doc.add_page_break()
    numbered_h(doc, 10, "Conclusion")
    body(
        doc,
        "ResearchOS brings together multi-agent AI systems and structured pipeline processing to "
        "create a tool that can autonomously conduct research from start to finish. The 13-stage "
        "pipeline ensures that the output is not just comprehensive but also checked for accuracy "
        "and originality. The real-time visualization makes the research process transparent, "
        "and features like debate mode and translation add to the system's usefulness.",
    )
    body(
        doc,
        "The modular design means new agents or checks can be added without disrupting the existing "
        "pipeline. While there are areas that can be improved — like supporting more LLMs or academic "
        "databases — the current system shows that automated multi-agent research is practical and "
        "useful for students, researchers, and professionals.",
    )

    # =====================================================================
    # REFERENCES
    # =====================================================================
    doc.add_page_break()
    heading(doc, "References", fs=16, bold=True)
    refs = [
        "[1] LangChain Documentation. 'LangChain Core Concepts.' https://python.langchain.com/docs/get_started/introduction",
        "[2] Mistral AI. 'Mistral Large Language Model Documentation.' https://docs.mistral.ai/",
        "[3] Next.js Documentation. 'Next.js 14 App Router.' https://nextjs.org/docs",
        "[4] React Flow. 'React Flow - A Library for Building Interactive Node-Based UIs.' https://reactflow.dev/",
        "[5] MongoDB Documentation. 'MongoDB Documentation.' https://www.mongodb.com/docs/",
        "[6] NextAuth.js. 'NextAuth.js Documentation.' https://next-auth.js.org/",
        "[7] Tailwind CSS. 'Tailwind CSS Documentation.' https://tailwindcss.com/docs",
        "[8] Shadcn UI. 'Beautifully Designed Components.' https://ui.shadcn.com/",
        "[9] Tavily. 'Tavily Search API for AI Agents.' https://tavily.com/",
        "[10] J. Park, et al. 'Generative Agents: Interactive Simulacra of Human Behavior.' arXiv:2304.03442, 2023.",
    ]
    for ref in refs:
        p = doc.add_paragraph()
        r = p.add_run(ref)
        r.font.size = Pt(12)
        r.font.name = "Times New Roman"
        spacing(p, 1.5, Pt(4), Pt(0))
        p.paragraph_format.first_line_indent = Cm(-1.27)
        p.paragraph_format.left_indent = Cm(1.27)

    path = os.path.join(output_dir, "Synopsis_Report.docx")
    doc.save(path)
    print(f"  Saved: {path}")


if __name__ == "__main__":
    print("Generating synopsis...")
    create_synopsis()
    print("Done!")
