# Chat Composer Scroll Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the chat area scroll independently and replace the old prompt/development-note area with a Codex-style composer that has a simple file add control and send button.

**Architecture:** Keep `ChatPane` as the owner of chat controls. Remove the visible implementation note from the production surface. Add local file-selection state in `ChatPane`, and use CSS to make `chat-header` and the composer fixed within the pane while only `message-list` scrolls.

**Tech Stack:** React 19, TypeScript, Vite, CSS, Vitest, Testing Library, jsdom.

---

### Task 1: Add UI Behavior Tests

**Files:**
- Modify: `package.json`
- Create: `src/components/ChatPane.test.tsx`

- [ ] **Step 1: Add test dependencies and script**

Add `test: "vitest run"` and dev dependencies for Vitest, jsdom, and Testing Library.

- [ ] **Step 2: Write failing tests**

Test that `ChatPane`:
- does not render `implementation-note`
- renders a Codex-style composer landmark
- renders a simple file add button and hidden file input
- shows selected file count after choosing files
- keeps the send button

- [ ] **Step 3: Run test to verify failure**

Run: `npm test -- ChatPane`

Expected before implementation: tests fail because the composer structure and file selection behavior do not exist.

### Task 2: Update ChatPane Structure

**Files:**
- Modify: `src/components/ChatPane.tsx`

- [ ] **Step 1: Add local file state**

Use `useRef` for the file input and `useState<File[]>` for selected files.

- [ ] **Step 2: Replace `prompt-box`**

Replace the old form with `prompt-composer`, keeping the textarea and send button but moving controls into a Codex-style footer.

- [ ] **Step 3: Remove visible implementation note**

Remove the `details.implementation-note` block from the rendered UI.

- [ ] **Step 4: Run tests**

Run: `npm test -- ChatPane`

Expected: component behavior tests pass.

### Task 3: Update Layout CSS

**Files:**
- Modify: `src/styles/global.css`

- [ ] **Step 1: Lock the chat pane height**

Add `height: 100dvh`, `min-height: 0`, and `overflow: hidden` to `.chat-pane`.

- [ ] **Step 2: Keep message list as the only scroll region**

Retain `flex: 1`, `min-height: 0`, and `overflow-y: auto` on `.message-list`.

- [ ] **Step 3: Style the Codex-like composer**

Style `.prompt-composer`, `.composer-input`, `.composer-footer`, `.file-add-button`, `.file-chip`, and `.send-button`.

- [ ] **Step 4: Add mobile constraints**

In the existing mobile media query, adjust spacing so the composer remains usable and does not overlap the floating Artifact button.

### Task 4: Verify in Browser

**Files:**
- No code changes.

- [ ] **Step 1: Run build**

Run: `npm run build`

Expected: TypeScript and Vite build complete with exit 0.

- [ ] **Step 2: Verify app in browser**

Open `http://localhost:5173/` and verify:
- conversation messages scroll independently
- composer remains at the bottom
- file add button opens/selects files
- selected file count appears
- send button remains visible
- no visible implementation note remains
- browser console has no errors or warnings
