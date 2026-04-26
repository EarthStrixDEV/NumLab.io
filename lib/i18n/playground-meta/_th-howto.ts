// Thai howToPlay translations — merged from part1 + part2 chunks.
// Mirror structure of _en-howto.ts. Empty entries fall through to EN.

import type { HowToContentEntry } from './_en-howto';
import { thHowToPart1 } from './_th-howto-part1';
import { thHowToPart2 } from './_th-howto-part2';

export const thHowToContent: Record<string, HowToContentEntry> = {
  ...thHowToPart1,
  ...thHowToPart2,
};
