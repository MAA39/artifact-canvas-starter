# 08_NEXT_STEPS: 次にやること

## ⓪ TL;DR

この順番が一番小さいです。

```text
1. このスターターを動かす
2. ArtifactPanelだけ抜き出す
3. Cloudflare Agents Starterに移植
4. createArtifact toolを作る
5. D1保存に変える
```

## Step 1: 単体で触る

```bash
npm install
npm run dev
```

確認すること:

```text
- 右ペインが開く
- Markdownが表示される
- Mermaidが表示される
- CBTカードが表示される
- 幅変更できる
```

## Step 2: Artifact型を決める

最初はこのままでよいです。

```ts
type ArtifactType = "markdown" | "mermaid" | "cbt-card";
```

増やさない方がいいです。

## Step 3: Cloudflare Agents Starterに移植

移植するファイル:

```text
src/components/ArtifactPanel.tsx
src/components/MarkdownArtifact.tsx
src/components/MermaidArtifact.tsx
src/components/CbtCardArtifact.tsx
src/lib/artifactTypes.ts
src/styles/global.css のArtifact関連CSS
```

## Step 4: createArtifact tool

AI側にtoolを作ります。

```text
ユーザーの考えを図示した方がよい
  ↓
createArtifact({ type: "mermaid", ... })
  ↓
UI eventで右ペインを開く
```

## Step 5: 保存

最初はDO SQLiteでよいです。
セッション一覧や検索をする段階でD1へ寄せます。

判断:

```text
セッション内だけでよい
→ DO SQLite

セッション一覧・検索・エクスポートが必要
→ D1
```


## Mermaidを自己ホストに変更する場合

このスターターは、初期状態ではMermaidをCDNから遅延読み込みします。理由は、Mermaidをbundleに含めると依存モジュールが大きくなり、Vite buildが遅くなりやすいためです。

本番でCSPを厳しくする、外部CDNを使いたくない、オフラインでも動かしたい場合は自己ホストに変更します。

```bash
npm install mermaid
```

`src/components/MermaidArtifact.tsx` を次の方針で変更します。

```ts
import mermaid from "mermaid";

mermaid.initialize({
  startOnLoad: false,
  securityLevel: "strict",
  theme: "dark",
});
```

判断基準:

```text
個人検証・MVP
→ CDN遅延読み込み

本番・CSP厳格化・社内利用
→ npm packageをbundleまたは自前配信
```
