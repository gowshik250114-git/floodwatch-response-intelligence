export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="7" className="fill-gold" />
      <path d="M16 6.5a9.5 9.5 0 1 0 9.5 9.5" fill="none" strokeWidth="2.6" strokeLinecap="round" className="stroke-gold-foreground" />
      <circle cx="16" cy="16" r="2.6" className="fill-gold-foreground" />
      <path d="M7 23.5c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0" fill="none" strokeWidth="2" strokeLinecap="round" className="stroke-gold-foreground" />
    </svg>
  );
}
