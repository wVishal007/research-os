import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
import numpy as np
import os

output_dir = os.path.dirname(os.path.abspath(__file__))

# Colors - simple, clean, student-style
C = {
    "blue": "#2563eb",
    "green": "#16a34a",
    "orange": "#ea580c",
    "purple": "#7c3aed",
    "teal": "#0d9488",
    "red": "#dc2626",
    "gray": "#64748b",
    "light": "#f1f5f9",
    "dark": "#1e293b",
    "white": "#ffffff",
    "border": "#cbd5e1",
}


def setup_figure(w=12, h=8):
    fig, ax = plt.subplots(1, 1, figsize=(w, h))
    ax.set_xlim(0, w)
    ax.set_ylim(0, h)
    ax.axis("off")
    fig.patch.set_facecolor(C["white"])
    ax.set_facecolor(C["white"])
    return fig, ax


def box(ax, x, y, w, h, text, color=C["blue"], fs=10, sub=None):
    box = FancyBboxPatch(
        (x, y),
        w,
        h,
        boxstyle="round,pad=0.08",
        facecolor=color,
        edgecolor=color,
        linewidth=1.5,
    )
    ax.add_patch(box)
    ax.text(
        x + w / 2,
        y + h / 2,
        text,
        ha="center",
        va="center",
        fontsize=fs,
        color="white",
        fontweight="bold",
    )
    if sub:
        ax.text(
            x + w / 2,
            y + h / 2 - 0.35,
            sub,
            ha="center",
            va="top",
            fontsize=7,
            color="white",
            alpha=0.85,
        )


def arrow(ax, x1, y1, x2, y2, color=C["gray"], lw=1.5, style="arc3,rad=0"):
    ax.add_patch(
        FancyArrowPatch(
            (x1, y1),
            (x2, y2),
            arrowstyle="->,head_width=0.25,head_length=0.12",
            color=color,
            lw=lw,
            connectionstyle=style,
        )
    )


def label(ax, x, y, text, color=C["dark"], fs=8, ha="center"):
    ax.text(x, y, text, ha=ha, va="center", fontsize=fs, color=color)


def title_txt(ax, text, y=7.5):
    ax.text(
        6,
        y,
        text,
        ha="center",
        va="center",
        fontsize=15,
        color=C["dark"],
        fontweight="bold",
    )


def save(fig, name):
    path = os.path.join(output_dir, name)
    fig.savefig(path, dpi=150, bbox_inches="tight", facecolor="white", edgecolor="none")
    plt.close(fig)
    print(f"  Saved: {name}")


