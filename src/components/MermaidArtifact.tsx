import { useEffect, useMemo, useState } from "react";
import DOMPurify from "dompurify";

type MermaidApi = {
  initialize: (config: Record<string, unknown>) => void;
  render: (id: string, source: string) => Promise<{ svg: string }>;
};

let mermaidPromise: Promise<MermaidApi> | null = null;
let mermaidInitialized = false;

async function loadMermaid() {
  if (!mermaidPromise) {
    // Mermaidは巨大でVite buildが重くなりやすいため、このスターターではCDNから遅延読み込みする。
    // 本番で完全自己ホストしたい場合は docs/04_SECURITY.md と docs/08_NEXT_STEPS.md を参照して、
    // npm package importに差し替える。
    const mermaidCdnUrl = "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";
    mermaidPromise = import(/* @vite-ignore */ mermaidCdnUrl).then(
      (module) => module.default as MermaidApi,
    );
  }

  const mermaid = await mermaidPromise;

  if (!mermaidInitialized) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "dark",
      deterministicIds: true,
      deterministicIDSeed: "artifact-canvas",
    });
    mermaidInitialized = true;
  }

  return mermaid;
}

function safeMermaidId(id: string) {
  return `artifact-${id.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
}

export function MermaidArtifact({ id, chart }: { id: string; chart: string }) {
  const [svg, setSvg] = useState("");
  const [error, setError] = useState<string | null>(null);

  const renderId = useMemo(() => safeMermaidId(id), [id]);

  useEffect(() => {
    let cancelled = false;

    async function renderMermaid() {
      try {
        setError(null);
        setSvg("");

        // 15KBを超える図は、LLMが暴走した可能性が高い。
        // UX上も重くなるので、まずは明示的に止める。
        if (chart.length > 15_000) {
          throw new Error("Mermaid source is too large. Keep diagrams under 15KB for smooth rendering.");
        }

        const mermaid = await loadMermaid();
        const result = await mermaid.render(renderId, chart);

        if (!cancelled) {
          // MermaidのSVGはdangerouslySetInnerHTMLで差し込む必要があるため、さらにDOMPurifyでsanitizeする。
          const cleanSvg = DOMPurify.sanitize(result.svg, {
            USE_PROFILES: { svg: true, svgFilters: true },
          });
          setSvg(cleanSvg);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Mermaid render failed");
        }
      }
    }

    renderMermaid();

    return () => {
      cancelled = true;
    };
  }, [chart, renderId]);

  if (error) {
    return (
      <div className="render-error" role="alert">
        <h3>図の表示に失敗しました</h3>
        <p>{error}</p>
        <details open>
          <summary>Mermaid source</summary>
          <pre>{chart}</pre>
        </details>
      </div>
    );
  }

  if (!svg) {
    return <div className="artifact-loading">Mermaidを描画しています...</div>;
  }

  return (
    <div className="mermaid-artifact" aria-label="Mermaid artifact">
      <div dangerouslySetInnerHTML={{ __html: svg }} />
    </div>
  );
}
