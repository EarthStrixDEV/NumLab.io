import Link from 'next/link';

export function Brand({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 font-semibold text-[14px]">
      <span
        className="w-[22px] h-[22px] grid place-items-center font-mono font-bold text-[13px] rounded-[6px]"
        style={{ background: 'var(--text)', color: 'var(--bg)' }}
      >
        N
      </span>
      <span className="tracking-[-0.02em]">NumLab</span>
      <span className="font-mono text-[12px] font-medium" style={{ color: 'var(--sky)' }}>
        .io
      </span>
    </Link>
  );
}
