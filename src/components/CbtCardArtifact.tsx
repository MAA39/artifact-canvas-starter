import type { CbtCardContent } from "../lib/artifactTypes";

function clampPercent(value: number) {
  return Math.max(0, Math.min(100, value));
}

export function CbtCardArtifact({ content }: { content: CbtCardContent }) {
  return (
    <article className="cbt-card-artifact" aria-label="CBT card artifact">
      <section>
        <h3>状況</h3>
        <p>{content.situation}</p>
      </section>

      <section>
        <h3>感情</h3>
        <div className="emotion-list">
          {content.emotions.map((emotion) => {
            const intensity = clampPercent(emotion.intensity);
            return (
              <div className="emotion-row" key={emotion.label}>
                <div className="emotion-label">
                  <span>{emotion.label}</span>
                  <strong>{intensity}%</strong>
                </div>
                <div className="emotion-meter" aria-label={`${emotion.label} ${intensity}%`}>
                  <span style={{ width: `${intensity}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h3>自動思考</h3>
        <ul>{content.automaticThoughts.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>

      <section className="two-column-note">
        <div>
          <h3>根拠</h3>
          <ul>{content.evidenceFor.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
        <div>
          <h3>反証</h3>
          <ul>{content.evidenceAgainst.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>

      <section>
        <h3>バランス思考</h3>
        <p>{content.balancedThought}</p>
      </section>

      <section>
        <h3>次の小さい行動</h3>
        <p>{content.nextAction}</p>
      </section>
    </article>
  );
}
