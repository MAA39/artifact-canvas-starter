# 01_USAGE: 使い方

## ⓪ TL;DR

```bash
npm install
npm run dev
```

中央チャットのボタンを押すと、右側のArtifactPanelにMarkdown、Mermaid、CBTカードが表示されます。

## ① 起動

```bash
npm install
npm run dev
```

Vite が起動したら表示されたURLをブラウザで開きます。

よくある起動ログ:

```text
VITE v7.x.x  ready in 300 ms

➜  Local:   http://localhost:5173/
➜  Network: http://192.168.x.x:5173/
```

## ② 触る場所

### 右ペインを開く

中央チャット内のボタンを押します。

```text
Markdownで整理
Mermaidで図示
CBTカード
```

### 右ペインを閉じる

右上の `×` を押します。

### 右ペインを再度開く

右下の `Artifactを開く` を押します。

### 幅を変える

デスクトップでは右ペインの左端をドラッグします。

このスターターでは、幅を `320px〜720px` に制限しています。

理由:

- 320px未満: Markdownと図が読みづらい
- 720px超: チャット側が狭すぎる
- CBTアプリでは「会話」と「整理物」を同時に見るため、右ペインは画面の30〜45%程度が扱いやすい

## ③ 保存されるもの

現在はlocalStorageに保存します。

```text
artifact-canvas-starter.artifacts.v1
artifact-canvas-starter.panel-open.v1
artifact-canvas-starter.panel-width.v1
```

本番では次のように置き換えます。

```text
localStorage
  ↓
Durable Object SQLite / D1
```

## ④ NG vs 正解

### 🪤 NG: チャット本文に全部出す

```text
Assistant message:
  # 思考の整理
  Mermaid code...
  CBT card JSON...
```

影響:

- チャットが読みにくくなる
- MarkdownやMermaidの再表示がしづらい
- 保存単位が曖昧になる

### ✅ 正解: message / artifact / cbt_entry を分ける

```text
message
= 会話

artifact
= 右側に表示する成果物

cbt_entry
= 構造化されたCBT記録
```

## ⑤ 本番移植の最小API

```ts
import type { Artifact } from "./src/lib/artifactTypes";

function onArtifactCreated(artifact: Artifact) {
  setSelectedArtifactId(artifact.id);
  setArtifactOpen(true);
}
```

AI側からArtifactが来たら、これを呼ぶだけです。

## ⑥ よくある誤解

「MarkdownやMermaidなら、AIの返答から正規表現で抜けばいい」は危ないです。

```text
🪤 NG
```mermaid を正規表現で抜く

✅ 正解
createArtifact tool のような構造化イベントで受け取る
```

理由は、AIがコードブロックを閉じ忘れたり、説明文と混ぜたり、複数の図を出したりするからです。
