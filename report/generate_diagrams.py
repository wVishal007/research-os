import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Arc
import numpy as np
import os

doc_dir = os.path.dirname(os.path.abspath(__file__))

COLORS = {
    "bg": "#1a1a2e",
    "primary": "#7c3aed",
    "secondary": "#06b6d4",
    "accent": "#22d3ee",
    "success": "#10b981",
    "warning": "#f59e0b",
    "error": "#ef4444",
    "gray": "#64748b",
    "light": "#e2e8f0",
    "white": "#ffffff",
    "card": "#1e293b",
    "border": "#334155",
}


def setup_figure(width=12, height=8):
    fig, ax = plt.subplots(1, 1, figsize=(width, height))
    ax.set_xlim(0, width)
    ax.set_ylim(0, height)
    ax.axis("off")
    ax.set_facecolor(COLORS["bg"])
    fig.patch.set_facecolor(COLORS["bg"])
    return fig, ax


def draw_box(
    ax,
    x,
    y,
    w,
    h,
    text,
    color=COLORS["primary"],
    text_color=COLORS["white"],
    fontsize=10,
    subtext=None,
    edgecolor=None,
):
    box = FancyBboxPatch(
        (x, y),
        w,
        h,
        boxstyle="round,pad=0.1",
        facecolor=color,
        edgecolor=edgecolor or color,
        linewidth=2,
    )
    ax.add_patch(box)
    ax.text(
        x + w / 2,
        y + h / 2,
        text,
        ha="center",
        va="center",
        fontsize=fontsize,
        color=text_color,
        fontweight="bold",
        fontfamily="sans-serif",
    )
    if subtext:
        ax.text(
            x + w / 2,
            y + h / 2 - 0.35,
            subtext,
            ha="center",
            va="top",
            fontsize=7,
            color=text_color,
            alpha=0.8,
            fontfamily="sans-serif",
        )


def draw_arrow(
    ax,
    x1,
    y1,
    x2,
    y2,
    color=COLORS["gray"],
    lw=2,
    style="arc3,rad=0",
    connectionstyle=None,
):
    style = connectionstyle or f"arc3,rad=0"
    arrow = FancyArrowPatch(
        (x1, y1),
        (x2, y2),
        arrowstyle="->,head_width=0.3,head_length=0.15",
        color=color,
        lw=lw,
        connectionstyle=style,
    )
    ax.add_patch(arrow)


def draw_label(ax, x, y, text, color=COLORS["light"], fontsize=9, ha="center"):
    ax.text(
        x,
        y,
        text,
        ha=ha,
        va="center",
        fontsize=fontsize,
        color=color,
        fontfamily="sans-serif",
    )


def draw_title(ax, text, y=7.5):
    ax.text(
        6,
        y,
        text,
        ha="center",
        va="center",
        fontsize=16,
        color=COLORS["white"],
        fontweight="bold",
        fontfamily="sans-serif",
    )


def draw_subtitle(ax, text, y=7.0):
    ax.text(
        6,
        y,
        text,
        ha="center",
        va="center",
        fontsize=11,
        color=COLORS["accent"],
        fontfamily="sans-serif",
    )


def save_diagram(fig, name):
    path = os.path.join(doc_dir, name)
    fig.savefig(
        path,
        dpi=150,
        bbox_inches="tight",
        facecolor=fig.get_facecolor(),
        edgecolor="none",
    )
    plt.close(fig)
    print(f"Saved: {path}")


