# 04_SECURITY: 安全性メモ

## ⓪ TL;DR

AI生成のMarkdownとMermaidは、ユーザー入力と同じ扱いにします。

```text
Markdown: react-markdown + rehype-sanitize
Mermaid: securityLevel strict + DOMPurify
HTML直挿し: 原則禁止
```

## ① Markdownの罠

### 原因

Markdownは見た目はただのテキストですが、HTMLを含められる設定にするとXSSの入口になります。

### 🪤 NG

```tsx
<div dangerouslySetInnerHTML={{ __html: markdownAsHtml }} />
```

### ✅ 正解

```tsx
<ReactMarkdown rehypePlugins={[rehypeSanitize]}>
  {content}
</ReactMarkdown>
```

## ② Mermaidの罠

MermaidはSVGを生成します。このスターターではViteのビルドを軽くするため、Mermaid本体をCDNから遅延読み込みしています。完全オフライン/自己ホストにする場合は、`mermaid` をdependenciesに戻して通常importへ変更してください。

SVGはHTMLと同じく、扱いを間違えると危険です。

このスターターでは次の設定にしています。

```ts
mermaid.initialize({
  startOnLoad: false,
  securityLevel: "strict",
  theme: "dark",
});
```

さらに、render後のSVGをsanitizeしています。

```ts
const cleanSvg = DOMPurify.sanitize(result.svg, {
  USE_PROFILES: { svg: true, svgFilters: true },
});
```

## ③ Mermaidサイズ制限

このスターターではMermaid sourceを15KB未満に制限しています。

理由:

```text
3KB未満: 普通の図
3KB〜10KB: やや複雑だが許容
10KB〜15KB: 重くなり始める可能性
15KB超: LLM暴走・人間が読めない図になりやすい
```

本番では、AIにこの制約をpromptで伝えてください。

```text
Mermaidは15KB未満、ノード数12個以下を原則にする。
```

## ④ 外部リンク

Markdown内のURLは `http:`, `https:`, `mailto:` のみ許可しています。

```ts
const allowedUrlProtocols = ["http:", "https:", "mailto:"];
```

`javascript:` はブロックします。

## ⑤ CBTアプリ特有の注意

このUIは医療行為ではありません。

避ける表現:

```text
診断します
治します
症状を改善できます
医師の代わりになります
```

寄せる表現:

```text
気持ちの整理
認知のクセに気づく
セルフケア
相談準備
振り返り
```

## ⑥ 保存前sanitize

AIChatAgentに統合する場合、保存前にArtifactを検査します。

```ts
function validateArtifact(input: unknown) {
  // title: 80文字以内
  // markdown: 50KB以内
  // mermaid: 15KB以内
  // cbt-card: 各フィールド1000文字以内
}
```

目安:

| 項目 | 上限 |
|---|---:|
| title | 80文字 |
| markdown | 50KB |
| mermaid | 15KB |
| cbt-card field | 1000文字 |
| artifacts per session | 100件 |

## ⑦ データ削除

CBTアプリでは、削除導線が重要です。

最低限ほしい削除:

```text
- artifact単体削除
- セッション削除
- ユーザー全データ削除
```
