// Korean howToPlay translations — merged from part1 + part2 chunks.
// Mirror structure of _en-howto.ts. Empty entries fall through to EN.

import type { HowToContentEntry } from './_en-howto';
import { koHowToPart1 } from './_ko-howto-part1';
import { koHowToPart2 } from './_ko-howto-part2';

export const koHowToContent: Record<string, HowToContentEntry> = {
  ...koHowToPart1,
  ...koHowToPart2,
};
