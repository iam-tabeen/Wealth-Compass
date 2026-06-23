interface Props {
  steps: { key: string; label: string }[];
  current: number;
  onJump?: (i: number) => void;
}

export function Stepper({ steps, current, onJump }: Props) {
  return (
    <div className="w-full">
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-3">
        {steps.map((s, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={s.key} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onJump?.(i)}
                className={`group flex items-center gap-2 rounded-full px-3 py-1.5 text-xs uppercase tracking-[0.16em] transition-all ${
                  active
                    ? "bg-[color:var(--gold)]/10 text-[color:var(--gold)] border border-[color:var(--gold)]/50"
                    : done
                      ? "text-foreground/80 hover:text-foreground"
                      : "text-muted-foreground/60"
                }`}
              >
                <span
                  className={`grid h-5 w-5 place-items-center rounded-full border text-[10px] ${
                    active
                      ? "border-[color:var(--gold)] bg-[color:var(--gold)] text-[color:var(--background)]"
                      : done
                        ? "border-[color:var(--emerald-muted)] bg-[color:var(--emerald-muted)]/20 text-[color:var(--emerald-muted)]"
                        : "border-[color:var(--gold)]/20 text-muted-foreground/70"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </span>
                <span className="hidden sm:inline">{s.label}</span>
              </button>
              {i < steps.length - 1 && (
                <span className="hidden h-px w-6 bg-[color:var(--gold)]/15 md:block" />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