# ======================================================================
# DIAGRAM 1: System Architecture Diagram (Three-Tier)
# ======================================================================
def diagram_architecture():
    fig, ax = setup_figure(14, 9)
    draw_title(ax, "System Architecture Diagram", y=8.5)
    draw_subtitle(ax, "Three-Tier Architecture of ResearchOS", y=8.0)

    # Tier labels
    tiers = [
        (0.5, 6.5, 13, 0.5, "PRESENTATION TIER", COLORS["secondary"]),
        (0.5, 3.8, 13, 0.5, "APPLICATION TIER (Next.js API Routes)", COLORS["primary"]),
        (0.5, 1.2, 13, 0.5, "DATA TIER", COLORS["success"]),
    ]
    for x, y, w, h, text, color in tiers:
        ax.add_patch(
            mpatches.FancyBboxPatch(
                (x, y),
                w,
                h,
                boxstyle="round,pad=0.05",
                facecolor=color,
                alpha=0.15,
                edgecolor=color,
                linewidth=1.5,
                linestyle="--",
            )
        )
        ax.text(
            x + w / 2,
            y + h / 2,
            text,
            ha="center",
            va="center",
            fontsize=9,
            color=color,
            fontweight="bold",
            fontfamily="sans-serif",
        )

    # Frontend components
    fe_components = [
        (
            1,
            5.2,
            2.5,
            1.2,
            "Next.js Dashboard\n(React / TypeScript)",
            COLORS["secondary"],
        ),
        (4, 5.2, 2.5, 1.2, "React Flow\nGraph Visualization", COLORS["secondary"]),
        (7, 5.2, 2.5, 1.2, "SSE Stream\nEventSource Listener", COLORS["secondary"]),
        (10, 5.2, 3, 1.2, "Auth UI\n(NextAuth.js)", COLORS["secondary"]),
    ]
    for x, y, w, h, text, color in fe_components:
        draw_box(ax, x, y, w, h, text, color, subtext="Client-side", fontsize=9)

    # Vertical arrows from FE to BE
    for cx in [2.25, 5.25, 8.25, 11.5]:
        draw_arrow(ax, cx, 5.2, cx, 4.2, COLORS["light"], lw=1.5)

    # Backend components
    be_components = [
        (
            0.8,
            2.8,
            2.2,
            0.9,
            "API Route Handler\n/api/research/stream",
            COLORS["primary"],
        ),
        (3.2, 2.8, 2.2, 0.9, "LangGraph\nPipeline", COLORS["primary"]),
        (5.6, 2.8, 1.8, 0.9, "13 Agent\nModules", COLORS["primary"]),
        (7.6, 2.8, 1.8, 0.9, "Normalizer\nTransform", COLORS["primary"]),
        (9.6, 2.8, 1.8, 0.9, "Translation\nEngine", COLORS["primary"]),
        (11.6, 2.8, 1.8, 0.9, "Auth\nNextAuth.js", COLORS["primary"]),
    ]
    for x, y, w, h, text, color in be_components:
        draw_box(ax, x, y, w, h, text, color, fontsize=8)

    # Horizontal arrows between BE components
    draw_arrow(ax, 3.0, 3.25, 3.2, 3.25, COLORS["light"], lw=1)
    draw_arrow(ax, 5.4, 3.25, 5.6, 3.25, COLORS["light"], lw=1)
    draw_arrow(ax, 7.4, 3.25, 7.6, 3.25, COLORS["light"], lw=1)
    draw_arrow(ax, 9.4, 3.25, 9.6, 3.25, COLORS["light"], lw=1)

    # External services
    ext = [
        (0.8, 1.7, 2.5, 0.7, "Mistral AI\n(LLM Provider)", COLORS["success"]),
        (3.5, 1.7, 2.5, 0.7, "Tavily Search\n(Web API)", COLORS["success"]),
        (6.2, 1.7, 2.5, 0.7, "LibreTranslate\n(Translation)", COLORS["success"]),
        (8.9, 1.7, 2.5, 0.7, "Google OAuth\n(Auth Provider)", COLORS["success"]),
    ]
    for x, y, w, h, text, color in ext:
        draw_box(ax, x, y, w, h, text, color, fontsize=8)

    # Database layer
    draw_box(
        ax,
        4,
        0.5,
        6,
        0.7,
        "MongoDB (Research History, Users, Sessions)",
        COLORS["success"],
        fontsize=9,
    )

    # Arrows from BE to external
    for bx, ex in [
        (1.9, 0.8 + 2.5 / 2),
        (4.3, 3.5 + 2.5 / 2),
        (6.5, 6.2 + 2.5 / 2),
        (10.5, 8.9 + 2.5 / 2),
    ]:
        draw_arrow(
            ax, bx, 2.8, ex, 2.4, COLORS["light"], lw=1, connectionstyle="arc3,rad=0.2"
        )

    # Arrow to DB
    draw_arrow(ax, 7, 1.7, 7, 1.2, COLORS["light"], lw=1.5)

    # Legend
    legend_y = 0.05
    legend_items = [
        (1, "Frontend Components", COLORS["secondary"]),
        (4.5, "Backend / API", COLORS["primary"]),
        (8, "External / Data", COLORS["success"]),
    ]
    for lx, ltext, lcolor in legend_items:
        ax.add_patch(
            mpatches.FancyBboxPatch(
                (lx, legend_y),
                0.3,
                0.25,
                boxstyle="round,pad=0.05",
                facecolor=lcolor,
                edgecolor=lcolor,
            )
        )
        ax.text(
            lx + 0.4,
            legend_y + 0.12,
            ltext,
            fontsize=8,
            color=COLORS["light"],
            va="center",
        )

    save_diagram(fig, "architecture.png")
    save_diagram(fig, "Figure_11_1_Architecture.png")


