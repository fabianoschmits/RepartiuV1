import Link from 'next/link';

export function BrandLogo({
  href = '/',
  size = 'md',
}: {
  href?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const iconSize = size === 'sm' ? 22 : size === 'lg' ? 32 : 26;
  const fontSize = size === 'sm' ? 18 : size === 'lg' ? 26 : 21;

  return (
    <Link
      href={href}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        color: 'var(--text)',
        textDecoration: 'none',
      }}
      aria-label="Repartiu"
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M7 5H14L13 13C12.7 15.2 11.2 16.8 9.5 16.8C7.8 16.8 6.3 15.2 6 13L7 5Z"
          stroke="#d18b9e"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M9.5 16.8V26M6.5 26H12.5" stroke="#d18b9e" strokeWidth="1.8" strokeLinecap="round" />
        <path
          d="M18 5H25L26 13C25.7 15.2 24.2 16.8 22.5 16.8C20.8 16.8 19.3 15.2 19 13L18 5Z"
          stroke="#c5a575"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M22.5 16.8V26M19.5 26H25.5" stroke="#c5a575" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M12.5 9.5H19.5" stroke="#87344e" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span
        className="font-serif"
        style={{
          fontSize,
          fontWeight: 600,
          letterSpacing: '-0.02em',
          lineHeight: 1,
        }}
      >
        Repartiu
      </span>
    </Link>
  );
}
