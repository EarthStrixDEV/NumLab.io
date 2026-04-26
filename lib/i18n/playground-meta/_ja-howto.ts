// Japanese howToPlay translations — merged from part1 + part2 chunks.
// Mirror structure of _en-howto.ts. Empty entries fall through to EN.

import type { HowToContentEntry } from './_en-howto';
import { jaHowToPart1 } from './_ja-howto-part1';
import { jaHowToPart2 } from './_ja-howto-part2';

export const jaHowToContent: Record<string, HowToContentEntry> = {
  ...jaHowToPart1,
  ...jaHowToPart2,
};
