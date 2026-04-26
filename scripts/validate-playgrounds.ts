/**
 * scripts/validate-playgrounds.ts
 *
 * Build-time validation for all .playground.ts / .playground.tsx files in content/.
 * Run via: tsx scripts/validate-playgrounds.ts
 *
 * Checks (per playground):
 *   1. slug matches the file path
 *   2. stateSchema.parse(initialState) succeeds
 *   3. compute(initialState) returns in <8ms (compute-pattern only)
 *   4. step.init(initialState) does not throw (step-pattern only)
 *   5. domain is one of: math | algorithms | ml | dl | engineering | financial
 *   6. No duplicate slugs across content tree
 *
 * Exit code 0 = all passed. Exit code 1 = at least one failed.
 */

import fg from 'fast-glob';
import { pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import path from 'node:path';

// ---------------------------------------------------------------------------
// Types — mirrors packages/numlab/playground/index.ts without importing it
// (the import would bring in React which is not needed in a Node script)
// ---------------------------------------------------------------------------

type Domain = 'math' | 'algorithms' | 'ml' | 'dl' | 'engineering' | 'financial';

const VALID_DOMAINS: ReadonlySet<string> = new Set<Domain>([
  'math',
  'algorithms',
  'ml',
  'dl',
  'engineering',
  'financial',
]);

const BUDGET_MS = 8;

interface StepConfig<TState, TResult> {
  init: (state: TState) => TResult;
  next: (state: TState, result: TResult) => TResult;
  isDone?: (result: TResult) => boolean;
}

interface ZodSchema<T> {
  parse: (value: unknown) => T;
}

interface PlaygroundModule<TState = unknown, TResult = unknown> {
  slug: string;
  title: string;
  domain: string;
  initialState: TState;
  stateSchema: ZodSchema<TState>;
  compute?: (state: TState) => TResult;
  step?: StepConfig<TState, TResult>;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Convert an absolute Windows/POSIX file path to the expected playground slug. */
function fileToExpectedSlug(file: string): string {
  // Normalise separators, then strip "content/" prefix and ".playground.ts" suffix.
  const normalised = file.replace(/\\/g, '/');
  const idx = normalised.indexOf('content/');
  if (idx === -1) {
    throw new Error(`Cannot derive slug — "content/" not found in path: ${file}`);
  }
  return normalised.slice(idx + 'content/'.length).replace(/\.playground\.tsx?$/, '');
}

/** Format ms to 1 decimal place. */
function fmtMs(ms: number): string {
  return `${ms.toFixed(1)}ms`;
}

/** Relative path for display. */
function rel(file: string): string {
  return path.relative(process.cwd(), file).replace(/\\/g, '/');
}

// ---------------------------------------------------------------------------
// Per-file validation — returns true if all checks pass
// ---------------------------------------------------------------------------

interface ValidationResult {
  ok: boolean;
  file: string;
  slug: string | null;
  failures: string[];
  warnings: string[];
}

async function validateFile(file: string): Promise<ValidationResult> {
  const relPath = rel(file);
  const result: ValidationResult = {
    ok: false,
    file: relPath,
    slug: null,
    failures: [],
    warnings: [],
  };

  let pg: PlaygroundModule;

  // --- Dynamic import ---
  try {
    const url = pathToFileURL(file).href;
    const mod = await import(url);
    pg = mod.default as PlaygroundModule;
    if (!pg || typeof pg !== 'object') {
      result.failures.push('Module default export is missing or not an object');
      return result;
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    result.failures.push(`Import failed: ${msg}`);
    return result;
  }

  result.slug = typeof pg.slug === 'string' ? pg.slug : null;

  // --- Check 1: slug matches file path ---
  let expectedSlug: string;
  try {
    expectedSlug = fileToExpectedSlug(file);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    result.failures.push(`Slug derivation error: ${msg}`);
    return result;
  }

  if (pg.slug !== expectedSlug) {
    result.failures.push(
      `Slug mismatch: got "${pg.slug}", expected "${expectedSlug}"`
    );
  }

  // --- Check 2: domain is valid ---
  if (!VALID_DOMAINS.has(pg.domain)) {
    result.failures.push(
      `Invalid domain "${pg.domain}" — must be one of: ${[...VALID_DOMAINS].join(', ')}`
    );
  }

  // --- Check 3: stateSchema.parse(initialState) ---
  if (typeof pg.stateSchema?.parse !== 'function') {
    result.failures.push('stateSchema is missing or has no .parse() method');
  } else {
    try {
      pg.stateSchema.parse(pg.initialState);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      result.failures.push(`stateSchema.parse(initialState) threw: ${msg}`);
    }
  }

  // --- Check 4a: compute pattern ---
  if (typeof pg.compute === 'function') {
    const t0 = performance.now();
    try {
      pg.compute(pg.initialState);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      result.failures.push(`compute(initialState) threw: ${msg}`);
    }
    const elapsed = performance.now() - t0;
    if (elapsed > BUDGET_MS) {
      result.failures.push(
        `compute() exceeded ${BUDGET_MS}ms budget: took ${fmtMs(elapsed)}`
      );
    }
  }

  // --- Check 4b: step pattern ---
  if (pg.step !== undefined) {
    if (typeof pg.step.init !== 'function') {
      result.failures.push('step.init is not a function');
    } else {
      const t0 = performance.now();
      try {
        pg.step.init(pg.initialState);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        result.failures.push(`step.init(initialState) threw: ${msg}`);
      }
      const elapsed = performance.now() - t0;
      if (elapsed > BUDGET_MS) {
        result.warnings.push(
          `step.init() is slow (${fmtMs(elapsed)}) — no hard budget for init, ` +
            'but consider optimising if it blocks the first frame'
        );
      }
    }
  }

  // --- Check 4c: must have exactly one of compute or step ---
  const hasCompute = typeof pg.compute === 'function';
  const hasStep = pg.step !== undefined;
  if (!hasCompute && !hasStep) {
    result.failures.push(
      'Playground must define either compute() or step — neither was found'
    );
  }
  // Note: the definePlayground() factory already throws if both are present,
  // but we guard here too in case the file bypasses the factory.
  if (hasCompute && hasStep) {
    result.failures.push(
      'compute and step are mutually exclusive — both were defined'
    );
  }

  result.ok = result.failures.length === 0;
  return result;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const root = process.cwd();
  const pattern = 'content/**/*.playground.{ts,tsx}';

  let files: string[];
  try {
    files = await fg(pattern, { absolute: true, cwd: root });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[validate-playgrounds] Failed to glob files: ${msg}`);
    process.exit(1);
  }

  if (files.length === 0) {
    console.log('[validate-playgrounds] No playground files found. Skipping validation.');
    process.exit(0);
  }

  console.log(
    `[validate-playgrounds] Found ${files.length} playground${files.length === 1 ? '' : 's'} — validating...\n`
  );

  const slugsSeen = new Map<string, string>(); // slug → first file that used it
  let passed = 0;
  let failed = 0;

  for (const file of files) {
    const v = await validateFile(file);

    // Duplicate-slug check (done after individual checks so we have v.slug)
    if (v.slug !== null) {
      const firstSeen = slugsSeen.get(v.slug);
      if (firstSeen !== undefined) {
        v.failures.push(
          `Duplicate slug "${v.slug}" — first seen in ${rel(firstSeen)}`
        );
        v.ok = false;
      } else {
        slugsSeen.set(v.slug, file);
      }
    }

    if (v.ok) {
      passed++;
      const pattern = v.slug ?? v.file;
      const computeNote =
        v.warnings.length > 0 ? ' (with warnings)' : '';
      console.log(`  [ok]  ${v.file}${computeNote}`);
      if (v.warnings.length > 0) {
        for (const w of v.warnings) {
          console.log(`         warn: ${w}`);
        }
      }
    } else {
      failed++;
      console.log(`  [FAIL] ${v.file}`);
      for (const f of v.failures) {
        console.log(`         error: ${f}`);
      }
      if (v.warnings.length > 0) {
        for (const w of v.warnings) {
          console.log(`         warn: ${w}`);
        }
      }
    }
  }

  const total = files.length;
  console.log(`\n${passed}/${total} playgrounds valid.`);

  if (failed > 0) {
    console.log(
      `${failed} playground${failed === 1 ? '' : 's'} failed validation — build aborted.`
    );
    process.exit(1);
  }

  process.exit(0);
}

main();