# ======================================================================
# DIAGRAM 2: Data Flow Diagram (DFD Level 0 & 1)
# ======================================================================
def diagram_dfd():
    fig, ax = setup_figure(14, 9)
    draw_title(ax, "Data Flow Diagram (DFD) - Level 0", y=8.5)
    draw_subtitle(ax, "ResearchOS Context Diagram", y=8.0)

    # Center system
    draw_box(
        ax,
        4.5,
        3.2,
        5,
        2.5,
        "ResearchOS\nAI Research System\n(0)",
        COLORS["primary"],
        fontsize=11,
    )

    # External entities
    entities = [
        (
            0.5,
            3.5,
            2.5,
            1.5,
            "User\n(Source / Sink)",
            COLORS["secondary"],
            [
                (5.0, 4.5, 2.5, 3.5, "Query, Credentials"),
                (2.5, 4.0, 5.0, 4.5, "Report, Stream, History"),
            ],
        ),
        (
            10.5,
            5.5,
            2.5,
            1.5,
            "Web Search\n(Tavily API)",
            COLORS["success"],
            [
                (9.5, 6.0, 10.5, 5.5, "Search Terms"),
                (10.5, 5.5, 9.5, 4.5, "Search Results"),
            ],
        ),
        (
            10.5,
            2,
            2.5,
            1.5,
            "MongoDB\nDatabase",
            COLORS["success"],
            [
                (9.0, 3.0, 10.5, 2.5, "Save/Load"),
                (10.5, 2.5, 9.0, 3.5, "History Data"),
            ],
        ),
        (
            0.5,
            6.5,
            2.5,
            1.5,
            "Mistral AI\n(LLM)",
            COLORS["success"],
            [
                (3.0, 6.5, 4.5, 5.0, "Prompts"),
                (4.5, 5.0, 3.0, 6.0, "Responses"),
            ],
        ),
    ]
    for x, y, w, h, text, color, flows in entities:
        draw_box(ax, x, y, w, h, text, color, fontsize=9)
        for fx1, fy1, fx2, fy2 in [(f[0], f[1], f[2], f[3]) for f in flows]:
            draw_arrow(ax, fx1, fy1, fx2, fy2, COLORS["light"], lw=1)

    # Data flow labels on specific arrows
    flow_labels = [
        (4.3, 5.5, "Research Topic"),
        (6.8, 4.2, "SSE Events"),
        (8.5, 5.8, "Search API"),
        (7.8, 1.8, "CRUD Ops"),
        (3.5, 6.2, "LLM Calls"),
    ]
    for fx, fy, text in flow_labels:
        ax.text(
            fx,
            fy,
            text,
            fontsize=7,
            color=COLORS["accent"],
            ha="center",
            va="bottom",
            fontfamily="sans-serif",
            bbox=dict(
                boxstyle="round,pad=0.15",
                facecolor=COLORS["bg"],
                edgecolor=COLORS["border"],
                alpha=0.8,
            ),
        )

    # DFD Level 1 inset
    ax_level1 = fig.add_axes([0.08, 0.02, 0.84, 0.22])
    ax_level1.set_xlim(0, 14)
    ax_level1.set_ylim(0, 2.5)
    ax_level1.axis("off")
    ax_level1.set_facecolor(COLORS["bg"])

    ax_level1.text(
        7,
        2.3,
        "DFD Level 1: Pipeline Processes",
        ha="center",
        fontsize=11,
        color=COLORS["white"],
        fontweight="bold",
        fontfamily="sans-serif",
    )

    proc_boxes = [
        (0.5, 0.3, 1.8, 0.8, "1.0\nPlanner"),
        (2.5, 0.3, 1.8, 0.8, "2.0\nResearcher"),
        (4.5, 0.3, 1.8, 0.8, "3.0\nFact Checker"),
        (6.5, 0.3, 1.8, 0.8, "4.0\nSynthesis"),
        (8.5, 0.3, 1.8, 0.8, "5.0\nReport Gen"),
        (10.5, 0.3, 1.8, 0.8, "6.0\nDebate"),
        (12.5, 0.3, 1.3, 0.8, "7.0\nOutput"),
    ]
    for x, y, w, h, text in proc_boxes:
        ax_level1.add_patch(
            FancyBboxPatch(
                (x, y),
                w,
                h,
                boxstyle="round,pad=0.08",
                facecolor=COLORS["primary"],
                edgecolor=COLORS["accent"],
                linewidth=1.5,
            )
        )
        ax_level1.text(
            x + w / 2,
            y + h / 2,
            text,
            ha="center",
            va="center",
            fontsize=7,
            color=COLORS["white"],
            fontweight="bold",
            fontfamily="sans-serif",
        )

    # Data stores
    stores = [(0.5, 1.5, 1.3, 0.6, "D1\nUser DB"), (12.5, 1.5, 1.3, 0.6, "D2\nCache")]
    for x, y, w, h, text in stores:
        ax_level1.add_patch(
            FancyBboxPatch(
                (x, y),
                w,
                h,
                boxstyle="round,pad=0.08",
                facecolor=COLORS["success"],
                edgecolor=COLORS["success"],
                linewidth=1.5,
                linestyle="--",
            )
        )
        ax_level1.text(
            x + w / 2,
            y + h / 2,
            text,
            ha="center",
            va="center",
            fontsize=7,
            color=COLORS["white"],
            fontweight="bold",
            fontfamily="sans-serif",
        )

    # Arrows between processes
    for i in range(len(proc_boxes) - 1):
        x1 = proc_boxes[i][0] + proc_boxes[i][2]
        x2 = proc_boxes[i + 1][0]
        ax_level1.annotate(
            "",
            xy=(x2, 0.7),
            xytext=(x1, 0.7),
            arrowprops=dict(arrowstyle="->", color=COLORS["light"], lw=1.5),
        )

    save_diagram(fig, "dfd.png")
    save_diagram(fig, "Figure_11_2_DFD.png")


