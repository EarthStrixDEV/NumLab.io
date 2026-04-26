# NumLab.io

An open-source library of interactive playgrounds for computer science and mathematics. Every concept — from matrix multiplication to neural network training to graph traversal — is a live, manipulable sandbox. Open a playground, edit the inputs, watch the result update in real time.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

| Script | Command | Description |
|--------|---------|-------------|
| Dev server | `npm run dev` | Start Next.js dev server on port 3000 |
| Build | `npm run build` | Validate playgrounds, then build for production |
| Validate | `npm run validate` | Run build-time playground contract checks |
| Lint | `npm run lint` | Run Next.js ESLint rules |
| Type check | `npm run type-check` | Run `tsc --noEmit` across the project |

## Authoring a Playground

Create a `.playground.ts` file under `content/` — the file path determines the slug.

```typescript
// content/matrix/multiply.playground.ts
import { definePlayground, z } from '@numlab/playground';

export default definePlayground({
  slug: 'matrix/multiply',        // must match file path exactly
  title: 'Matrix Multiplication',
  tagline: 'Edit A and B. Watch A x B compute, cell by cell.',
  domain: 'math',                 // 'math' | 'algorithms' | 'ml' | 'dl'
  tags: ['linear-algebra', 'matrix'],

  initialState: { A: [[1, 2], [3, 4]], B: [[5, 6], [7, 8]] },

  stateSchema: z.object({
    A: z.array(z.array(z.number())).length(2),
    B: z.array(z.array(z.number())).length(2),
  }),

  // Pure function. No side effects. No async. Must return in <8ms.
  compute: ({ A, B }) => {
    // ... return result
  },

  render: ({ state, result, setState }) => (
    // ... JSX
  ),
});
```

The build validates four contracts automatically:

- `slug` matches the file path
- `stateSchema.parse(initialState)` succeeds
- `compute(initialState)` returns in under 8ms
- No duplicate slugs across the content tree

For heavy computations that cannot complete in 8ms, use `step` instead of `compute`. See `content/sorting/bubble-step.playground.ts` for an example.

## Deploy

This project deploys to Vercel as a fully static Next.js site — no backend, no environment variables.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/earthstrix/numlab)
