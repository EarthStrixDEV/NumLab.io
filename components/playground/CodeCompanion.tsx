import type { CodeCompanion as CodeCompanionType } from '@numlab/playground';

type Props = {
  companion: CodeCompanionType;
};

export function CodeCompanion({ companion }: Props) {
  const lines = companion.source.split('\n').length;
  const chars = companion.source.length;

  return (
    <div className="code-companion">
      <div className="code-companion-header">
        <span className="code-lang">{companion.language}</span>
        <span className="code-meta">
          {lines} lines &middot; {chars} chars
        </span>
      </div>
      <pre className="code-block">
        <code>{companion.source}</code>
      </pre>
    </div>
  );
}
