/*
 * Root loading.tsx — shown during navigation before the page shell hydrates.
 * Kept intentionally minimal: a single full-height surface with no content,
 * so the page background color renders immediately without layout shift.
 */
export default function Loading() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg)',
      }}
      aria-hidden="true"
    />
  );
}
