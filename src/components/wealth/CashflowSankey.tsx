import { formatCurrency } from "@/lib/wealth/analysis";

interface Props {
  income: number;
  expenses: number;
  debt: number;
  savings: number;
  currency?: string;
}

export function CashflowSankey({ income, expenses, debt, savings, currency = "USD" }: Props) {
  const total = Math.max(income, expenses + debt + Math.max(0, savings)) || 1;
  const pct = (n: number) => (Math.max(0, n) / total) * 100;
  const segments = [
    { key: "expenses", label: "Living Expenses", value: expenses, color: "oklch(0.5 0.08 30)" },
    { key: "debt", label: "Debt Payments", value: debt, color: "oklch(0.55 0.14 50)" },
    { key: "savings", label: "Savings & Investing", value: Math.max(0, savings), color: "oklch(0.68 0.11 160)" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Monthly Income</div>
          <div className="mt-1 font-serif text-3xl gold-text">{formatCurrency(income, currency)}</div>
        </div>
        <div className="text-right">
          <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Net Cashflow</div>
          <div
            className={`mt-1 font-serif text-2xl ${
              savings >= 0 ? "text-[color:var(--emerald-muted)]" : "text-[color:var(--rust)]"
            }`}
          >
            {formatCurrency(savings, currency)}
          </div>
        </div>
      </div>
      <div className="relative h-6 overflow-hidden rounded-full border border-[color:var(--gold)]/20 bg-[color:var(--surface)]/60">
        <div className="flex h-full w-full">
          {segments.map((s) => (
            <div
              key={s.key}
              className="h-full transition-all duration-1000"
              style={{ width: `${pct(s.value)}%`, background: s.color }}
              title={`${s.label} ${formatCurrency(s.value, currency)}`}
            />
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {segments.map((s) => (
          <div key={s.key} className="rounded-xl border border-[color:var(--gold)]/15 bg-[color:var(--surface)]/40 p-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
              <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
              {s.label}
            </div>
            <div className="mt-2 font-serif text-xl text-foreground">{formatCurrency(s.value, currency)}</div>
            <div className="text-xs text-muted-foreground">{pct(s.value).toFixed(0)}% of income</div>
          </div>
        ))}
      </div>
    </div>
  );
}