# ============================================================
# Figure 5.1: System Architecture (Three-Tier)
# ============================================================
def fig_architecture():
    fig, ax = setup_figure(14, 8)
    title_txt(ax, "System Architecture Diagram", y=7.5)
    label(ax, 6, 7.1, "ResearchOS - Three Tier Architecture", fs=10, color=C["gray"])

    # Tier backgrounds
    tiers = [
        (0.5, 5.6, 13, 0.4, "PRESENTATION TIER (Frontend)", C["blue"]),
        (0.5, 3.2, 13, 0.4, "APPLICATION TIER (Backend / API)", C["purple"]),
        (0.5, 0.6, 13, 0.4, "DATA TIER (Storage / External)", C["green"]),
    ]
    for x, y, w, h, text, color in tiers:
        ax.add_patch(
            mpatches.FancyBboxPatch(
                (x, y),
                w,
                h,
                boxstyle="round,pad=0.05",
                facecolor=color,
                alpha=0.08,
                edgecolor=color,
                linewidth=1,
                linestyle="--",
            )
        )
        ax.text(
            x + w / 2,
            y + h / 2,
            text,
            ha="center",
            va="center",
            fontsize=8,
            color=color,
            fontweight="bold",
        )

    # Frontend
    fe = [
        (0.8, 4.4, 2.8, 1.0, "Next.js App\n(React + TypeScript)", C["blue"]),
        (4.0, 4.4, 2.8, 1.0, "React Flow\nGraph Visualization", C["blue"]),
        (7.2, 4.4, 2.8, 1.0, "SSE Stream\n(EventSource Listener)", C["blue"]),
        (10.4, 4.4, 2.8, 1.0, "Auth Pages\n(Login / Signup)", C["blue"]),
    ]
    for x, y, w, h, text, color in fe:
        box(ax, x, y, w, h, text, color, fs=9)

    # Arrows down
    for cx in [2.2, 5.4, 8.6, 11.8]:
        arrow(ax, cx, 4.4, cx, 3.6, C["gray"], lw=1)

    # Backend
    be = [
        (0.8, 2.2, 2.5, 0.8, "API Route Handler\n/api/research/*", C["purple"]),
        (3.6, 2.2, 2.5, 0.8, "LangGraph Pipeline\n13 Agents", C["purple"]),
        (6.4, 2.2, 2.0, 0.8, "Normalizer\nData Transform", C["purple"]),
        (8.7, 2.2, 2.0, 0.8, "NextAuth.js\nAuth Handler", C["purple"]),
        (11.0, 2.2, 2.2, 0.8, "Translation\nEngine", C["purple"]),
    ]
    for x, y, w, h, text, color in be:
        box(ax, x, y, w, h, text, color, fs=8)

    # Arrows between BE components
    arrow(ax, 3.3, 2.6, 3.6, 2.6, C["gray"], lw=1)
    arrow(ax, 6.1, 2.6, 6.4, 2.6, C["gray"], lw=1)
    arrow(ax, 8.4, 2.6, 8.7, 2.6, C["gray"], lw=1)
    arrow(ax, 10.7, 2.6, 11.0, 2.6, C["gray"], lw=1)

    # External / Data
    ext = [
        (0.8, 1.1, 2.5, 0.7, "Mistral AI\n(LLM)", C["green"]),
        (3.6, 1.1, 2.5, 0.7, "Tavily Search\n(Web API)", C["green"]),
        (6.4, 1.1, 2.5, 0.7, "MongoDB\n(Database)", C["green"]),
        (9.2, 1.1, 2.5, 0.7, "Google OAuth\n(Auth Provider)", C["green"]),
    ]
    for x, y, w, h, text, color in ext:
        box(ax, x, y, w, h, text, color, fs=8)

    # Arrows: BE -> External
    arrow(ax, 2.05, 2.2, 2.05, 1.8, C["gray"], lw=1)
    arrow(ax, 4.85, 2.2, 4.85, 1.8, C["gray"], lw=1)
    arrow(ax, 7.65, 2.2, 7.65, 1.8, C["gray"], lw=1)
    arrow(ax, 10.45, 2.2, 10.45, 1.8, C["gray"], lw=1)

    # Legend
    lx = 0.5
    for i, (c, t) in enumerate(
        [
            (C["blue"], "Frontend"),
            (C["purple"], "Backend"),
            (C["green"], "Data/External"),
        ]
    ):
        ax.add_patch(
            mpatches.Rectangle((lx + i * 4.5, 0.05), 0.3, 0.2, facecolor=c, edgecolor=c)
        )
        label(ax, lx + i * 4.5 + 0.45, 0.15, t, fs=7)

    save(fig, "Figure_5_1_Architecture.png")


