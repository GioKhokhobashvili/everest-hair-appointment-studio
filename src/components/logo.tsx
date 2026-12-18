import { Link } from "@tanstack/react-router";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-ink" />
      <path d="M8 48 24 22l7 10 6-9 19 25z" className="fill-ink-foreground" />
      <path d="m24 22 5 7.2-3 3.3-3-2.5-3 3.5zM37 23l5 6.6-3 2.400-3-2.200-2 1.700z" className="fill-primary" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link to="/" className="flex min-w-0 items-center gap-2.5" aria-label="Everest Hair Salon home">
      <LogoMark className="size-9 shrink-0" />
      <span className="min-w-0 leading-none">
        <span className="block truncate font-display text-xl font-semibold tracking-tight">Everest</span>
        <span className="eyebrow block text-[0.6rem] text-muted-foreground">Hair Salon</span>
      </span>
    </Link>
  );
}
