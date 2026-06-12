/* @vitest-environment jsdom */

import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChatPane } from "./ChatPane";
import { createArtifact } from "../lib/artifactTypes";
import { cbtCardExample } from "../lib/sampleData";

function renderChatPane() {
  return render(
    <ChatPane
      activeSessionId="session-test"
      createMarkdownArtifact={() =>
        createArtifact({ sessionId: "session-test", type: "markdown", title: "Test artifact", content: "# Test" })
      }
      createMermaidArtifact={() =>
        createArtifact({ sessionId: "session-test", type: "mermaid", title: "Test artifact", content: "flowchart TD\nA-->B" })
      }
      createCbtCardArtifact={() =>
        createArtifact({ sessionId: "session-test", type: "cbt-card", title: "Test artifact", content: cbtCardExample })
      }
      onArtifactCreated={vi.fn()}
    />,
  );
}

describe("ChatPane", () => {
  it("renders a Codex-style composer without the implementation note", async () => {
    const user = userEvent.setup();

    renderChatPane();

    expect(screen.queryByText("このデモが本番で置き換わる場所")).not.toBeInTheDocument();

    const composer = screen.getByRole("form", { name: "Message composer" });
    expect(within(composer).getByRole("textbox", { name: "Message input" })).toBeInTheDocument();
    expect(within(composer).getByRole("button", { name: "ファイルを追加" })).toBeInTheDocument();
    expect(within(composer).getByRole("button", { name: "送信" })).toBeInTheDocument();

    const fileInput = within(composer).getByLabelText("添付ファイル入力");
    expect(fileInput).toHaveAttribute("type", "file");

    await user.upload(fileInput, new File(["hello"], "memo.md", { type: "text/markdown" }));

    expect(within(composer).getByText("1件の選択")).toBeInTheDocument();
  });
});
