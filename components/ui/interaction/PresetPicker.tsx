'use client';

import { useState } from 'react';
import { Hint } from './Hint';

type PresetItem = {
  label: string;
  description?: string;
  onClick: () => void;
};

type Props = {
  presets: PresetItem[];
  /** Eyebrow label above chips. Default: "try these" */
  label?: string;
  /** When true, renders smaller chips with less padding */
  compact?: boolean;
};

/**
 * A horizontal row of quick-action chips for loading preset states.
 *
 * Chips use JetBrains Mono per the style guide rule: all chips are always mono.
 * Optional description appears as a Hint tooltip on hover.
 */
export function PresetPicker({ presets, label = 'try these', compact = false }: Props) {
  const [hovered, setHovered] = useState<number | null>(null);

  if (presets.length === 0) return null;

  return (
    <div className={`preset-picker${compact ? ' preset-picker--compact' : ''}`}>
      <p className="preset-picker-label" aria-hidden="true">{label}</p>
      <div className="preset-picker-chips" role="group" aria-label={label}>
        {presets.map((preset, i) => (
          <span
            key={i}
            className="preset-chip-wrap"
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(i)}
            onBlur={() => setHovered(null)}
          >
            <button
              type="button"
              className="preset-chip"
              onClick={preset.onClick}
              aria-label={
                preset.description
                  ? `${preset.label} — ${preset.description}`
                  : preset.label
              }
            >
              {preset.label}
            </button>
            {preset.description && hovered === i && (
              <Hint text={preset.description} position="top" persistent />
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
