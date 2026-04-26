# i18n Verification Pattern

## Context
When verifying translated howto files against EN source (_en-howto.ts):

## Key findings

### File syntax differences
- EN file (`_en-howto.ts`): uses **quoted** property keys — `"action":`, `"label":`, `"notice":`
- JA/TH/KO/ZH files: use **unquoted** TypeScript shorthand — `action:`, `label:`, `notice:`

Both are valid TypeScript and `tsc --noEmit` passes for both styles.

### Correct verification script pattern
Use **line-based** counting with a regex that accepts both quoted and unquoted forms:

```js
function countLines(segment, field) {
  return segment.split('\n').filter(l =>
    new RegExp(`^\\s+(?:"${field}"|${field})\\s*:`).test(l)
  ).length;
}
```

Do NOT use `\b` word-boundary regex on segments that contain Japanese Unicode text —
`\b` does not work correctly with CJK characters on either side.

### getSegment boundary
```js
function getSegment(text, slug) {
  const idx = text.indexOf('"' + slug + '"');
  if (idx === -1) return null;
  const rest = text.slice(idx + slug.length + 2);
  const nextSlug = rest.search(/"[a-zA-Z][a-zA-Z0-9/_-]+"\s*:\s*\{/);
  return nextSlug === -1 ? rest : rest.slice(0, nextSlug);
}
```

## Translation files location
`D:\Dev\NumLab\lib\i18n\playground-meta\`
- `_en-howto.ts` — source of truth
- `_ja-howto.ts` — empty stub (to be filled from part files)
- `_ja-howto-part1.ts` — 30 slugs (alphabetical first half), created 2026-04-26
