# 05_TROUBLESHOOTING: よくあるエラーと対処

## ⓪ TL;DR

まず見る順番です。

```text
npm install失敗
→ Node.js version確認

Mermaidが表示されない
→ ネットワーク・構文エラー・15KB制限・securityLevel確認

Markdownが崩れる
→ HTMLを期待していないか確認

右ペインが狭い/広い
→ localStorageのpanel-widthを消す
```

## ① Mermaid Parse error

### 実際に出る例

```text
Parse error on line 2:
... A[仕事が進まない --> B[不安]
-----------------------^
Expecting 'SQE', 'DOUBLECIRCLEEND', 'PE', ...
```

### 原因

Mermaidの括弧や引用符が閉じていません。

### 対処

AIに短く再生成させます。

```text
Mermaidの構文エラーが出ました。flowchart TDで、ノード数8個以下、角括弧を必ず閉じて再生成してください。
```

### コード側

このスターターでは `try/catch` で元ソースを表示しています。

```tsx
try {
  const result = await mermaid.render(renderId, chart);
} catch (e) {
  setError(e instanceof Error ? e.message : "Mermaid render failed");
}
```


## ①-2 Mermaid CDNが読めない

### 実際に出る例

```text
Failed to fetch dynamically imported module: https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs
```

### 原因

ブラウザがCDNへ接続できていません。社内ネットワーク、広告ブロッカー、CSP、オフライン環境で起きます。

### 対処

本番では自己ホストに寄せるのが安全です。

```bash
npm install mermaid
```

そのうえで `src/components/MermaidArtifact.tsx` の `loadMermaid()` を通常importに変更します。

```ts
import mermaid from "mermaid";
```

ただし、Mermaidをbundleに含めるとビルドが重くなります。小さく試す段階ではCDN、本番でCSPを固める段階では自己ホスト、という順番がおすすめです。

## ② Mermaid source is too large

### 実際に出る例

```text
Mermaid source is too large. Keep diagrams under 15KB for smooth rendering.
```

### 原因

AIが図を大きくしすぎています。

### 対処

```text
図を15KB未満、ノード数12個以下、エッジ数15本以下にしてください。
```

### コード

```ts
if (chart.length > 15_000) {
  throw new Error("Mermaid source is too large. Keep diagrams under 15KB for smooth rendering.");
}
```

## ③ npm install で peer dependency warning

### 例

```text
npm WARN ERESOLVE overriding peer dependency
```

### 原因

ReactやVite周辺のpeer dependencyが完全一致していない場合があります。

### 対処

まずはwarningなら無視して `npm run dev` を試します。

完全に壊れる場合は次を試します。

```bash
rm -rf node_modules package-lock.json
npm install
```

## ④ `Cannot find module` 系

### 例

```text
Cannot find module 'react-markdown' or its corresponding type declarations.
```

### 原因

`npm install` が終わっていません。

### 対処

```bash
npm install
npm run dev
```

## ⑤ 右ペインの幅がおかしい

### 原因

localStorageに古い幅が残っています。

### 対処

ブラウザDevToolsで以下を消します。

```text
artifact-canvas-starter.panel-width.v1
```

またはコンソールで実行します。

```js
localStorage.removeItem("artifact-canvas-starter.panel-width.v1");
location.reload();
```

## ⑥ MarkdownのHTMLが表示されない

### 原因

このスターターは意図的にHTMLを許可していません。

### 🪤 NG

```md
<div style="color:red">赤文字</div>
```

### ✅ 正解

Markdownの範囲で表現します。

```md
**重要:** 赤くしたい内容
```

理由:

AI生成HTMLを許すとXSSリスクが跳ね上がるためです。

## ⑦ 罠チートシート

| 罠名 | 影響度 | 発見タイミング | 対処要約 |
|---|---:|---|---|
| Markdown HTML直挿し | 高 | セキュリティレビュー | react-markdown + sanitize |
| Mermaid構文エラー | 中 | 図表示時 | try/catchして元ソース表示 |
| Mermaid巨大化 | 中 | LLM導入後 | 15KB/12ノード制限 |
| Artifactをmessageに混ぜる | 高 | DB設計時 | messages/artifacts/cbt_entries分離 |
| localStorage前提 | 中 | 本番化時 | DO SQLite/D1へ移行 |
| 右ペイン幅暴走 | 低 | UI確認時 | 320〜720pxにclamp |