# ============================================================
# Figure 5.2: Data Flow Diagram (DFD Level 0)
# ============================================================
def fig_dfd():
    fig, ax = setup_figure(14, 8)
    title_txt(ax, "Data Flow Diagram (DFD) - Level 0", y=7.5)
    label(ax, 6, 7.1, "ResearchOS Context Diagram", fs=10, color=C["gray"])

    # Center system
    box(ax, 5, 3.2, 4, 2.2, "ResearchOS\nAI Research System", C["purple"], fs=11)

    # External entities
    entities = [
        (
            0.5,
            3.5,
            2.5,
            1.3,
            "User",
            C["blue"],
            [(4.5, 4.3, 5.0, 4.3), (5.0, 3.8, 4.5, 3.8)],
        ),
        (11, 5.5, 2.5, 1.3, "Web Search\n(Tavily)", C["green"], [(9.5, 5.8, 9.0, 5.0)]),
        (11, 2.0, 2.5, 1.3, "MongoDB\nDatabase", C["green"], [(9.5, 3.0, 9.0, 3.8)]),
        (0.5, 6.0, 2.5, 1.3, "Mistral AI\n(LLM)", C["green"], [(3.0, 6.3, 5.0, 5.0)]),
    ]

    for x, y, w, h, text, color, flows in entities:
        box(ax, x, y, w, h, text, color, fs=9)
        for x1, y1, x2, y2 in flows:
            arrow(ax, x1, y1, x2, y2, C["gray"], lw=1.2)

    # Data flow labels
    flows_text = [
        (4.2, 5.3, "Query"),
        (6.8, 4.0, "SSE Events"),
        (8.2, 5.5, "Search"),
        (8.2, 2.8, "CRUD"),
        (3.5, 5.8, "LLM Calls"),
    ]
    for fx, fy, t in flows_text:
        ax.text(
            fx,
            fy,
            t,
            fontsize=7,
            color=C["orange"],
            ha="center",
            va="bottom",
            bbox=dict(
                boxstyle="round,pad=0.1",
                facecolor="white",
                edgecolor=C["border"],
                alpha=0.9,
            ),
        )

    # Level 1 inset
    ax2 = fig.add_axes([0.06, 0.02, 0.88, 0.22])
    ax2.set_xlim(0, 14)
    ax2.set_ylim(0, 2.5)
    ax2.axis("off")
    ax2.set_facecolor("white")
    ax2.text(
        7,
        2.3,
        "DFD Level 1: Pipeline Processes",
        ha="center",
        fontsize=10,
        color=C["dark"],
        fontweight="bold",
    )

    procs = [
        (0.3, 0.4, 1.6, 0.7, "1.0\nPlanner"),
        (2.1, 0.4, 1.6, 0.7, "2.0\nResearcher"),
        (3.9, 0.4, 1.6, 0.7, "3.0\nFactCheck"),
        (5.7, 0.4, 1.6, 0.7, "4.0\nSynthesis"),
        (7.5, 0.4, 1.6, 0.7, "5.0\nReport"),
        (9.3, 0.4, 1.6, 0.7, "6.0\nDebate"),
        (11.1, 0.4, 1.6, 0.7, "7.0\nOutput"),
    ]
    for x, y, w, h, text in procs:
        pbox = FancyBboxPatch(
            (x, y),
            w,
            h,
            boxstyle="round,pad=0.06",
            facecolor=C["purple"],
            edgecolor=C["blue"],
            linewidth=1.2,
        )
        ax2.add_patch(pbox)
        ax2.text(
            x + w / 2,
            y + h / 2,
            text,
            ha="center",
            va="center",
            fontsize=7,
            color="white",
            fontweight="bold",
        )

    stores = [(0.3, 1.5, 1.2, 0.5, "D1\nUsers"), (11.1, 1.5, 1.2, 0.5, "D2\nCache")]
    for x, y, w, h, text in stores:
        sbox = FancyBboxPatch(
            (x, y),
            w,
            h,
            boxstyle="round,pad=0.06",
            facecolor=C["green"],
            edgecolor=C["green"],
            linewidth=1.2,
            linestyle="--",
        )
        ax2.add_patch(sbox)
        ax2.text(
            x + w / 2,
            y + h / 2,
            text,
            ha="center",
            va="center",
            fontsize=7,
            color="white",
            fontweight="bold",
        )

    for i in range(len(procs) - 1):
        x1 = procs[i][0] + procs[i][2]
        x2 = procs[i + 1][0]
        ax2.annotate(
            "",
            xy=(x2, 0.75),
            xytext=(x1, 0.75),
            arrowprops=dict(arrowstyle="->", color=C["gray"], lw=1.2),
        )

    save(fig, "Figure_5_2_DFD.png")


