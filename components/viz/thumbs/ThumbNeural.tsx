// ThumbNeural — static mini neural network for playground card thumbnails
// Matches home-v2.html .thumb-neural pattern

interface ThumbNeuralProps {
  /** Neurons per layer. Default: [2, 3, 1] */
  layers?: number[];
  /** 'classify' tints output neuron with sage fill */
  variant?: 'default' | 'classify';
}

const DEFAULT_LAYERS = [2, 3, 1];

function layerColor(li: number, total: number): { border: string; fill?: string } {
  if (li === 0)         return { border: 'var(--sky)' };
  if (li === total - 1) return { border: 'var(--sage)' };
  return { border: 'var(--lilac)' };
}

export default function ThumbNeural({
  layers = DEFAULT_LAYERS,
  variant = 'default',
}: ThumbNeuralProps) {
  const total = layers.length;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 20,
      }}
      aria-hidden="true"
    >
      {layers.map((count, li) => {
        const { border } = layerColor(li, total);
        const isOutput = li === total - 1;

        return (
          <div
            key={li}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            {Array.from({ length: count }, (_, ni) => {
              const fill =
                variant === 'classify' && isOutput && ni === 0
                  ? 'var(--sage)'
                  : 'var(--surface)';

              return (
                <div
                  key={ni}
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    border: `1.5px solid ${border}`,
                    background: fill,
                  }}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
