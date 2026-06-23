import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { PageShell } from "@/components/wealth/PageShell";
import { Gauge } from "@/components/wealth/Gauge";
import { Donut } from "@/components/wealth/Donut";
import { CashflowSankey } from "@/components/wealth/CashflowSankey";
import { CountUp } from "@/components/wealth/CountUp";
import { GoldButton } from "@/components/wealth/GoldButton";
import { useWizardData, wizardStore } from "@/lib/wealth/store";
import { demoData } from "@/lib/wealth/defaults";
import { analyze, formatCurrency } from "@/lib/wealth/analysis";
import type { GoalAnalysis, Recommendation } from "@/lib/wealth/analysis";

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: "Your Wealth Report — WealthCompass" },
      { name: "description", content: "Your private wealth report: net worth, allocation, goal funding, and a prioritized action plan." },
      { property: "og:title", content: "Your Wealth Report — WealthCompass" },
      { property: "og:description", content: "A polished, advisor-grade financial report tailored to your portrait." },
    ],
  }),
  component: ReportPage,
});

function ReportPage() {
  const data = useWizardData();
  const hasData = data.profile.name || data.income.salary || data.assets.cash || data.goals.length > 0;
  const analysis = useMemo(() => analyze(data), [data]);
  const currency = data.profile.currency || "USD";

  if (!hasData) {
    return (
      <PageShell>
        <div className="mx-auto grid min-h-[70vh] max-w-2xl place-items-center px-6 text-center">
          <div>
            <h1 className="font-serif text-4xl">No plan yet</h1>
            <p className="mt-3 text-muted-foreground">Build your plan, or load the sample portfolio to see the report.</p>
            <div className="mt-8 flex justify-center gap-3">
              <Link to="/wizard"><GoldButton>Build My Plan</GoldButton></Link>
              <GoldButton variant="outline" onClick={() => wizardStore.replace(demoData)}>Load Sample</GoldButton>
            </div>
          </div>
        </div>
      </PageShell>
    );
  }

  const a = analysis;
  const allocColors = {
    equities: "oklch(0.68 0.11 160)",
    bonds: "oklch(0.55 0.08 240)",
    cash: "oklch(0.78 0.13 85)",
    alternatives: "oklch(0.55 0.14 50)",
  } as const;

  const currentSegs = [
    { label: "Equities", value: a.currentAllocation.equities, color: allocColors.equities },
    { label: "Bonds", value: a.currentAllocation.bonds, color: allocColors.bonds },
    { label: "Cash", value: a.currentAllocation.cash, color: allocColors.cash },
    { label: "Alternatives", value: a.currentAllocation.alternatives, color: allocColors.alternatives },
  ];
  const recommendedSegs = [
    { label: "Equities", value: a.recommendedAllocation.equities, color: allocColors.equities },
    { label: "Bonds", value: a.recommendedAllocation.bonds, color: allocColors.bonds },
    { label: "Cash", value: a.recommendedAllocation.cash, color: allocColors.cash },
    { label: "Alternatives", value: a.recommendedAllocation.alternatives, color: allocColors.alternatives },
  ];

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl space-y-10 px-6 py-10 print:py-2">
        {/* Hero */}
        <section className="glass-card relative overflow-hidden p-8 lg:p-12">
          <div className="pointer-events-none absolute inset-0 opacity-30">
            <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[color:var(--gold)]/15 blur-3xl" />
          </div>
          <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_auto]">
            <div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-[color:var(--gold)]">Wealth Report · Confidential</div>
              <h1 className="mt-4 font-serif text-5xl leading-tight text-foreground sm:text-6xl">
                {data.profile.name ? `For ${data.profile.name}` : "Your Wealth Report"}
              </h1>
              <p className="mt-4 max-w-xl text-lg text-muted-foreground">{a.verdict}</p>

              <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <MetricBox label="Net Worth" value={<CountUp value={a.totals.netWorth} format={(n) => formatCurrency(n, currency)} />} tone="gold" />
                <MetricBox label="Cashflow / mo" value={<CountUp value={a.totals.monthlyCashflow} format={(n) => formatCurrency(n, currency)} />} tone={a.totals.monthlyCashflow >= 0 ? "emerald" : "rust"} />
                <MetricBox label="Savings Rate" value={<CountUp value={a.savingsRate * 100} suffix="%" />} tone={a.savingsRate >= 0.2 ? "emerald" : "rust"} />
                <MetricBox label="Emergency Fund" value={<CountUp value={a.emergencyMonths} decimals={1} suffix=" mo" />} tone={a.emergencyMonths >= 3 ? "emerald" : "rust"} />
              </div>
            </div>

            <div className="mx-auto"><Gauge score={a.wealthScore} /></div>
          </div>
        </section>

        {/* Net Worth + Cashflow */}
        <div className="grid gap-8 lg:grid-cols-2">
          <section className="glass-card p-8">
            <SectionHeader eyebrow="Section I" title="Net Worth Snapshot" />
            <div className="mt-6">
              <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Total Net Worth</div>
              <div className="font-serif text-5xl gold-text">
                <CountUp value={a.totals.netWorth} format={(n) => formatCurrency(n, currency)} />
              </div>
              <div className="mt-6">
                <StackedBar
                  assets={a.totals.totalAssets}
                  liabilities={a.totals.totalLiabilities}
                  currency={currency}
                />
              </div>
              <div className="mt-6 grid grid-cols-2 gap-4">
                <SmallStat label="Total Assets" value={formatCurrency(a.totals.totalAssets, currency)} dot="oklch(0.68 0.11 160)" />
                <SmallStat label="Total Liabilities" value={formatCurrency(a.totals.totalLiabilities, currency)} dot="oklch(0.7 0.14 50)" />
                <SmallStat label="Investments" value={formatCurrency(a.totals.totalInvestments, currency)} dot="oklch(0.78 0.13 85)" />
                <SmallStat label="Liquid Cash" value={formatCurrency(a.totals.liquidCash, currency)} dot="oklch(0.85 0.08 85)" />
              </div>
            </div>
          </section>

          <section className="glass-card p-8">
            <SectionHeader eyebrow="Section II" title="Cash Flow" />
            <div className="mt-6">
              <CashflowSankey
                income={a.totals.monthlyIncome}
                expenses={a.totals.monthlyExpenses}
                debt={a.totals.monthlyDebt}
                savings={a.totals.monthlyCashflow}
                currency={currency}
              />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
              <Bench label="Debt / Income" value={`${(a.debtToIncome * 100).toFixed(0)}%`} ok={a.debtToIncome <= 0.36} target="≤ 36%" />
              <Bench label="Savings Rate" value={`${(a.savingsRate * 100).toFixed(0)}%`} ok={a.savingsRate >= 0.2} target="≥ 20%" />
            </div>
          </section>
        </div>

        {/* Allocation */}
        <section className="glass-card p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeader eyebrow="Section III" title="Asset Allocation" />
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Profile: <span className="text-[color:var(--gold)]">{data.profile.riskTolerance}</span> · Age {data.profile.age}
            </div>
          </div>
          <div className="mt-8 grid items-center gap-10 md:grid-cols-[1fr_auto_1fr]">
            <div className="flex flex-col items-center">
              <div className="mb-3 text-xs uppercase tracking-[0.22em] text-muted-foreground">Current</div>
              <Donut segments={currentSegs} />
            </div>
            <div className="hidden md:block">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="oklch(0.78 0.13 85)" strokeWidth="1.5">
                <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="flex flex-col items-center">
              <div className="mb-3 text-xs uppercase tracking-[0.22em] text-[color:var(--gold)]">Recommended</div>
              <Donut segments={recommendedSegs} />
            </div>
          </div>
        </section>

        {/* Goals */}
        <section className="glass-card p-8">
          <SectionHeader eyebrow="Section IV" title="Goal Funding" />
          {a.goals.length === 0 ? (
            <div className="mt-6 text-sm text-muted-foreground">No goals added yet.</div>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {a.goals.map((g) => (
                <GoalCard key={g.goal.id} g={g} currency={currency} />
              ))}
            </div>
          )}
        </section>

        {/* Insurance */}
        <section className="glass-card p-8">
          <SectionHeader eyebrow="Section V" title="Insurance Coverage" />
          <div className="mt-6 grid gap-6 md:grid-cols-[1fr_1fr]">
            <InsuranceGapBar
              currency={currency}
              actual={data.insurance.life.coverage}
              recommended={a.recommendedLifeCoverage}
            />
            <div className="grid grid-cols-2 gap-3">
              {(["life", "health", "property", "disability"] as const).map((k) => {
                const p = data.insurance[k];
                return (
                  <div key={k} className="rounded-xl border border-[color:var(--gold)]/15 bg-[color:var(--surface)]/40 p-4">
                    <div className="flex items-center justify-between">
                      <div className="capitalize text-sm text-foreground/85">{k}</div>
                      <div
                        className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-[0.15em] ${
                          p.has
                            ? "bg-[color:var(--emerald-muted)]/15 text-[color:var(--emerald-muted)]"
                            : "bg-[color:var(--rust)]/15 text-[color:var(--rust)]"
                        }`}
                      >
                        {p.has ? "Covered" : "Gap"}
                      </div>
                    </div>
                    <div className="mt-2 font-serif text-lg">{p.has ? formatCurrency(p.coverage, currency) : "—"}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Action Plan */}
        <section className="glass-card p-8">
          <SectionHeader eyebrow="Section VI" title="Your Action Plan" />
          <div className="mt-6 space-y-3">
            {a.recommendations.map((r, i) => (
              <ActionRow key={r.id} index={i + 1} rec={r} />
            ))}
          </div>
        </section>

        <div className="hairline" />
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          <div>WealthCompass · Private Planning</div>
          <div>Prepared {new Date().toLocaleDateString()}</div>
        </div>
      </div>

      {/* Sticky action bar */}
      <div className="pointer-events-none sticky bottom-6 z-30 flex justify-center print:hidden">
        <div className="pointer-events-auto glass-card flex items-center gap-3 px-4 py-2 shadow-2xl">
          <Link to="/wizard">
            <button className="rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground">
              Edit Plan
            </button>
          </Link>
          <button
            onClick={() => window.print()}
            className="rounded-full border border-[color:var(--gold)]/40 px-4 py-2 text-xs uppercase tracking-[0.2em] text-[color:var(--gold)] hover:bg-[color:var(--gold)]/10"
          >
            Print
          </button>
          <button
            onClick={() => window.print()}
            className="rounded-full bg-gradient-to-b from-[color:var(--gold-soft)] to-[color:var(--gold)] px-5 py-2 text-xs uppercase tracking-[0.2em] text-[color:var(--background)]"
          >
            Download Report
          </button>
        </div>
      </div>
    </PageShell>
  );
}

/* ---------- subcomponents ---------- */

function SectionHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.3em] text-[color:var(--gold)]">{eyebrow}</div>
      <h2 className="mt-2 font-serif text-3xl text-foreground">{title}</h2>
    </div>
  );
}

function MetricBox({ label, value, tone }: { label: string; value: React.ReactNode; tone: "gold" | "emerald" | "rust" }) {
  const color =
    tone === "gold"
      ? "text-[color:var(--gold)]"
      : tone === "emerald"
        ? "text-[color:var(--emerald-muted)]"
        : "text-[color:var(--rust)]";
  return (
    <div className="rounded-xl border border-[color:var(--gold)]/15 bg-[color:var(--surface)]/50 p-4">
      <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">{label}</div>
      <div className={`mt-1 font-serif text-2xl ${color} tabular-nums`}>{value}</div>
    </div>
  );
}

function StackedBar({ assets, liabilities, currency }: { assets: number; liabilities: number; currency: string }) {
  const total = assets + liabilities || 1;
  return (
    <div>
      <div className="flex h-4 overflow-hidden rounded-full bg-[color:var(--surface)]">
        <div className="h-full bg-[color:var(--emerald-muted)]/80 transition-all duration-1000" style={{ width: `${(assets / total) * 100}%` }} />
        <div className="h-full bg-[color:var(--rust)]/80 transition-all duration-1000" style={{ width: `${(liabilities / total) * 100}%` }} />
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{formatCurrency(assets, currency)} assets</span>
        <span>{formatCurrency(liabilities, currency)} liabilities</span>
      </div>
    </div>
  );
}

function SmallStat({ label, value, dot }: { label: string; value: string; dot: string }) {
  return (
    <div className="rounded-lg border border-[color:var(--gold)]/12 bg-[color:var(--surface)]/30 p-3">
      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        <span className="h-2 w-2 rounded-full" style={{ background: dot }} />
        {label}
      </div>
      <div className="mt-1 font-serif text-lg tabular-nums">{value}</div>
    </div>
  );
}

function Bench({ label, value, ok, target }: { label: string; value: string; ok: boolean; target: string }) {
  return (
    <div className="rounded-lg border border-[color:var(--gold)]/12 bg-[color:var(--surface)]/30 p-3">
      <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
      <div className="mt-1 flex items-baseline justify-between">
        <span className={`font-serif text-xl ${ok ? "text-[color:var(--emerald-muted)]" : "text-[color:var(--rust)]"}`}>{value}</span>
        <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{target}</span>
      </div>
    </div>
  );
}

function GoalCard({ g, currency }: { g: GoalAnalysis; currency: string }) {
  const pct = Math.min(100, ((g.goal.currentSaved ?? 0) / Math.max(1, g.goal.targetAmount)) * 100);
  const statusColor = {
    "on-track": "text-[color:var(--emerald-muted)] border-[color:var(--emerald-muted)]/40 bg-[color:var(--emerald-muted)]/10",
    "at-risk": "text-[color:var(--gold)] border-[color:var(--gold)]/40 bg-[color:var(--gold)]/10",
    shortfall: "text-[color:var(--rust)] border-[color:var(--rust)]/40 bg-[color:var(--rust)]/10",
  }[g.status];
  const target = new Date(g.goal.targetDate);
  return (
    <div className="rounded-2xl border border-[color:var(--gold)]/15 bg-[color:var(--surface)]/40 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{g.goal.category}</div>
          <div className="font-serif text-xl text-foreground">{g.goal.name || "Untitled Goal"}</div>
          <div className="text-xs text-muted-foreground">
            Target: {formatCurrency(g.goal.targetAmount, currency)} · by {target.toLocaleDateString(undefined, { month: "short", year: "numeric" })}
          </div>
        </div>
        <div className={`rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.2em] ${statusColor}`}>
          {g.status.replace("-", " ")}
        </div>
      </div>
      <div className="mt-5">
        <div className="flex justify-between text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          <span>{pct.toFixed(0)}% saved</span>
          <span>{Math.round(g.monthsRemaining / 12)}y horizon</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[color:var(--surface-2)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[color:var(--gold-soft)] to-[color:var(--gold)] transition-all duration-1000"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Current Monthly</div>
          <div className="font-serif text-lg">{formatCurrency(g.goal.monthlyContribution ?? 0, currency)}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Required Monthly</div>
          <div className={`font-serif text-lg ${g.status === "on-track" ? "text-[color:var(--emerald-muted)]" : "text-[color:var(--rust)]"}`}>
            {formatCurrency(g.requiredMonthly, currency)}
          </div>
        </div>
      </div>
      <div className="mt-3 text-xs text-muted-foreground">
        Projected at 7%: <span className="text-foreground/90">{formatCurrency(g.projectedValue, currency)}</span>
        {g.gap > 0 && <span> · Gap of {formatCurrency(g.gap, currency)}</span>}
      </div>
    </div>
  );
}

function InsuranceGapBar({ actual, recommended, currency }: { actual: number; recommended: number; currency: string }) {
  const max = Math.max(actual, recommended) || 1;
  return (
    <div className="rounded-2xl border border-[color:var(--gold)]/15 bg-[color:var(--surface)]/40 p-6">
      <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Life Insurance Coverage</div>
      <div className="mt-4 space-y-4">
        <div>
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="text-muted-foreground">Currently Held</span>
            <span className="text-foreground/90">{formatCurrency(actual, currency)}</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-[color:var(--surface-2)]">
            <div className="h-full bg-gradient-to-r from-[color:var(--gold-soft)] to-[color:var(--gold)] transition-all duration-1000" style={{ width: `${(actual / max) * 100}%` }} />
          </div>
        </div>
        <div>
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="text-[color:var(--emerald-muted)]">Recommended (10× income)</span>
            <span className="text-[color:var(--emerald-muted)]">{formatCurrency(recommended, currency)}</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-[color:var(--surface-2)]">
            <div className="h-full bg-[color:var(--emerald-muted)]/70" style={{ width: `${(recommended / max) * 100}%` }} />
          </div>
        </div>
      </div>
      {recommended > actual && (
        <div className="mt-5 rounded-lg border border-[color:var(--rust)]/30 bg-[color:var(--rust)]/10 p-3 text-sm text-[color:var(--rust)]">
          Coverage gap of {formatCurrency(recommended - actual, currency)} exposes your dependents.
        </div>
      )}
    </div>
  );
}

function ActionRow({ index, rec }: { index: number; rec: Recommendation }) {
  const urgencyStyles = {
    high: { dot: "bg-[color:var(--rust)]", text: "text-[color:var(--rust)]", border: "border-[color:var(--rust)]/30" },
    medium: { dot: "bg-[color:var(--gold)]", text: "text-[color:var(--gold)]", border: "border-[color:var(--gold)]/30" },
    low: { dot: "bg-[color:var(--emerald-muted)]", text: "text-[color:var(--emerald-muted)]", border: "border-[color:var(--emerald-muted)]/30" },
  }[rec.urgency];
  return (
    <div className={`flex gap-4 rounded-2xl border ${urgencyStyles.border} bg-[color:var(--surface)]/40 p-5`}>
      <div className="font-serif text-3xl gold-text">{String(index).padStart(2, "0")}</div>
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-3">
          <div className="font-serif text-lg text-foreground">{rec.title}</div>
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-[0.2em] ${urgencyStyles.text} ${urgencyStyles.border}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${urgencyStyles.dot}`} />
            {rec.urgency} priority
          </span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{rec.detail}</p>
      </div>
    </div>
  );
}