# ============================================================
# Figure 5.3: Entity-Relationship Diagram (ERD)
# ============================================================
def fig_erd():
    fig, ax = setup_figure(14, 9)
    title_txt(ax, "Entity-Relationship Diagram (ERD)", y=8.5)
    label(ax, 6, 8.1, "ResearchOS Database Schema", fs=10, color=C["gray"])

    entities = [
        (
            1,
            6.0,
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
            6.0,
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
            6.0,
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
            2.0,
            3,
            1.8,
            "ResearchHistory",
            ["history_id (PK)", "user_id (FK)", "query", "result (JSON)", "createdAt"],
        ),
        (
            8,
            2.0,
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
        color = C["purple"] if name in ["User", "ResearchQuery"] else C["blue"]
        # Header
        ax.add_patch(
            FancyBboxPatch(
                (x, y + h - 0.5),
                w,
                0.5,
                boxstyle="round,pad=0.06",
                facecolor=color,
                edgecolor=color,
                linewidth=1.5,
            )
        )
        ax.text(
            x + w / 2,
            y + h - 0.25,
            name,
            ha="center",
            va="center",
            fontsize=10,
            color="white",
            fontweight="bold",
        )
        # Body
        ax.add_patch(
            FancyBboxPatch(
                (x, y),
                w,
                h - 0.5,
                boxstyle="round,pad=0.06",
                facecolor="white",
                edgecolor=color,
                linewidth=1.2,
            )
        )
        for i, field in enumerate(fields):
            fc = (
                C["orange"]
                if "(PK)" in field
                else (C["blue"] if "(FK)" in field else C["dark"])
            )
            fw = "bold" if "(PK)" in field else "normal"
            ax.text(
                x + 0.15,
                y + h - 0.65 - i * 0.22,
                field,
                fontsize=7,
                color=fc,
                fontweight=fw,
            )

    # Relationships
    rels = [
        (4, 6.3, 5.5, 6.3, "1:N"),
        (8.5, 6.3, 10, 6.3, "1:1"),
        (4.5, 2.3, 3, 3.8, "1:N"),
        (6, 2.3, 8, 3.8, "1:N"),
    ]
    for x1, y1, x2, y2, rl in rels:
        arrow(ax, x1, y1, x2, y2, C["gray"], lw=1.5, style="arc3,rad=0.2")
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        ax.text(
            mx,
            my + 0.3,
            rl,
            fontsize=9,
            color=C["orange"],
            ha="center",
            va="center",
            fontweight="bold",
            bbox=dict(
                boxstyle="round,pad=0.1",
                facecolor="white",
                edgecolor=C["orange"],
                alpha=0.9,
            ),
        )

    label(ax, 0.5, 0.2, "PK = Primary Key  |  FK = Foreign Key", fs=8, color=C["gray"])
    save(fig, "Figure_5_3_ERD.png")


# ============================================================
# Figure 5.4: Pipeline Flowchart
# ============================================================
def fig_pipeline():
    fig, ax = setup_figure(16, 7)
    title_txt(ax, "ResearchOS - 13-Stage Pipeline Flow", y=6.5)
    label(
        ax,
        8,
        6.1,
        "Strict Sequential Multi-Agent Research Pipeline",
        fs=10,
        color=C["gray"],
    )

    agents = [
        ("01", "Planner", "Extract intent\nSub-questions", C["blue"]),
        ("02", "Researcher", "5+ web sources\nTavily API", C["teal"]),
        ("03", "FactChecker", "Validate claims\nReliability", C["green"]),
        ("04", "Contradiction", "Detect conflicts\nInconsistencies", C["orange"]),
        ("05", "Reflection", "Quality check\nWeak areas", C["red"]),
        ("06", "Synthesis", "Combine findings\nNarrative", C["purple"]),
        ("07", "Report", "Structured report\nwith citations", C["blue"]),
        ("08", "Validator", "Topic relevance\nJSON check", C["teal"]),
        ("09", "Plagiarism", "Similarity score\nDetection", C["green"]),
        ("10", "Rewrite", "Improve content\nThreshold check", C["orange"]),
        ("11", "Trust-Score", "Credibility\nmetrics", C["red"]),
        ("12", "Formatter", "Clean JSON\nStructure", C["purple"]),
        ("13", "Debate", "Pro/Con/Judge\nAnalysis", C["blue"]),
    ]

    bw, bh, gap = 1.5, 1.3, 0.3
    row1 = agents[:7]
    row2 = agents[7:]

    for i, (num, name, desc, color) in enumerate(row1):
        x = 0.3 + i * (bw + gap)
        y = 4.0
        box(ax, x, y, bw, bh, f"{num}\n{name}", color, fs=8, sub=desc)
        if i > 0:
            px = 0.3 + (i - 1) * (bw + gap) + bw
            arrow(ax, px, y + bh / 2, x, y + bh / 2, C["gray"], lw=1.2)

    for i, (num, name, desc, color) in enumerate(row2):
        x = 0.6 + i * (bw + gap)
        y = 2.0
        box(ax, x, y, bw, bh, f"{num}\n{name}", color, fs=8, sub=desc)
        if i > 0:
            px = 0.6 + (i - 1) * (bw + gap) + bw
            arrow(ax, px, y + bh / 2, x, y + bh / 2, C["gray"], lw=1.2)

    # Input
    box(ax, 5.5, 5.5, 3, 0.6, "INPUT: Research Query + Debate Mode", C["blue"], fs=9)
    arrow(ax, 7, 5.5, 4.5, 4.65, C["gray"], lw=1.5, style="arc3,rad=-0.3")

    # Output
    box(ax, 6.5, 0.6, 3, 0.6, "OUTPUT: Report + Sources + Score", C["green"], fs=9)
    last_x = 0.6 + 5 * (bw + gap) + bw / 2
    arrow(ax, last_x, 2.0, last_x, 1.2, C["gray"], lw=1.5)

    # Legend
    for i, (c, t) in enumerate(
        [
            (C["blue"], "Planning"),
            (C["teal"], "Research"),
            (C["green"], "Quality"),
            (C["orange"], "Analysis"),
            (C["red"], "Validation"),
            (C["purple"], "Output"),
        ]
    ):
        ax.add_patch(
            mpatches.Rectangle(
                (0.5 + i * 2.5, 0.05), 0.25, 0.18, facecolor=c, edgecolor=c
            )
        )
        label(ax, 0.5 + i * 2.5 + 0.4, 0.14, t, fs=7)

    save(fig, "Figure_5_4_Pipeline.png")


# ============================================================
# Figure 4.1: Gantt Chart
# ============================================================
def fig_gantt():
    fig, ax = plt.subplots(1, 1, figsize=(12, 5))
    fig.patch.set_facecolor("white")
    ax.set_facecolor("white")

    phases = [
        ("Requirement Analysis", 0, 2),
        ("Architecture Design", 2, 4),
        ("Auth & Database Setup", 4, 6),
        ("Core Agent Development", 6, 10),
        ("Frontend Dashboard", 10, 13),
        ("Integration & Testing", 13, 15),
        ("Deployment & Docs", 15, 16),
    ]
    colors = [
        C["blue"],
        C["teal"],
        C["green"],
        C["orange"],
        C["purple"],
        C["red"],
        C["blue"],
    ]

    for i, (name, start, end) in enumerate(phases):
        ax.barh(
            i,
            end - start,
            left=start,
            height=0.5,
            color=colors[i],
            edgecolor=C["border"],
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
            color="white",
            fontweight="bold",
        )

    ax.set_yticks(range(len(phases)))
    ax.set_yticklabels([p[0] for p in phases], fontsize=10)
    ax.set_xlabel("Timeline (Weeks)", fontsize=10)
    ax.set_title(
        "Project Gantt Chart - Development Timeline",
        fontsize=14,
        fontweight="bold",
        pad=10,
    )
    ax.set_xticks(range(0, 17, 2))
    ax.set_xticklabels([f"Week {i}" for i in range(1, 18, 2)])
    ax.set_xlim(0, 16)
    ax.tick_params(labelsize=9)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["bottom"].set_color(C["border"])
    ax.spines["left"].set_color(C["border"])

    save(fig, "Figure_4_1_Gantt.png")


# ============================================================
# Run all
# ============================================================
if __name__ == "__main__":
    print("Generating diagrams...")
    fig_architecture()
    fig_dfd()
    fig_erd()
    fig_pipeline()
    fig_gantt()
    print("\nAll diagrams generated successfully!")
