import type { Session } from "../lib/artifactTypes";

export function SessionSidebar({
  sessions,
  activeSessionId,
  onSelect,
}: {
  sessions: Session[];
  activeSessionId: string;
  onSelect: (sessionId: string) => void;
}) {
  return (
    <aside className="session-sidebar" aria-label="Session sidebar">
      <div className="sidebar-title">
        <span className="logo-dot" />
        <div>
          <strong>CBT Chat</strong>
          <small>Artifact Canvas demo</small>
        </div>
      </div>

      <button className="new-session-button" type="button">
        ＋ 新しいセッション
      </button>

      <nav className="session-list" aria-label="Sessions">
        {sessions.map((session) => (
          <button
            key={session.id}
            type="button"
            className={session.id === activeSessionId ? "active" : ""}
            onClick={() => onSelect(session.id)}
          >
            <span>{session.title}</span>
            <small>{new Date(session.updatedAt).toLocaleDateString("ja-JP")}</small>
          </button>
        ))}
      </nav>
    </aside>
  );
}
