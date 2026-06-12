import type { Artifact, CbtCardContent, Session } from "./artifactTypes";
import { createArtifact } from "./artifactTypes";

export const sampleSessions: Session[] = [
  {
    id: "session-work-anxiety",
    title: "仕事が進まない不安",
    updatedAt: new Date().toISOString(),
  },
  {
    id: "session-sleep",
    title: "寝る前の反省会",
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    id: "session-self-talk",
    title: "自分への言い方を変える",
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
  },
];

export const markdownExample = `# 思考の整理

## 状況
仕事を進めたいが、不安で手が止まっている。

## 感情
- 不安: 80%
- 焦り: 70%
- 無力感: 60%

## 自動思考
- 「自分は何もできない」
- 「失敗したら終わり」
- 「何から始めても間に合わない」

## バランス思考
全部を一度に解決する必要はない。まず5分だけ、次の一手を決めればよい。

## 次の小さい行動
1. いま開くファイルを1つ決める
2. 5分だけ読む
3. 修正ではなくメモだけする

> これは治療や診断ではなく、思考整理のためのサンプルです。
`;

export const mermaidExample = `flowchart TD
  A[仕事が進まない] --> B[不安が強くなる]
  B --> C[手が止まる]
  C --> D[さらに遅れる]
  D --> B

  B --> E[5分だけ次の一手を決める]
  E --> F[行動の再開]

  classDef loop fill:#3b1d1d,stroke:#f87171,color:#fff;
  classDef action fill:#123524,stroke:#34d399,color:#fff;
  class A,B,C,D loop;
  class E,F action;`;

export const cbtCardExample: CbtCardContent = {
  situation: "作業に着手しようとしたが、完璧にできない気がして手が止まった。",
  emotions: [
    { label: "不安", intensity: 82 },
    { label: "焦り", intensity: 74 },
    { label: "無力感", intensity: 56 },
  ],
  automaticThoughts: [
    "また遅れるに違いない",
    "ちゃんとできないなら始めても意味がない",
    "失敗したら評価が下がる",
  ],
  evidenceFor: ["締切が近い", "前にも似た作業で詰まった"],
  evidenceAgainst: ["過去には小さく分けたら進められた", "完璧でなくてもレビューで直せる"],
  balancedThought: "今すぐ完璧に仕上げる必要はなく、まず5分だけ確認して次の一手を決めればよい。",
  nextAction: "タイマーを5分にセットして、最初に開くファイルを1つだけ決める。",
};

export function createInitialArtifacts(): Artifact[] {
  const sessionId = sampleSessions[0].id;
  return [
    createArtifact({
      sessionId,
      type: "markdown",
      title: "思考の整理メモ",
      content: markdownExample,
    }),
    createArtifact({
      sessionId,
      type: "mermaid",
      title: "不安ループの図",
      content: mermaidExample,
    }),
    createArtifact({
      sessionId,
      type: "cbt-card",
      title: "CBTカード",
      content: cbtCardExample,
    }),
  ];
}
