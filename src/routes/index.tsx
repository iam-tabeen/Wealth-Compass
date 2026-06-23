import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/wealth/PageShell";
import { GoldButton } from "@/components/wealth/GoldButton";
import { wizardStore } from "@/lib/wealth/store";
import { demoData } from "@/lib/wealth/defaults";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WealthCompass — Your Private Wealth Plan" },
      {
        name: "description",
        content:
          "A guided private-banking-grade financial plan: map your net worth, cash flow, and goals, and receive a prioritized advisor-style action plan in minutes.",
      },
      { property: "og:title", content: "WealthCompass — Your Private Wealth Plan" },
      {
        property: "og:description",
        content:
          "An elegant, advisor-grade financial planning tool. Build a complete wealth picture and a prioritized action plan.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const loadSample = () => {
    wizardStore.replace(demoData);
    navigate({ to: "/report" });
  };

  return (
    <PageShell>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 opacity-40">
          <div className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-[color:var(--gold)]/10 blur-3xl" />
          <div className="absolute right-0 top-40 h-[28rem] w-[28rem] rounded-full bg-[color:var(--emerald-muted)]/10 blur-3xl" />
        </div>

        <div className="mx-auto grid max-w-7xl gap-16 px-6 pb-24 pt-20 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:pt-28">
          <div className="relative flex flex-col justify-center">
            <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-[color:var(--gold)]/30 bg-[color:var(--gold)]/5 px-3 py-1 text-[10px] uppercase tracking-[0.28em] text-[color:var(--gold)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--gold)]" />
              Private Wealth Planning
            </div>
            <h1 className="font-serif text-5xl leading-[1.05] text-foreground sm:text-6xl lg:text-7xl">
              The clarity of a <span className="gold-text italic">private banker</span>, on your terms.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              WealthCompass maps your complete financial picture — assets, cashflow, allocation, insurance, and goals —
              then delivers a prioritized, advisor-grade action plan you can act on this week.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <GoldButton onClick={() => navigate({ to: "/wizard" })}>
                Start My Financial Plan
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </GoldButton>
              <GoldButton variant="outline" onClick={loadSample}>
                View Sample Report
              </GoldButton>
            </div>

            <dl className="mt-14 grid grid-cols-3 gap-6 border-t border-[color:var(--gold)]/15 pt-8">
              {[
                { k: "8 steps", v: "Guided intake" },
                { k: "20+ signals", v: "Rules-based engine" },
                { k: "0 sign-up", v: "Runs in your browser" },
              ].map((s) => (
                <div key={s.k}>
                  <dt className="font-serif text-2xl text-foreground">{s.k}</dt>
                  <dd className="mt-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">{s.v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <PreviewCard />
        </div>

        <FeatureGrid />
        <HowItWorks />
        <FinalCTA onStart={() => navigate({ to: "/wizard" })} onSample={loadSample} />
      </section>
    </PageShell>
  );
}

function PreviewCard() {
  return (
    <div className="relative">
      <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-[color:var(--gold)]/15 via-transparent to-[color:var(--emerald-muted)]/10 blur-2xl" />
      <div className="glass-card relative overflow-hidden p-8">
        <div className="flex items-center justify-between border-b border-[color:var(--gold)]/15 pb-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Confidential Plan</div>
            <div className="font-serif text-xl">Alexandra Hayes</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Wealth Score</div>
            <div className="font-serif text-3xl gold-text">72</div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <Stat label="Net Worth" value="$782,000" tone="gold" />
          <Stat label="Monthly Cashflow" value="+$4,820" tone="emerald" />
          <Stat label="Savings Rate" value="28%" tone="emerald" />
          <Stat label="Debt / Income" value="20%" tone="muted" />
        </div>

        <div className="mt-6">
          <div className="mb-2 flex justify-between text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            <span>Current Allocation</span>
            <span>Recommended</span>
          </div>
          <div className="flex items-center gap-3">
            <MiniBar segments={[60, 25, 10, 5]} />
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="oklch(0.78 0.13 85)" strokeWidth="2"><path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round"/></svg>
            <MiniBar segments={[72, 15, 8, 5]} />
          </div>
        </div>

        <div className="mt-6 space-y-2">
          {["Increase equity allocation by 12%", "Top up emergency fund to 4 months", "Close $1.8M life insurance gap"].map((t, i) => (
            <div key={t} className="flex items-start gap-3 rounded-lg border border-[color:var(--gold)]/15 bg-[color:var(--surface)]/40 p-3">
              <span className="mt-0.5 grid h-5 w-5 place-items-center rounded-full border border-[color:var(--gold)]/40 text-[10px] text-[color:var(--gold)]">{i + 1}</span>
              <span className="text-sm text-foreground/90">{t}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MiniBar({ segments }: { segments: number[] }) {
  const colors = ["oklch(0.68 0.11 160)", "oklch(0.78 0.13 85)", "oklch(0.5 0.08 30)", "oklch(0.55 0.14 50)"];
  return (
    <div className="flex h-2.5 flex-1 overflow-hidden rounded-full bg-[color:var(--surface)]">
      {segments.map((s, i) => (
        <div key={i} style={{ width: `${s}%`, background: colors[i] }} />
      ))}
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone: "gold" | "emerald" | "muted" }) {
  const color =
    tone === "gold"
      ? "text-[color:var(--gold)]"
      : tone === "emerald"
        ? "text-[color:var(--emerald-muted)]"
        : "text-foreground";
  return (
    <div className="rounded-xl border border-[color:var(--gold)]/15 bg-[color:var(--surface)]/40 p-4">
      <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</div>
      <div className={`mt-1 font-serif text-xl ${color}`}>{value}</div>
    </div>
  );
}

function FeatureGrid() {
  const items = [
    {
      title: "Holistic intake",
      body: "Eight calm steps capture income, expenses, assets, debts, insurance, and goals — never a wall of inputs.",
    },
    {
      title: "Rules-based engine",
      body: "Net worth, savings rate, DTI, emergency runway, allocation drift, insurance gaps, and goal funding — calculated client-side.",
    },
    {
      title: "Advisor-grade report",
      body: "A composite Wealth Score, allocation comparison, cashflow flow, goal projections, and a prioritized action plan.",
    },
  ];
  return (
    <div className="mx-auto max-w-7xl px-6 py-20">
      <div className="mb-12 max-w-2xl">
        <div className="text-[10px] uppercase tracking-[0.28em] text-[color:var(--gold)]">The Method</div>
        <h2 className="mt-3 font-serif text-4xl text-foreground">Built like a private client engagement.</h2>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {items.map((it, i) => (
          <div key={it.title} className="glass-card p-7">
            <div className="font-serif text-3xl gold-text">0{i + 1}</div>
            <div className="mt-4 font-serif text-xl">{it.title}</div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{it.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function HowItWorks() {
  const steps = [
    { n: "I", t: "Share your picture", d: "A guided 8-step intake captures the full financial portrait." },
    { n: "II", t: "Engine analyzes", d: "Twenty-plus signals are computed against advisor benchmarks." },
    { n: "III", t: "Receive the plan", d: "A polished, prioritized report you can print or share." },
  ];
  return (
    <div className="border-y border-[color:var(--gold)]/10 bg-[color:var(--surface)]/30">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-20 md:grid-cols-3">
        {steps.map((s) => (
          <div key={s.n} className="flex gap-5">
            <div className="font-serif text-4xl gold-text">{s.n}</div>
            <div>
              <div className="font-serif text-xl">{s.t}</div>
              <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FinalCTA({ onStart, onSample }: { onStart: () => void; onSample: () => void }) {
  return (
    <div className="mx-auto max-w-5xl px-6 py-24 text-center">
      <h2 className="font-serif text-4xl text-foreground sm:text-5xl">Your plan, in twelve minutes.</h2>
      <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
        No sign-up. Your data stays in your browser. Begin with the sample report or build your own.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <GoldButton onClick={onStart}>Start My Financial Plan</GoldButton>
        <GoldButton variant="outline" onClick={onSample}>View Sample Report</GoldButton>
      </div>
      <div className="hairline mx-auto mt-16 w-1/2" />
      <div className="mt-6 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">WealthCompass · Private Planning</div>
    </div>
  );
}
