import { useRef, useState, type ChangeEvent } from "react";
import type { Artifact } from "../lib/artifactTypes";
import { cbtCardExample, markdownExample, mermaidExample } from "../lib/sampleData";

type Props = {
  activeSessionId: string;
  onArtifactCreated: (artifact: Artifact) => void;
  createMarkdownArtifact: (title: string, content: string) => Artifact;
  createMermaidArtifact: (title: string, content: string) => Artifact;
  createCbtCardArtifact: () => Artifact;
};

export function ChatPane({
  activeSessionId,
  onArtifactCreated,
  createMarkdownArtifact,
  createMermaidArtifact,
  createCbtCardArtifact,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  function createMarkdown() {
    const artifact = createMarkdownArtifact("思考の整理メモ", markdownExample);
    onArtifactCreated(artifact);
  }

  function createMermaid() {
    const artifact = createMermaidArtifact("不安ループの図", mermaidExample);
    onArtifactCreated(artifact);
  }

  function createCbtCard() {
    const artifact = createCbtCardArtifact();
    onArtifactCreated(artifact);
  }

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setSelectedFiles(Array.from(event.target.files ?? []));
  }

  return (
    <main className="chat-pane" aria-label="Chat pane">
      <header className="chat-header">
        <div>
          <p className="eyebrow">Session</p>
          <h1>言語化したものを右側に図示する</h1>
        </div>
        <span className="session-id">{activeSessionId}</span>
      </header>

      <div className="message-list">
        <div className="message assistant">
          <span className="message-role">Assistant</span>
          <p>
            ここはチャット本文です。右側のArtifactPanelは、Markdown・Mermaid・CBTカードのような「成果物」を表示する場所として分けています。
          </p>
        </div>

        <div className="message user">
          <span className="message-role">User</span>
          <p>仕事が進まない。不安で手が止まる。何からやればいいかわからない。</p>
        </div>

        <div className="message assistant">
          <span className="message-role">Assistant</span>
          <p>
            まずは不安のループを外に出して見える形にします。下のボタンは、将来的にはAIの <code>createArtifact</code> tool が呼ばれる想定のデモです。
          </p>
          <div className="action-row">
            <button type="button" onClick={createMarkdown}>Markdownで整理</button>
            <button type="button" onClick={createMermaid}>Mermaidで図示</button>
            <button type="button" onClick={createCbtCard}>CBTカード</button>
          </div>
        </div>
      </div>

      <form className="prompt-composer" aria-label="Message composer" onSubmit={(event) => event.preventDefault()}>
        {selectedFiles.length > 0 && (
          <div className="file-chip" aria-live="polite">
            <span>{selectedFiles.length}件の選択</span>
            <small>{selectedFiles[0]?.name}</small>
          </div>
        )}

        <textarea
          className="composer-input"
          aria-label="Message input"
          placeholder="ここに相談を書きます。今はデモなので送信はまだ実装していません。"
          rows={3}
        />

        <div className="composer-footer">
          <div className="composer-tools">
            <button className="file-add-button" type="button" aria-label="ファイルを追加" onClick={openFilePicker}>
              +
            </button>
            <input
              ref={fileInputRef}
              className="file-input"
              type="file"
              aria-label="添付ファイル入力"
              multiple
              onChange={handleFileChange}
            />
          </div>

          <button className="send-button" type="submit" aria-label="送信">
            ↑
          </button>
        </div>
      </form>
    </main>
  );
}
