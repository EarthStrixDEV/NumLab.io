/**
 * Extracts howToPlay.steps + howToPlay.notice + presets (label/description)
 * from all .playground.tsx files into a single source file for i18n translation.
 *
 * Output: lib/i18n/playground-meta/_en-howto.ts
 *
 * Run: tsx scripts/extract-howto.ts
 */

import fg from 'fast-glob';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
import path from 'node:path';

interface ExtractedStep {
  action: string;
  effect: string;
}

interface ExtractedPreset {
  label: string;
  description?: string;
}

interface ExtractedEntry {
  steps?: ExtractedStep[];
  notice?: string[];
  presets?: ExtractedPreset[];
}

async function main(): Promise<void> {
  const root = process.cwd();
  const pattern = 'content/**/*.playground.{ts,tsx}';

  const files = await fg(pattern, { absolute: true, cwd: root });
  if (files.length === 0) {
    console.error('No playground files found.');
    process.exit(1);
  }

  const extracted: Record<string, ExtractedEntry> = {};
  let withSteps = 0;
  let withNotice = 0;
  let withPresets = 0;

  for (const file of files) {
    try {
      const url = pathToFileURL(file).href;
      const mod = await import(url);
      const pg = mod.default;
      if (!pg || typeof pg !== 'object') continue;
      const slug = pg.slug;
      if (typeof slug !== 'string') continue;

      const entry: ExtractedEntry = {};

      if (pg.howToPlay?.steps && Array.isArray(pg.howToPlay.steps)) {
        entry.steps = pg.howToPlay.steps.map((s: { action: string; effect: string }) => ({
          action: s.action,
          effect: s.effect,
        }));
        withSteps++;
      }

      if (pg.howToPlay?.notice && Array.isArray(pg.howToPlay.notice)) {
        entry.notice = [...pg.howToPlay.notice];
        withNotice++;
      }

      if (pg.presets && Array.isArray(pg.presets)) {
        entry.presets = pg.presets.map((p: { label: string; description?: string }) => {
          const out: ExtractedPreset = { label: p.label };
          if (p.description !== undefined) out.description = p.description;
          return out;
        });
        withPresets++;
      }

      // Only include slugs with at least one extractable field
      if (Object.keys(entry).length > 0) {
        extracted[slug] = entry;
      }
    } catch (err) {
      console.error(`Failed to import ${file}:`, err);
    }
  }

  // Sort by slug for stable output
  const sortedSlugs = Object.keys(extracted).sort();
  const sorted: Record<string, ExtractedEntry> = {};
  for (const slug of sortedSlugs) sorted[slug] = extracted[slug];

  const header = `// AUTO-GENERATED — do not edit by hand.
// Run \`tsx scripts/extract-howto.ts\` to regenerate.
//
// Extracted from content/**/*.playground.tsx — howToPlay steps + notice + preset labels.
// Source-of-truth for translations: TH, ZH, KO, JA mirror this structure.

export interface HowToContentEntry {
  steps?: { action: string; effect: string }[];
  notice?: string[];
  presets?: { label: string; description?: string }[];
}

export const enHowToContent: Record<string, HowToContentEntry> = `;

  const body = JSON.stringify(sorted, null, 2);
  const out = `${header}${body};\n`;

  const outPath = path.join(root, 'lib/i18n/playground-meta/_en-howto.ts');
  writeFileSync(outPath, out, 'utf-8');

  console.log(`✓ Extracted ${sortedSlugs.length} playgrounds`);
  console.log(`  ${withSteps} have steps · ${withNotice} have notice · ${withPresets} have presets`);
  console.log(`  → ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
