// ThumbMatrix — static mini matrix preview for playground cards
// Matches home-v2.html .thumb-matrix pattern exactly
// No CSS file: uses inline styles only (tiny component)

export type ThumbTone = 'i' | 'j' | 'neutral';

interface ThumbMatrixProps {
  /** 2×2 values to display. Default: [[1,2],[3,4]] */
  values?: [[number, number], [number, number]];
  tone?: ThumbTone;
}

const TONE_COLORS: Record<ThumbTone, string> = {
  i:       '#b06e4f',  // peach-dark, per home-v2.html
  j:       '#3a7ba6',  // sky-dark
  neutral: 'var(--text-secondary)',
};

export default function ThumbMatrix({
  values = [[1, 2], [3, 4]],
  tone = 'j',
}: ThumbMatrixProps) {
  const color = TONE_COLORS[tone];

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        fontFamily: 'var(--font-mono)',
        fontSize: 14,
        fontWeight: 600,
        color,
        fontVariantNumeric: 'tabular-nums',
      }}
      aria-hidden="true"
    >
      {/* Left bracket */}
      <span
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 38,
          fontWeight: 200,
          color: 'var(--text-secondary)',
          lineHeight: 0.7,
        }}
      >
        [
      </span>

      {/* 2×2 cells grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '3px 8px',
        }}
      >
        {values.flat().map((v, i) => (
          <span key={i} style={{ display: 'block', textAlign: 'center' }}>
            {v}
          </span>
        ))}
      </div>

      {/* Right bracket */}
      <span
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 38,
          fontWeight: 200,
          color: 'var(--text-secondary)',
          lineHeight: 0.7,
        }}
      >
        ]
      </span>
    </div>
  );
}
