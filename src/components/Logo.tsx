/** Une case de jeu qui pose la question : le point du « ? » est une petite case jaune. */
export function Logo({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="logo-kezako" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#9a5cff" />
          <stop offset="1" stopColor="#2f7bff" />
        </linearGradient>
      </defs>
      <g transform="rotate(-8 24 24)">
        <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#logo-kezako)" />
        <path d="M16.5 18.5a7.500 7.500 0 1 1 11.400 6.400c-2.500 1.500-3.900 2.700-3.900 5" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <rect x="21" y="34" width="6" height="6" rx="1.800" fill="#ffd34d" />
      </g>
    </svg>
  );
}