# ======================================================================
# DIAGRAM 3: Entity-Relationship Diagram (ERD)
# ======================================================================
def diagram_erd():
    fig, ax = setup_figure(14, 9)
    draw_title(ax, "Entity-Relationship Diagram (ERD)", y=8.5)
    draw_subtitle(ax, "ResearchOS Database Schema", y=8.0)

    # Entity boxes
    entities = [
        (
            1,
            5.5,
            3,
            1.8,
            "User",
            [
                "user_id (PK)",
                "name",
                "email",
                "hashedPassword",
                "emailVerified",
                "image",
                "createdAt",
            ],
        ),
        (
            5.5,
            5.5,
            3,
            1.8,
            "ResearchQuery",
            [
                "query_id (PK)",
                "user_id (FK)",
                "topic",
                "depth",
                "debateMode",
                "createdAt",
            ],
        ),
        (
            10,
            5.5,
            3,
            1.8,
            "ResearchState",
            [
                "state_id (PK)",
                "query_id (FK)",
                "currentStage",
                "progress",
                "status",
                "pipelineResults",
            ],
        ),
        (
            3,
            1.8,
            3,
            1.8,
            "ResearchHistory",
            ["history_id (PK)", "user_id (FK)", "query", "result (JSON)", "createdAt"],
        ),
        (
            8,
            1.8,
            3,
            1.8,
            "Source",
            [
                "source_id (PK)",
                "history_id (FK)",
                "title",
                "url",
                "snippet",
                "reliabilityScore",
            ],
        ),
    ]

    for x, y, w, h, name, fields in entities:
        entity_color = (
            COLORS["primary"]
            if name in ["User", "ResearchQuery"]
            else COLORS["secondary"]
        )
        # Entity name header
        ax.add_patch(
            FancyBboxPatch(
                (x, y + h - 0.55),
                w,
                0.55,
                boxstyle="round,pad=0.08",
                facecolor=entity_color,
                edgecolor=entity_color,
                linewidth=2,
            )
        )
        ax.text(
            x + w / 2,
            y + h - 0.27,
            name,
            ha="center",
            va="center",
            fontsize=10,
            color=COLORS["white"],
            fontweight="bold",
            fontfamily="sans-serif",
        )
        # Fields
        ax.add_patch(
            FancyBboxPatch(
                (x, y),
                w,
                h - 0.55,
                boxstyle="round,pad=0.08",
                facecolor=COLORS["card"],
                edgecolor=entity_color,
                linewidth=1.5,
            )
        )
        for i, field in enumerate(fields):
            is_pk = "(PK)" in field
            is_fk = "(FK)" in field
            fc = (
                COLORS["warning"]
                if is_pk
                else (COLORS["accent"] if is_fk else COLORS["light"])
            )
            fw = "bold" if is_pk else "normal"
            ax.text(
                x + 0.15,
                y + h - 0.7 - i * 0.22,
                f"  {'#' if is_pk else ''}{field}",
                fontsize=7,
                color=fc,
                fontweight=fw,
                fontfamily="monospace",
            )

    # Relationships with cardinality
    relationships = [
        (4, 5.5, 5.5, 5.5, "1:N", 0.3),
        (8.5, 5.5, 10, 5.5, "1:1", 0.3),
        (4.5, 1.8, 3, 3.6, "1:N", -0.2),
        (6, 1.8, 8, 3.6, "1:N", 0.2),
    ]
    for x1, y1, x2, y2, label, rad in relationships:
        draw_arrow(
            ax,
            x1,
            y1 + 0.3,
            x2,
            y2 + 0.3,
            COLORS["light"],
            lw=1.5,
            connectionstyle=f"arc3,rad={rad}",
        )
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        ax.text(
            mx,
            my + 0.3,
            label,
            fontsize=9,
            color=COLORS["warning"],
            ha="center",
            va="center",
            fontweight="bold",
            fontfamily="sans-serif",
            bbox=dict(
                boxstyle="round,pad=0.15",
                facecolor=COLORS["bg"],
                edgecolor=COLORS["warning"],
                alpha=0.9,
            ),
        )

    # Legend
    ax.text(
        0.5,
        0.2,
        "PK = Primary Key",
        fontsize=8,
        color=COLORS["warning"],
        fontfamily="monospace",
    )
    ax.text(
        0.5,
        0.0,
        "FK = Foreign Key",
        fontsize=8,
        color=COLORS["accent"],
        fontfamily="monospace",
    )

    save_diagram(fig, "erd.png")
    save_diagram(fig, "Figure_11_3_ERD.png")


