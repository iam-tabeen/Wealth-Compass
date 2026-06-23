import type { ReactNode } from "react";
import { Logo } from "./Logo";
import { Link } from "@tanstack/react-router";

export function PageShell({ children, hideNav }: { children: ReactNode; hideNav?: boolean }) {
  return (
    <div className="min-h-screen text-foreground">
      {!hideNav && (
        <header className="sticky top-0 z-30 border-b border-[color:var(--gold)]/15 bg-[color:var(--background)]/70 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
            <Logo />
            <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
              <Link to="/" className="hover:text-foreground transition-colors">Overview</Link>
              <Link to="/wizard" className="hover:text-foreground transition-colors">Plan</Link>
              <Link to="/report" className="hover:text-foreground transition-colors">Report</Link>
            </nav>
            <Link
              to="/wizard"
              className="inline-flex items-center gap-2 rounded-full border border-[color:var(--gold)]/40 bg-[color:var(--gold)]/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-[color:var(--gold)] transition-colors hover:bg-[color:var(--gold)]/20"
            >
              Begin Plan
            </Link>
          </div>
        </header>
      )}
      <main>{children}</main>
      <footer className="border-t border-[color:var(--gold)]/10 bg-[color:var(--surface)]/30">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-muted-foreground sm:flex-row">
          <div>WealthCompass · Private Planning</div>
          <div>
            Developed by Tabeen Haider from{" "}
            <a
              href="https://axiousdigital.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[color:var(--gold)] hover:underline"
            >
              Axius Digital
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
