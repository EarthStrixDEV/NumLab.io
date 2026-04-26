// ThumbBars — static mini bar chart (4–7 bars) for playground card thumbnails
// Matches home-v2.html .thumb-bars pattern

interface ThumbBarsProps {
  /** Bar heights, normalized 0–1. Default: a sample unsorted array. */
  bars?: number[];
  /** Which indices are in sorted (sage) state. Others use peach. */
  sorted?: boolean[];
}

const DEFAULT_BARS = [0.55, 0.8, 0.3, 0.95, 0.45, 0.65];

export default function ThumbBars({
  bars = DEFAULT_BARS,
  sorted,
}: ThumbBarsProps) {
  const MAX_H = 64; // px

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: 3,
        height: MAX_H,
      }}
      aria-hidden="true"
    >
      {bars.map((ratio, i) => {
        const isSorted = sorted?.[i] ?? false;
        return (
          <div
            key={i}
            style={{
              width: 8,
              height: Math.max(4, Math.round(ratio * MAX_H)),
              background: isSorted ? 'var(--sage)' : 'var(--peach)',
              borderRadius: '2px 2px 0 0',
            }}
          />
        );
      })}
    </div>
  );
}
