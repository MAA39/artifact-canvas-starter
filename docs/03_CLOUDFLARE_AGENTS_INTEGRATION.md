# 03_CLOUDFLARE_AGENTS_INTEGRATION: Cloudflare Agents連携メモ

## ⓪ TL;DR

このスターターはフロントエンド単体です。

Cloudflare Agentsに繋ぐ時は、次の流れにします。

```text
AIChatAgent
  ↓ createArtifact tool
Artifactを保存
  ↓
UI event / message metadata
  ↓
React側でArtifactPanelを開く
```

## ① 目標アーキテクチャ

```text
React Chat UI
  ↓ useAgentChat
CbtSessionAgent extends AIChatAgent
  ↓
createArtifact tool
  ↓
DO SQLite / D1
  ↓
ArtifactPanel
```

## ② Artifactをtoolで作る理由

### 🪤 NG: AI返答から正規表現で抜く

```ts
const mermaid = assistantMessage.match(/```mermaid([\s\S]*?)```/)?.[1];
```

問題:

- コードブロック閉じ忘れで壊れる
- Markdown本文と図の境界が曖昧
- 複数Artifactを作ると破綻しやすい
- 保存や再表示のIDが作りづらい

### ✅ 正解: toolで構造化する

```ts
const artifact = {
  id: crypto.randomUUID(),
  sessionId,
  type: "mermaid",
  title: "不安ループの図",
  content: "flowchart TD\n  A --> B",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};
```

## ③ createArtifact tool の形

実際のCloudflare Agents/AI SDK側に入れる時の考え方です。

```ts
const createArtifactTool = {
  description: "右側のArtifactPanelに表示する成果物を作成する。Markdown、Mermaid、CBTカードに対応。",
  parameters: {
    type: "object",
    properties: {
      type: {
        type: "string",
        enum: ["markdown", "mermaid", "cbt-card"],
      },
      title: {
        type: "string",
        maxLength: 80,
      },
      content: {
        description: "markdown/mermaidの場合は文字列。cbt-cardの場合はJSON。",
      },
    },
    required: ["type", "title", "content"],
  },
  execute: async (input) => {
    // 1. validate
    // 2. save to DO SQLite or D1
    // 3. return artifact payload
    return { ok: true, artifact };
  },
};
```

## ④ LLMへのSystem Prompt例

```text
あなたはユーザーの気持ちを整理するセルフケア支援AIです。

通常の返答は短く、安心して読める自然文にしてください。
ユーザーの言語化を図・表・メモにした方が理解しやすい場合だけ、createArtifact toolを使ってください。

Artifact作成ルール:
- Mermaidは15KB未満
- Mermaidは flowchart TD を優先
- ノード数は原則12個以下
- Markdownは見出しを3階層以内
- CBTカードは診断や治療ではなく、思考整理として書く
- 危機表現がある場合、Artifact生成より安全導線を優先する
```

## ⑤ React側で受ける形

このスターターでは次の関数を呼ぶだけです。

```ts
function openArtifact(artifact: Artifact) {
  setSelectedArtifactId(artifact.id);
  setArtifactOpen(true);
}
```

Cloudflare側から受けたartifactをこの形に合わせれば、UIはそのまま使えます。

## ⑥ 保存先の判断

| 保存先 | 使う場面 | 判断 |
|---|---|---|
| React state | UI検証 | 最初だけ |
| localStorage | 個人デモ | 今回のスターター |
| DO SQLite | セッション内の成果物 | Cloudflare Agentsと相性よい |
| D1 | セッション横断・一覧・検索 | 本番寄り |
| R2 | 長文・画像・添付 | 後回し |

## ⑦ 最小D1 schema

```sql
CREATE TABLE artifacts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('markdown', 'mermaid', 'cbt-card')),
  title TEXT NOT NULL,
  content_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX artifacts_session_idx ON artifacts (user_id, session_id, updated_at);
```

`content_json` にしている理由:

- markdown/mermaidは `{ "text": "..." }` として入れられる
- cbt-cardは構造化JSONとして入れられる
- 将来typeが増えてもschema変更を減らせる

## ⑧ 推奨イベント形式

```ts
export type ArtifactCreatedEvent = {
  type: "artifact.created";
  artifact: Artifact;
};
```

チャットstreamにこのeventを混ぜるか、message metadataに入れるかは実装側の都合で選びます。

判断:

```text
リアルタイムに右ペインを開きたい
→ stream event

返答完了後に開けばよい
→ message metadata
```
