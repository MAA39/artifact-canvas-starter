# Artifact Canvas Starter

ChatGPT の Artifact / Canvas っぽい右ペインを、React 単体で試すためのスターターです。

このコードは、CBTアプリ本体から独立して価値を検証できるように作っています。まずは **チャット本文** と **右側の成果物表示** を分ける体験だけを確認できます。

```text
SessionSidebar | ChatPane | ArtifactPanel
               |          | ├─ Markdown
               |          | ├─ Mermaid
               |          | └─ CBT Card
```

## TL;DR

```bash
npm install
npm run dev
```

ブラウザで表示されたら、中央チャット内の次のボタンを押してください。

- `Markdownで整理`
- `Mermaidで図示`
- `CBTカード`

右側に ArtifactPanel が開きます。パネルは閉じられます。デスクトップでは左端をドラッグして幅変更できます。

## 何が入っているか

- React + Vite + TypeScript
- Markdown表示: `react-markdown` + `remark-gfm` + `rehype-sanitize`
- Mermaid表示: CDN遅延読み込みの `mermaid` + `DOMPurify`
- CBTカード表示
- 右ペインの開閉
- 右ペインの幅変更
- localStorage保存
- コピー・保存・削除
- Cloudflare Agents / AIChatAgent へ繋ぐための設計メモ

## 目的

CBTアプリで本当に欲しいのは、AIが長文で話すことだけではなく、次の変換です。

```text
ぐちゃぐちゃした気持ち
  ↓
言語化
  ↓
構造化
  ↓
図示
  ↓
小さい行動
```

このスターターは、そのうち **構造化と図示を右側に出すUI** だけを切り出しています。

## ディレクトリ

```text
src/
  App.tsx
  components/
    ArtifactPanel.tsx
    ChatPane.tsx
    SessionSidebar.tsx
    MarkdownArtifact.tsx
    MermaidArtifact.tsx
    CbtCardArtifact.tsx
  hooks/
    useArtifacts.ts
    useLocalStorage.ts
  lib/
    artifactTypes.ts
    sampleData.ts
  styles/
    global.css

docs/
  01_USAGE.md
  02_COMPONENT_GUIDE.md
  03_CLOUDFLARE_AGENTS_INTEGRATION.md
  04_SECURITY.md
  05_TROUBLESHOOTING.md
  06_PRODUCT_NOTES_FOR_CBT.md
```

## 本番に近づける時の順番

1. まずこのスターターを単体で動かす
2. `ArtifactPanel` を既存アプリに移植する
3. ArtifactをReact stateではなく、AIChatAgent / Durable Object / D1から受け取る
4. `createArtifact` toolを作る
5. Markdown / Mermaid / CBT Card を保存する
6. セッション切替時に最新Artifactを復元する

## 注意

これは医療行為・診断・治療を行うコードではありません。CBT風のセルフケア・思考整理UIを作るためのフロントエンドスターターです。
