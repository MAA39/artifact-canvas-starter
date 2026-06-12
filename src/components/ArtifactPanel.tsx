import type { Artifact } from "../lib/artifactTypes";
import { getArtifactFileName, getArtifactSource } from "../lib/artifactTypes";
import { CbtCardArtifact } from "./CbtCardArtifact";
import { MarkdownArtifact } from "./MarkdownArtifact";
import { MermaidArtifact } from "./MermaidArtifact";

type Props = {
  open: boolean;
  artifact: Artifact | null;
  artifacts: Artifact[];
  width: number;
  onWidthChange: (width: number) => void;
  onClose: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
};

function artifactTypeLabel(type: Artifact["type"]) {
  switch (type) {
    case "markdown":
      return "Markdown";
    case "mermaid":
      return "Mermaid";
    case "cbt-card":
      return "CBT Card";
  }
}

function copyText(text: string) {
  return navigator.clipboard.writeText(text);
}

function downloadArtifact(artifact: Artifact) {
  const source = getArtifactSource(artifact);
  const blob = new Blob([source], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = getArtifactFileName(artifact);
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function ArtifactPanel({
  open,
  artifact,
  artifacts,
  width,
  onWidthChange,
  onClose,
  onSelect,
  onDelete,
}: Props) {
  function startResize(event: React.PointerEvent<HTMLDivElement>) {
    event.preventDefault();
    const pointerId = event.pointerId;
    event.currentTarget.setPointerCapture(pointerId);

    function onMove(moveEvent: PointerEvent) {
      // 右ペインなので「画面右端 - ポインタ位置」が幅になる。
      // 320px未満はMarkdownが読みづらく、720px超はチャットが狭くなるので最初はこの範囲に制限する。
      const nextWidth = Math.max(320, Math.min(720, window.innerWidth - moveEvent.clientX));
      onWidthChange(nextWidth);
    }

    function onUp() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  if (!open) return null;

  return (
    <aside className="artifact-panel" style={{ width }} aria-label="Artifact panel">
      <div className="resize-handle" onPointerDown={startResize} aria-label="Artifact panel resize handle" />

      <header className="artifact-header">
        <div>
          <p className="eyebrow">Artifact</p>
          <h2>{artifact?.title ?? "まだArtifactがありません"}</h2>
        </div>
        <button className="icon-button" type="button" onClick={onClose} aria-label="Artifact panelを閉じる">
          ×
        </button>
      </header>

      {artifacts.length > 0 && (
        <nav className="artifact-tabs" aria-label="Artifact list">
          {artifacts.map((item) => (
            <button
              key={item.id}
              type="button"
              className={item.id === artifact?.id ? "active" : ""}
              onClick={() => onSelect(item.id)}
            >
              <span>{artifactTypeLabel(item.type)}</span>
              {item.title}
            </button>
          ))}
        </nav>
      )}

      {!artifact ? (
        <div className="artifact-empty">
          <p>チャットから「Markdownで整理」「Mermaidで図示」「CBTカード」を押すとここに表示されます。</p>
        </div>
      ) : (
        <>
          <div className="artifact-toolbar">
            <span className={`artifact-badge ${artifact.type}`}>{artifactTypeLabel(artifact.type)}</span>
            <span className="artifact-date">{new Date(artifact.updatedAt).toLocaleString("ja-JP")}</span>
            <button type="button" onClick={() => copyText(getArtifactSource(artifact))}>
              コピー
            </button>
            <button type="button" onClick={() => downloadArtifact(artifact)}>
              保存
            </button>
            <button type="button" className="danger" onClick={() => onDelete(artifact.id)}>
              削除
            </button>
          </div>

          <div className="artifact-content">
            {artifact.type === "markdown" && <MarkdownArtifact content={artifact.content} />}
            {artifact.type === "mermaid" && <MermaidArtifact id={artifact.id} chart={artifact.content} />}
            {artifact.type === "cbt-card" && <CbtCardArtifact content={artifact.content} />}
          </div>
        </>
      )}
    </aside>
  );
}
