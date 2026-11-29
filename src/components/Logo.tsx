export function Logo({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-primary" />
      <g className="stroke-copper" strokeWidth="4" strokeLinecap="round">
        <path d="M22 8v10M32 8v10M42 8v10M22 46v10M32 46v10M42 46v10M8 22h10M8 32h10M8 42h10M46 22h10M46 32h10M46 42h10" />
      </g>
      <rect x="18" y="18" width="28" height="28" rx="5" className="fill-foreground stroke-copper" strokeWidth="2" />
      <circle cx="32" cy="32" r="6" className="fill-warning" />
    </svg>
  );
}
