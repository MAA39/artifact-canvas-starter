# 02_COMPONENT_GUIDE: コンポーネント解説

## ⓪ TL;DR

このスターターの中心は3つです。

```text
ArtifactPanel
MarkdownArtifact
MermaidArtifact
```

CBTアプリに統合する時は、まず `ArtifactPanel.tsx` と `artifactTypes.ts` を見るのが一番早いです。

## ① 用語

### ArtifactPanel

右側の赤枠に相当する領域です。

日常の例え:

```text
チャット = 相談相手との会話
ArtifactPanel = 相談中に広げるノート・ホワイトボード
```

### Artifact

右ペインに表示する成果物です。

```ts
export type ArtifactType = "markdown" | "mermaid" | "cbt-card";
```

比較表:

| 種類 | 役割 | 例 |
|---|---|---|
| markdown | 整理メモ | 状況・感情・次の行動 |
| mermaid | 図示 | 不安ループ、意思決定フロー |
| cbt-card | 構造化記録 | 状況・自動思考・反証 |

## ② Artifact型

`src/lib/artifactTypes.ts` にあります。

```ts
export type Artifact = MarkdownArtifact | MermaidArtifact | CbtCardArtifact;
```

なぜunion型にしているか:

- `artifact.type === "mermaid"` で安全に分岐できる
- CBTカードだけ `content` をJSONオブジェクトにできる
- 将来 `timeline` や `table` を追加しやすい

## ③ ArtifactPanel

責務:

```text
- 開閉
- 幅変更
- artifact切替
- コピー
- 保存
- 削除
- renderer選択
```

やっていないこと:

```text
- LLM呼び出し
- DB保存
- 認証
```

この分離が大事です。

## ④ MarkdownArtifact

使っているライブラリ:

```text
react-markdown
remark-gfm
rehype-sanitize
```

なぜ `rehype-sanitize` を入れるか:

AI生成Markdownはユーザー入力と同じ扱いにすべきだからです。

```tsx
<ReactMarkdown
  remarkPlugins={[remarkGfm]}
  rehypePlugins={[rehypeSanitize]}
>
  {content}
</ReactMarkdown>
```

### 🪤 NG

```tsx
<div dangerouslySetInnerHTML={{ __html: aiGeneratedHtml }} />
```

### ✅ 正解

```tsx
<ReactMarkdown rehypePlugins={[rehypeSanitize]}>
  {aiGeneratedMarkdown}
</ReactMarkdown>
```

## ⑤ MermaidArtifact

MermaidはSVG文字列を生成します。

そのため、最終的には `dangerouslySetInnerHTML` が必要になります。

だからこのスターターでは二重に守っています。

```text
1. mermaid.initialize({ securityLevel: "strict" })
2. DOMPurify.sanitize(svg)
```

### 15KB制限

`MermaidArtifact.tsx` では、Mermaid sourceが15KBを超えたら描画を止めています。

理由:

- LLMが長すぎる図を生成するとブラウザが重くなる
- CBT用途では15KBを超える図はほぼ読めない
- エラーとして止めた方が、AIに「短く再生成して」と戻しやすい

## ⑥ CBTカード

`CbtCardArtifact.tsx` は、CBTの構造化結果を見やすく表示します。

```ts
export type CbtCardContent = {
  situation: string;
  emotions: { label: string; intensity: number }[];
  automaticThoughts: string[];
  evidenceFor: string[];
  evidenceAgainst: string[];
  balancedThought: string;
  nextAction: string;
};
```

感情の強さは `0〜100` に固定しています。

理由:

- 人間が直感的にわかる
- バー表示しやすい
- CBTワークシートで扱いやすい

## ⑦ 追加するなら

次に足すArtifact type候補:

```text
timeline
checklist
table
mindmap
emotion-chart
weekly-review
```

最初から増やしすぎないのが正解です。