# ======================================================================
# DIAGRAM 4: Pipeline Agent Flow
# ======================================================================
def diagram_pipeline():
    fig, ax = setup_figure(16, 10)
    draw_title(ax, "ResearchOS 13-Stage Pipeline - Agent Flow", y=9.5)
    draw_subtitle(ax, "Strict Sequential Multi-Agent Research Pipeline", y=9.0)

    agents = [
        ("01", "Planner", "Extract intent\nCreate sub-questions", COLORS["primary"]),
        ("02", "Researcher", "Gather from\n5+ web sources", COLORS["secondary"]),
        ("03", "FactChecker", "Validate claims\n& reliability", COLORS["success"]),
        ("04", "Contradiction", "Detect conflicts\nacross sources", COLORS["warning"]),
        ("05", "Reflection", "Evaluate quality\nidentify weaknesses", COLORS["error"]),
        ("06", "Synthesis", "Combine findings\ncoherent narrative", COLORS["primary"]),
        ("07", "Report", "Generate structured\nreport output", COLORS["secondary"]),
        ("08", "Validator", "Verify topic match\nvalid JSON", COLORS["success"]),
        ("09", "Plagiarism", "Calculate similarity\nscore", COLORS["warning"]),
        ("10", "Rewrite", "Improve if high\nsimilarity", COLORS["error"]),
        ("11", "Trust-Score", "Calculate credibility\nmetrics", COLORS["primary"]),
        ("12", "OutputFormatter", "Clean & structure\nfinal JSON", COLORS["secondary"]),
        ("13", "Debate", "Pro/Con/Judge\nanalysis", COLORS["success"]),
    ]

    # Layout: 2 rows - first 7, then 6
    row1 = agents[:7]
    row2 = agents[7:]

    box_w = 1.6
    box_h = 1.4
    gap_x = 0.35
    start_x = 0.3

    # Row 1
    for i, (num, name, desc, color) in enumerate(row1):
        x = start_x + i * (box_w + gap_x)
        y = 6.5
        draw_box(
            ax, x, y, box_w, box_h, f"{num}\n{name}", color, fontsize=8, subtext=desc
        )
        if i > 0:
            px = start_x + (i - 1) * (box_w + gap_x) + box_w
            draw_arrow(ax, px, y + box_h / 2, x, y + box_h / 2, COLORS["gray"], lw=1.5)

    # Row 2
    for i, (num, name, desc, color) in enumerate(row2):
        x = start_x + i * (box_w + gap_x) + 0.5
        y = 4.2
        draw_box(
            ax, x, y, box_w, box_h, f"{num}\n{name}", color, fontsize=8, subtext=desc
        )
        if i > 0:
            px = start_x + (i - 1) * (box_w + gap_x) + box_w + 0.5
            draw_arrow(ax, px, y + box_h / 2, x, y + box_h / 2, COLORS["gray"], lw=1.5)

    # Arrow from row1 to row2
    last_x_row1 = start_x + 6 * (box_w + gap_x) + box_w / 2
    draw_arrow(
        ax,
        last_x_row1,
        6.5,
        last_x_row1,
        5.6,
        COLORS["accent"],
        lw=2,
        connectionstyle="arc3,rad=0",
    )

    # Input node
    draw_box(
        ax,
        5,
        8.4,
        3,
        0.7,
        "INPUT: Research Query + Debate Mode",
        COLORS["accent"],
        fontsize=9,
    )

    # Output node
    draw_box(
        ax,
        start_x + 6 * (box_w + gap_x) + box_w / 2 - 1.5,
        2.2,
        3,
        0.7,
        "OUTPUT: Report + Sources + Trust Score",
        COLORS["success"],
        fontsize=9,
    )

    # Arrows in/out
    draw_arrow(ax, 6.5, 8.4, 5.5, 7.2, COLORS["accent"], lw=2)
    draw_arrow(ax, last_x_row1, 4.2, last_x_row1, 2.9, COLORS["accent"], lw=2)

    # Quality gates
    gates = [
        (start_x + 1 * (box_w + gap_x) + box_w, 8.0, "Source\nQuality"),
        (start_x + 3 * (box_w + gap_x) + box_w, 8.0, "Consistency\nCheck"),
        (start_x + 6 * (box_w + gap_x) + box_w, 8.0, "Plagiarism\nScan"),
    ]
    for gx, gy, gtext in gates:
        ax.add_patch(
            mpatches.FancyBboxPatch(
                (gx - 0.3, gy - 0.2),
                0.6,
                0.4,
                boxstyle="round,pad=0.05",
                facecolor=COLORS["warning"],
                edgecolor=COLORS["warning"],
                alpha=0.7,
            )
        )
        ax.text(
            gx,
            gy,
            gtext,
            fontsize=6,
            color=COLORS["white"],
            ha="center",
            va="center",
            fontweight="bold",
            fontfamily="sans-serif",
        )

    # Legend colors
    legend_y = 0.3
    colors = [
        (1, "Planning/Research", COLORS["primary"]),
        (4, "Analysis", COLORS["success"]),
        (7, "Quality Assurance", COLORS["warning"]),
        (10, "Output", COLORS["secondary"]),
    ]
    for lx, ltext, lcolor in colors:
        ax.add_patch(
            mpatches.FancyBboxPatch(
                (lx, legend_y),
                0.3,
                0.25,
                boxstyle="round,pad=0.05",
                facecolor=lcolor,
                edgecolor=lcolor,
            )
        )
        ax.text(
            lx + 0.4,
            legend_y + 0.12,
            ltext,
            fontsize=8,
            color=COLORS["light"],
            va="center",
        )

    save_diagram(fig, "pipeline.png")
    save_diagram(fig, "Figure_11_4_Pipeline.png")


