"use client";

import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";
import { Loader2 } from "lucide-react";

interface MermaidBlock {
  id: string;
  diagram: string;
  title: string;
  description: string;
  renderId: string;
}

interface MermaidRendererProps {
  content: string;
}

export function MermaidRenderer({ content }: MermaidRendererProps) {
  const [ready, setReady] = useState(false);
  const [blocks, setBlocks] = useState<MermaidBlock[]>([]);
  const [rendered, setRendered] = useState<Set<string>>(new Set());
  const containerRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const renderAttempted = useRef<Set<string>>(new Set());
  const renderIdCounter = useRef(0);

  useEffect(() => {
    mermaid.initialize({
      theme: "dark",
      themeVariables: {
        primaryColor: "#8b5cf6",
        primaryTextColor: "#e2e8f0",
        primaryBorderColor: "#a78bfa",
        lineColor: "#00f5ff",
        secondaryColor: "#1e1b4b",
        tertiaryColor: "#0f0d2e",
        clusterBkg: "rgba(15, 13, 46, 0.6)",
        clusterBorder: "rgba(139, 92, 246, 0.3)",
        edgeLabelBackground: "rgba(15, 13, 46, 0.8)",
        nodeBorder: "#8b5cf6",
        mainBkg: "rgba(30, 27, 75, 0.6)",
      },
      flowchart: { useMaxWidth: true, htmlLabels: true, curve: "basis" },
      sequence: { showSequenceNumbers: true },
      fontSize: 14,
    });
    setReady(true);
  }, []);

  useEffect(() => {
    const mermaidRegex = /```mermaid\n([\s\S]*?)```/g;
    const extracted: MermaidBlock[] = [];
    let match: RegExpExecArray | null;
    let idx = 0;

    while ((match = mermaidRegex.exec(content)) !== null) {
      const diagram = match[1].trim();
      if (!diagram) continue;

      const before = content.slice(Math.max(0, match.index - 300), match.index);
      const titleMatch = before.match(/### (.+)/g);
      const descMatch = before.match(/^> (.+)/m);
      const lastTitle = titleMatch
        ? titleMatch[titleMatch.length - 1].replace("### ", "").trim()
        : `Diagram ${idx + 1}`;
      const description = descMatch ? descMatch[1].trim() : "";

      renderIdCounter.current++;
      extracted.push({
        id: `mermaid-${idx}`,
        diagram,
        title: lastTitle,
        description,
        renderId: `mermaid-render-${renderIdCounter.current}`,
      });
      idx++;
    }

    setBlocks(extracted);
    setRendered(new Set());
    renderAttempted.current = new Set();
    containerRefs.current = {};
  }, [content]);

  useEffect(() => {
    if (!ready || blocks.length === 0) return;

    blocks.forEach((block) => {
      if (renderAttempted.current.has(block.id)) return;
      renderAttempted.current.add(block.id);

      const el = containerRefs.current[block.id];
      if (!el) return;

      mermaid
        .render(block.renderId, block.diagram)
        .then(({ svg }) => {
          el.innerHTML = svg;
          setRendered((prev) => new Set(prev).add(block.id));
        })
        .catch((err) => {
          console.warn(`[Mermaid] Failed to render "${block.title}":`, err);
          el.innerHTML = `<pre class="text-red-400 text-xs p-2 border border-red-500/30 rounded bg-red-500/5"><code>${block.diagram}</code></pre>`;
          setRendered((prev) => new Set(prev).add(block.id));
        });
    });
  }, [ready, blocks]);

  if (blocks.length === 0) {
    return (
      <div className="text-sm text-muted-foreground italic py-4">
        No visualizations were generated for this report.
      </div>
    );
  }

  return (
    <div className="space-y-6 my-6">
      {blocks.map((block) => (
        <div key={block.id} className="neon-card rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="text-xs font-semibold text-cyan-400 uppercase tracking-wider"
              style={{ fontFamily: "var(--font-orbitron)" }}
            >
              Diagram
            </span>
          </div>
          <h4 className="text-sm font-semibold text-foreground mb-1">{block.title}</h4>
          {block.description && (
            <p className="text-xs text-muted-foreground mb-3">{block.description}</p>
          )}
          <div className="relative min-h-[60px]">
            <div
              ref={(el) => { containerRefs.current[block.id] = el; }}
              className="mermaid-wrapper flex justify-center py-2"
            />
            {!rendered.has(block.id) && (
              <div className="absolute inset-0 flex items-center justify-center gap-2 text-muted-foreground bg-background/50 rounded">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-xs">Rendering diagram...</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
