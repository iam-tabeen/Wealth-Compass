import { Link } from "@tanstack/react-router";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`group inline-flex items-center gap-2.5 ${className}`}>
      <span className="relative grid h-9 w-9 place-items-center rounded-full border border-[color:var(--gold)]/40 bg-[color:var(--surface)]">
        <span className="absolute inset-1 rounded-full border border-[color:var(--gold)]/25" />
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-[color:var(--gold)]" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M12 2v20M2 12h20" strokeLinecap="round" />
          <circle cx="12" cy="12" r="3.2" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-serif text-lg tracking-tight text-foreground">WealthCompass</span>
        <span className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Private Planning</span>
      </span>
    </Link>
  );
}
