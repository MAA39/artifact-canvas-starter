import { useEffect, useMemo, useState } from "react";
import { ArtifactPanel } from "./components/ArtifactPanel";
import { ChatPane } from "./components/ChatPane";
import { SessionSidebar } from "./components/SessionSidebar";
import type { Artifact } from "./lib/artifactTypes";
import { sampleSessions, cbtCardExample } from "./lib/sampleData";
import { useArtifacts } from "./hooks/useArtifacts";
import { useLocalStorage } from "./hooks/useLocalStorage";

export default function App() {
  const [activeSessionId, setActiveSessionId] = useState(sampleSessions[0].id);
  const [artifactOpen, setArtifactOpen] = useLocalStorage("artifact-canvas-starter.panel-open.v1", true);
  const [artifactWidth, setArtifactWidth] = useLocalStorage("artifact-canvas-starter.panel-width.v1", 440);
  const [selectedArtifactId, setSelectedArtifactId] = useState<string | null>(null);

  const { sessionArtifacts, addArtifact, removeArtifact } = useArtifacts(activeSessionId);

  const selectedArtifact = useMemo(() => {
    if (sessionArtifacts.length === 0) return null;
    return sessionArtifacts.find((artifact) => artifact.id === selectedArtifactId) ?? sessionArtifacts[0];
  }, [sessionArtifacts, selectedArtifactId]);

  useEffect(() => {
    if (!selectedArtifactId && sessionArtifacts[0]) {
      setSelectedArtifactId(sessionArtifacts[0].id);
    }
  }, [selectedArtifactId, sessionArtifacts]);

  function handleSessionSelect(sessionId: string) {
    setActiveSessionId(sessionId);
    setSelectedArtifactId(null);
  }

  function openArtifact(artifact: Artifact) {
    setSelectedArtifactId(artifact.id);
    setArtifactOpen(true);
  }

  function createMarkdownArtifact(title: string, content: string) {
    return addArtifact({ sessionId: activeSessionId, type: "markdown", title, content });
  }

  function createMermaidArtifact(title: string, content: string) {
    return addArtifact({ sessionId: activeSessionId, type: "mermaid", title, content });
  }

  function createCbtCardArtifact() {
    return addArtifact({
      sessionId: activeSessionId,
      type: "cbt-card",
      title: "CBTカード",
      content: cbtCardExample,
    });
  }

  function handleDeleteArtifact(id: string) {
    removeArtifact(id);
    if (selectedArtifactId === id) {
      const next = sessionArtifacts.find((artifact) => artifact.id !== id);
      setSelectedArtifactId(next?.id ?? null);
    }
  }

  return (
    <div className={`app-shell ${artifactOpen ? "with-artifact" : "without-artifact"}`}>
      <SessionSidebar sessions={sampleSessions} activeSessionId={activeSessionId} onSelect={handleSessionSelect} />

      <ChatPane
        activeSessionId={activeSessionId}
        createMarkdownArtifact={createMarkdownArtifact}
        createMermaidArtifact={createMermaidArtifact}
        createCbtCardArtifact={createCbtCardArtifact}
        onArtifactCreated={openArtifact}
      />

      {!artifactOpen && (
        <button className="reopen-artifact-button" type="button" onClick={() => setArtifactOpen(true)}>
          Artifactを開く
        </button>
      )}

      <ArtifactPanel
        open={artifactOpen}
        artifact={selectedArtifact}
        artifacts={sessionArtifacts}
        width={artifactWidth}
        onWidthChange={setArtifactWidth}
        onClose={() => setArtifactOpen(false)}
        onSelect={setSelectedArtifactId}
        onDelete={handleDeleteArtifact}
      />
    </div>
  );
}
