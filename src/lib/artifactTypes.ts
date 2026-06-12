export type ArtifactType = "markdown" | "mermaid" | "cbt-card";

export type ArtifactStatus = "draft" | "final";

export type CbtEmotion = {
  label: string;
  intensity: number; // 0-100。UIではバー表示するため、百分率に固定する。
};

export type CbtCardContent = {
  situation: string;
  emotions: CbtEmotion[];
  automaticThoughts: string[];
  evidenceFor: string[];
  evidenceAgainst: string[];
  balancedThought: string;
  nextAction: string;
};

export type MarkdownArtifact = {
  id: string;
  sessionId: string;
  type: "markdown";
  title: string;
  content: string;
  status: ArtifactStatus;
  createdAt: string;
  updatedAt: string;
};

export type MermaidArtifact = {
  id: string;
  sessionId: string;
  type: "mermaid";
  title: string;
  content: string;
  status: ArtifactStatus;
  createdAt: string;
  updatedAt: string;
};

export type CbtCardArtifact = {
  id: string;
  sessionId: string;
  type: "cbt-card";
  title: string;
  content: CbtCardContent;
  status: ArtifactStatus;
  createdAt: string;
  updatedAt: string;
};

export type Artifact = MarkdownArtifact | MermaidArtifact | CbtCardArtifact;

export type CreateArtifactInput =
  | {
      sessionId: string;
      type: "markdown" | "mermaid";
      title: string;
      content: string;
      status?: ArtifactStatus;
    }
  | {
      sessionId: string;
      type: "cbt-card";
      title: string;
      content: CbtCardContent;
      status?: ArtifactStatus;
    };

export type Session = {
  id: string;
  title: string;
  updatedAt: string;
};

export function createArtifact(input: CreateArtifactInput): Artifact {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();

  return {
    id,
    sessionId: input.sessionId,
    type: input.type,
    title: input.title,
    content: input.content,
    status: input.status ?? "draft",
    createdAt: now,
    updatedAt: now,
  } as Artifact;
}

export function getArtifactSource(artifact: Artifact): string {
  if (artifact.type === "cbt-card") {
    return JSON.stringify(artifact.content, null, 2);
  }
  return artifact.content;
}

export function getArtifactFileName(artifact: Artifact): string {
  const safeTitle = artifact.title
    .toLowerCase()
    .replace(/[^a-z0-9\u3040-\u30ff\u3400-\u9fff]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  const ext = artifact.type === "mermaid" ? "mmd" : artifact.type === "markdown" ? "md" : "json";
  return `${safeTitle || "artifact"}.${ext}`;
}