# ======================================================================
# DIAGRAM 5: Synopsis Analysis Diagram (ER for Synopsis)
# ======================================================================
def diagram_synopsis_analysis():
    fig, ax = setup_figure(12, 8)
    draw_title(ax, "System Analysis - Entity-Relationship Diagram", y=7.5)
    draw_subtitle(ax, "ResearchOS Core Data Entities", y=7.0)

    # Central entity
    draw_box(ax, 4.5, 3, 3, 1.5, "ResearchOS\nSystem", COLORS["primary"], fontsize=11)

    # Surrounding entities
    surr_entities = [
        (0.5, 5.5, 2.5, 1.3, "User\n(Researcher)", COLORS["secondary"], 5.0, 4.5),
        (9, 5.5, 2.5, 1.3, "Query\n(Topic + Depth)", COLORS["secondary"], 7.5, 4.5),
        (0.5, 0.5, 2.5, 1.3, "Source\n(Web Results)", COLORS["success"], 4.5, 3.0),
        (9, 0.5, 2.5, 1.3, "Report\n(Findings)", COLORS["success"], 7.5, 3.0),
        (4.5, 6, 2, 0.8, "Pipeline State\n(13 Stages)", COLORS["warning"], 5.5, 4.5),
        (4.5, 0.3, 2, 0.8, "History\n(Persisted)", COLORS["warning"], 5.5, 3.0),
    ]
    for x, y, w, h, text, color, ax1, ay1 in surr_entities:
        draw_box(ax, x, y, w, h, text, color, fontsize=8)
        draw_arrow(ax, ax1, ay1, x + w / 2, y + h, COLORS["light"], lw=1.2)

    # Arrows between center and surrounding
    for ex, ey, cx, cy in [(2, 5.5, 4.5, 4.5), (9.5, 5.5, 7.5, 4.5)]:
        draw_arrow(ax, cx, cy, ex, ey, COLORS["light"], lw=1.2)

    # Legend
    legend_y = 0.05
    items = [
        (1, "Core Entity", COLORS["primary"]),
        (4, "Process Entity", COLORS["secondary"]),
        (7, "Data Entity", COLORS["success"]),
    ]
    for lx, ltext, lcolor in items:
        ax.add_patch(
            mpatches.FancyBboxPatch(
                (lx, legend_y),
                0.25,
                0.2,
                boxstyle="round,pad=0.05",
                facecolor=lcolor,
                edgecolor=lcolor,
            )
        )
        ax.text(
            lx + 0.35,
            legend_y + 0.1,
            ltext,
            fontsize=8,
            color=COLORS["light"],
            va="center",
        )

    save_diagram(fig, "synopsis_analysis_erd.png")


# ======================================================================
# DIAGRAM 6: Gantt Chart
# ======================================================================
def diagram_gantt():
    fig, ax = plt.subplots(1, 1, figsize=(12, 6))
    fig.patch.set_facecolor(COLORS["bg"])
    ax.set_facecolor(COLORS["bg"])

    phases = [
        ("Requirement Analysis", 0, 2),
        ("Architecture Design", 2, 4),
        ("Auth & DB Setup", 4, 6),
        ("Core Agent Development", 6, 10),
        ("Frontend Dashboard", 10, 13),
        ("Integration & Testing", 13, 15),
        ("Deployment & Docs", 15, 16),
    ]

    colors_bar = [
        COLORS["primary"],
        COLORS["secondary"],
        COLORS["success"],
        COLORS["warning"],
        COLORS["error"],
        COLORS["accent"],
        COLORS["primary"],
    ]

    y_pos = range(len(phases))
    for i, (name, start, end) in enumerate(phases):
        ax.barh(
            i,
            end - start,
            left=start,
            height=0.5,
            color=colors_bar[i],
            edgecolor=COLORS["light"],
            linewidth=1,
            alpha=0.85,
        )
        ax.text(
            start + (end - start) / 2,
            i,
            f"W{start + 1}-W{end}",
            ha="center",
            va="center",
            fontsize=9,
            color=COLORS["white"],
            fontweight="bold",
            fontfamily="sans-serif",
        )

    ax.set_yticks(list(y_pos))
    ax.set_yticklabels([p[0] for p in phases])
    ax.set_xlabel("Timeline (Weeks)", color=COLORS["light"], fontfamily="sans-serif")
    ax.set_title(
        "Project Gantt Chart - Development Timeline",
        color=COLORS["white"],
        fontsize=14,
        fontweight="bold",
        fontfamily="sans-serif",
        pad=15,
    )

    ax.set_xticks(range(0, 17, 2))
    ax.set_xticklabels([f"Week {i}" for i in range(1, 18, 2)], color=COLORS["light"])
    ax.set_xlim(0, 16)
    ax.tick_params(colors=COLORS["light"], labelsize=9)
    ax.spines["bottom"].set_color(COLORS["border"])
    ax.spines["left"].set_color(COLORS["border"])
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)

    save_diagram(fig, "gantt_chart.png")
    save_diagram(fig, "Figure_8_1_Gantt.png")


# ======================================================================
# Run all diagrams
# ======================================================================
if __name__ == "__main__":
    print("Generating diagrams...")
    diagram_architecture()
    diagram_dfd()
    diagram_erd()
    diagram_pipeline()
    diagram_synopsis_analysis()
    diagram_gantt()
    print("\nAll diagrams generated successfully!")
