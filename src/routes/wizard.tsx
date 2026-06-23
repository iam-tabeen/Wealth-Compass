import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/wealth/PageShell";
import { Stepper } from "@/components/wealth/Stepper";
import { GoldButton } from "@/components/wealth/GoldButton";
import { Field, MoneyInput, TextInput } from "@/components/wealth/Field";
import { RiskSlider } from "@/components/wealth/RiskSlider";
import { useWizardData, wizardStore } from "@/lib/wealth/store";
import { demoData } from "@/lib/wealth/defaults";
import type {
  Goal,
  GoalCategory,
  GoalPriority,
  InvestmentKey,
  LiabilityKey,
  MaritalStatus,
  WizardData,
} from "@/lib/wealth/types";

export const Route = createFileRoute("/wizard")({
  head: () => ({
    meta: [
      { title: "Build Your Plan — WealthCompass" },
      { name: "description", content: "An eight-step guided intake that builds your private wealth report." },
      { property: "og:title", content: "Build Your Plan — WealthCompass" },
      { property: "og:description", content: "Capture your complete financial picture in eight calm steps." },
    ],
  }),
  component: WizardPage,
});

const STEPS = [
  { key: "profile", label: "Profile", note: "Tell us about you — we tailor every benchmark to your stage of life." },
  { key: "income", label: "Income", note: "Capture every reliable inflow. Growth rate shapes future projections." },
  { key: "expenses", label: "Expenses", note: "Separate fixed from flexible so we can find real savings room." },
  { key: "assets", label: "Assets", note: "Tangible wealth outside of markets — your foundation." },
  { key: "investments", label: "Investments", note: "Holdings and what you add to them each month." },
  { key: "liabilities", label: "Liabilities", note: "Outstanding obligations so we can assess your debt health." },
  { key: "insurance", label: "Insurance", note: "Coverage gaps quietly erode wealth. We benchmark each policy." },
  { key: "goals", label: "Goals", note: "What this wealth is ultimately for. Add as many as matter." },
] as const;

function WizardPage() {
  const data = useWizardData();
  const [stepIdx, setStepIdx] = useState(0);
  const navigate = useNavigate();
  const [analyzing, setAnalyzing] = useState(false);
  const step = STEPS[stepIdx];

  const update = (patch: Partial<WizardData>) => wizardStore.set((p) => ({ ...p, ...patch }));

  const next = () => {
    if (stepIdx < STEPS.length - 1) {
      setStepIdx((i) => i + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setAnalyzing(true);
      setTimeout(() => navigate({ to: "/report" }), 2400);
    }
  };
  const back = () => stepIdx > 0 && setStepIdx((i) => i - 1);

  if (analyzing) return <AnalyzingScreen />;

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-6 py-12">
        <Stepper steps={STEPS.map((s) => ({ key: s.key, label: s.label }))} current={stepIdx} onJump={setStepIdx} />

        <div className="mt-10 grid gap-10 lg:grid-cols-[260px_1fr]">
          <aside className="space-y-6">
            <div>
              <div className="text-[10px] uppercase tracking-[0.28em] text-[color:var(--gold)]">Step {stepIdx + 1} of {STEPS.length}</div>
              <h1 className="mt-2 font-serif text-4xl capitalize">{step.label}</h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.note}</p>
            </div>
            <div className="hairline" />
            <button
              onClick={() => wizardStore.replace(demoData)}
              className="text-xs uppercase tracking-[0.22em] text-muted-foreground transition-colors hover:text-[color:var(--gold)]"
            >
              Prefill with sample data →
            </button>
          </aside>

          <div key={step.key} className="glass-card p-8 animate-[count-fade_0.5s_ease-out]">
            {step.key === "profile" && <ProfileStep data={data} update={update} />}
            {step.key === "income" && <IncomeStep data={data} update={update} />}
            {step.key === "expenses" && <ExpensesStep data={data} update={update} />}
            {step.key === "assets" && <AssetsStep data={data} update={update} />}
            {step.key === "investments" && <InvestmentsStep data={data} update={update} />}
            {step.key === "liabilities" && <LiabilitiesStep data={data} update={update} />}
            {step.key === "insurance" && <InsuranceStep data={data} update={update} />}
            {step.key === "goals" && <GoalsStep data={data} update={update} />}

            <div className="mt-10 flex items-center justify-between border-t border-[color:var(--gold)]/15 pt-6">
              <GoldButton variant="ghost" onClick={back} disabled={stepIdx === 0}>
                ← Back
              </GoldButton>
              <GoldButton onClick={next}>
                {stepIdx === STEPS.length - 1 ? "Generate Report" : "Continue"}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round"/></svg>
              </GoldButton>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

/* ---------- Step components ---------- */

function ProfileStep({ data, update }: { data: WizardData; update: (p: Partial<WizardData>) => void }) {
  const p = data.profile;
  const set = (k: keyof typeof p, v: unknown) => update({ profile: { ...p, [k]: v } as typeof p });
  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full Name">
          <TextInput value={p.name} onChange={(e) => set("name", e.target.value)} placeholder="Jane Doe" />
        </Field>
        <Field label="Occupation">
          <TextInput value={p.occupation} onChange={(e) => set("occupation", e.target.value)} placeholder="Software Engineer" />
        </Field>
        <Field label="Age">
          <TextInput type="number" min={18} max={100} value={p.age} onChange={(e) => set("age", Number(e.target.value))} />
        </Field>
        <Field label="Target Retirement Age">
          <TextInput type="number" min={p.age + 1} max={100} value={p.retirementAge} onChange={(e) => set("retirementAge", Number(e.target.value))} />
        </Field>
        <Field label="Marital Status">
          <select
            value={p.maritalStatus}
            onChange={(e) => set("maritalStatus", e.target.value as MaritalStatus)}
            className="w-full rounded-lg border border-[color:var(--gold)]/20 bg-[color:var(--surface)]/60 px-4 py-3 text-foreground"
          >
            <option value="single">Single</option>
            <option value="married">Married</option>
            <option value="divorced">Divorced</option>
            <option value="widowed">Widowed</option>
          </select>
        </Field>
        <Field label="Number of Dependents">
          <TextInput type="number" min={0} max={20} value={p.dependents} onChange={(e) => set("dependents", Number(e.target.value))} />
        </Field>
        <Field label="Country">
          <TextInput value={p.country} onChange={(e) => set("country", e.target.value)} />
        </Field>
        <Field label="Currency">
          <select
            value={p.currency}
            onChange={(e) => set("currency", e.target.value)}
            className="w-full rounded-lg border border-[color:var(--gold)]/20 bg-[color:var(--surface)]/60 px-4 py-3 text-foreground"
          >
            {["USD", "EUR", "GBP", "INR", "AED", "SGD", "AUD", "CAD"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
      </div>
      <div>
        <div className="mb-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">Risk Tolerance</div>
        <RiskSlider value={p.riskTolerance} onChange={(v) => set("riskTolerance", v)} />
      </div>
    </div>
  );
}

function IncomeStep({ data, update }: { data: WizardData; update: (p: Partial<WizardData>) => void }) {
  const inc = data.income;
  const set = (k: keyof typeof inc, v: number) => update({ income: { ...inc, [k]: v } });
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Monthly Salary / Business Income">
        <MoneyInput value={inc.salary} onChange={(v) => set("salary", v)} />
      </Field>
      <Field label="Monthly Rental Income">
        <MoneyInput value={inc.rental} onChange={(v) => set("rental", v)} />
      </Field>
      <Field label="Other Income (bonus, dividends, royalties)">
        <MoneyInput value={inc.other} onChange={(v) => set("other", v)} />
      </Field>
      <Field label="Expected Annual Income Growth %" hint="Used in goal projections.">
        <TextInput type="number" step="0.1" value={inc.growthPct} onChange={(e) => set("growthPct", Number(e.target.value))} />
      </Field>
    </div>
  );
}

function ExpensesStep({ data, update }: { data: WizardData; update: (p: Partial<WizardData>) => void }) {
  const ex = data.expenses;
  const set = (k: keyof typeof ex, v: number) => update({ expenses: { ...ex, [k]: v } });
  return (
    <div className="space-y-8">
      <Group title="Fixed">
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Housing (rent / mortgage)"><MoneyInput value={ex.housing} onChange={(v) => set("housing", v)} /></Field>
          <Field label="Utilities"><MoneyInput value={ex.utilities} onChange={(v) => set("utilities", v)} /></Field>
          <Field label="Insurance Premiums"><MoneyInput value={ex.insurancePremiums} onChange={(v) => set("insurancePremiums", v)} /></Field>
        </div>
      </Group>
      <Group title="Variable">
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Food & Groceries"><MoneyInput value={ex.food} onChange={(v) => set("food", v)} /></Field>
          <Field label="Transport"><MoneyInput value={ex.transport} onChange={(v) => set("transport", v)} /></Field>
          <Field label="Entertainment"><MoneyInput value={ex.entertainment} onChange={(v) => set("entertainment", v)} /></Field>
        </div>
      </Group>
      <Group title="Discretionary">
        <Field label="Other Discretionary"><MoneyInput value={ex.discretionary} onChange={(v) => set("discretionary", v)} /></Field>
      </Group>
    </div>
  );
}

function AssetsStep({ data, update }: { data: WizardData; update: (p: Partial<WizardData>) => void }) {
  const a = data.assets;
  const set = (k: keyof typeof a, v: number) => update({ assets: { ...a, [k]: v } });
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Cash & Bank Balances"><MoneyInput value={a.cash} onChange={(v) => set("cash", v)} /></Field>
      <Field label="Real Estate Value"><MoneyInput value={a.realEstate} onChange={(v) => set("realEstate", v)} /></Field>
      <Field label="Vehicles"><MoneyInput value={a.vehicles} onChange={(v) => set("vehicles", v)} /></Field>
      <Field label="Business Equity"><MoneyInput value={a.business} onChange={(v) => set("business", v)} /></Field>
      <Field label="Gold / Jewelry / Valuables" className="sm:col-span-2"><MoneyInput value={a.valuables} onChange={(v) => set("valuables", v)} /></Field>
    </div>
  );
}

const INVESTMENT_META: { key: InvestmentKey; label: string }[] = [
  { key: "stocks", label: "Stocks / Equities" },
  { key: "mutualFunds", label: "Mutual Funds / ETFs" },
  { key: "bonds", label: "Bonds / Fixed Income" },
  { key: "retirement", label: "Retirement / Pension" },
  { key: "crypto", label: "Crypto" },
  { key: "commodities", label: "Gold / Commodities" },
];

function InvestmentsStep({ data, update }: { data: WizardData; update: (p: Partial<WizardData>) => void }) {
  const inv = data.investments;
  const set = (k: InvestmentKey, field: "value" | "monthly", v: number) =>
    update({ investments: { ...inv, [k]: { ...inv[k], [field]: v } } });
  return (
    <div className="space-y-4">
      {INVESTMENT_META.map((m) => (
        <div key={m.key} className="grid grid-cols-1 items-end gap-4 rounded-xl border border-[color:var(--gold)]/15 bg-[color:var(--surface)]/30 p-4 sm:grid-cols-[1.4fr_1fr_1fr]">
          <div className="font-serif text-lg text-foreground">{m.label}</div>
          <Field label="Current Value"><MoneyInput value={inv[m.key].value} onChange={(v) => set(m.key, "value", v)} /></Field>
          <Field label="Monthly Contribution"><MoneyInput value={inv[m.key].monthly} onChange={(v) => set(m.key, "monthly", v)} /></Field>
        </div>
      ))}
    </div>
  );
}

const LIABILITY_META: { key: LiabilityKey; label: string }[] = [
  { key: "mortgage", label: "Mortgage" },
  { key: "carLoan", label: "Car Loan" },
  { key: "personalLoan", label: "Personal Loan" },
  { key: "creditCard", label: "Credit Card" },
  { key: "other", label: "Other" },
];

function LiabilitiesStep({ data, update }: { data: WizardData; update: (p: Partial<WizardData>) => void }) {
  const li = data.liabilities;
  const set = (k: LiabilityKey, field: "balance" | "rate" | "monthly", v: number) =>
    update({ liabilities: { ...li, [k]: { ...li[k], [field]: v } } });
  return (
    <div className="space-y-4">
      {LIABILITY_META.map((m) => (
        <div key={m.key} className="grid grid-cols-1 items-end gap-4 rounded-xl border border-[color:var(--gold)]/15 bg-[color:var(--surface)]/30 p-4 sm:grid-cols-[1fr_1fr_0.8fr_1fr]">
          <div className="font-serif text-lg text-foreground">{m.label}</div>
          <Field label="Outstanding Balance"><MoneyInput value={li[m.key].balance} onChange={(v) => set(m.key, "balance", v)} /></Field>
          <Field label="Interest %">
            <TextInput type="number" step="0.1" value={li[m.key].rate || ""} placeholder="0" onChange={(e) => set(m.key, "rate", Number(e.target.value))} />
          </Field>
          <Field label="Monthly Payment"><MoneyInput value={li[m.key].monthly} onChange={(v) => set(m.key, "monthly", v)} /></Field>
        </div>
      ))}
    </div>
  );
}

function InsuranceStep({ data, update }: { data: WizardData; update: (p: Partial<WizardData>) => void }) {
  const ins = data.insurance;
  const types: { key: keyof typeof ins; label: string }[] = [
    { key: "life", label: "Life Insurance" },
    { key: "health", label: "Health Insurance" },
    { key: "property", label: "Property Insurance" },
    { key: "disability", label: "Disability Insurance" },
  ];
  const setHas = (k: keyof typeof ins, has: boolean) =>
    update({ insurance: { ...ins, [k]: { ...ins[k], has } } });
  const setNum = (k: keyof typeof ins, field: "coverage" | "premium", v: number) =>
    update({ insurance: { ...ins, [k]: { ...ins[k], [field]: v } } });
  return (
    <div className="space-y-4">
      {types.map((t) => {
        const p = ins[t.key];
        return (
          <div key={t.key} className="rounded-xl border border-[color:var(--gold)]/15 bg-[color:var(--surface)]/30 p-5">
            <div className="flex items-center justify-between">
              <div className="font-serif text-lg">{t.label}</div>
              <div className="flex rounded-full border border-[color:var(--gold)]/25 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setHas(t.key, true)}
                  className={`rounded-full px-4 py-1.5 uppercase tracking-wider transition-colors ${p.has ? "bg-[color:var(--gold)]/20 text-[color:var(--gold)]" : "text-muted-foreground"}`}
                >
                  Have it
                </button>
                <button
                  type="button"
                  onClick={() => setHas(t.key, false)}
                  className={`rounded-full px-4 py-1.5 uppercase tracking-wider transition-colors ${!p.has ? "bg-[color:var(--rust)]/15 text-[color:var(--rust)]" : "text-muted-foreground"}`}
                >
                  None
                </button>
              </div>
            </div>
            {p.has && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Coverage Amount"><MoneyInput value={p.coverage} onChange={(v) => setNum(t.key, "coverage", v)} /></Field>
                <Field label="Monthly Premium"><MoneyInput value={p.premium} onChange={(v) => setNum(t.key, "premium", v)} /></Field>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function GoalsStep({ data, update }: { data: WizardData; update: (p: Partial<WizardData>) => void }) {
  const goals = data.goals;
  const setGoals = (g: Goal[]) => update({ goals: g });
  const add = () =>
    setGoals([
      ...goals,
      {
        id: `g-${Date.now()}`,
        name: "",
        category: "custom",
        targetAmount: 0,
        targetDate: new Date(new Date().setFullYear(new Date().getFullYear() + 10)).toISOString().slice(0, 10),
        priority: "medium",
        currentSaved: 0,
        monthlyContribution: 0,
      },
    ]);
  const patch = (i: number, p: Partial<Goal>) => setGoals(goals.map((g, idx) => (idx === i ? { ...g, ...p } : g)));
  const remove = (i: number) => setGoals(goals.filter((_, idx) => idx !== i));

  return (
    <div className="space-y-4">
      {goals.length === 0 && (
        <div className="rounded-xl border border-dashed border-[color:var(--gold)]/25 p-10 text-center text-muted-foreground">
          No goals added yet. Add what this wealth is ultimately for.
        </div>
      )}
      {goals.map((g, i) => (
        <div key={g.id} className="rounded-xl border border-[color:var(--gold)]/15 bg-[color:var(--surface)]/30 p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="font-serif text-lg text-[color:var(--gold)]">Goal {i + 1}</div>
            <button onClick={() => remove(i)} className="text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-[color:var(--rust)]">
              Remove
            </button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Goal Name">
              <TextInput value={g.name} onChange={(e) => patch(i, { name: e.target.value })} placeholder="Retirement, Home, …" />
            </Field>
            <Field label="Category">
              <select
                value={g.category}
                onChange={(e) => patch(i, { category: e.target.value as GoalCategory })}
                className="w-full rounded-lg border border-[color:var(--gold)]/20 bg-[color:var(--surface)]/60 px-4 py-3 text-foreground"
              >
                <option value="retirement">Retirement</option>
                <option value="education">Education</option>
                <option value="home">Home</option>
                <option value="custom">Custom</option>
              </select>
            </Field>
            <Field label="Target Amount"><MoneyInput value={g.targetAmount} onChange={(v) => patch(i, { targetAmount: v })} /></Field>
            <Field label="Target Date">
              <TextInput type="date" value={g.targetDate} onChange={(e) => patch(i, { targetDate: e.target.value })} />
            </Field>
            <Field label="Currently Saved"><MoneyInput value={g.currentSaved ?? 0} onChange={(v) => patch(i, { currentSaved: v })} /></Field>
            <Field label="Monthly Contribution"><MoneyInput value={g.monthlyContribution ?? 0} onChange={(v) => patch(i, { monthlyContribution: v })} /></Field>
            <Field label="Priority" className="sm:col-span-2">
              <div className="flex gap-2">
                {(["high", "medium", "low"] as GoalPriority[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => patch(i, { priority: p })}
                    className={`flex-1 rounded-full border px-4 py-2 text-xs uppercase tracking-[0.18em] transition-colors ${
                      g.priority === p
                        ? "border-[color:var(--gold)]/60 bg-[color:var(--gold)]/15 text-[color:var(--gold)]"
                        : "border-[color:var(--gold)]/15 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </Field>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={add}
        className="w-full rounded-xl border border-dashed border-[color:var(--gold)]/40 bg-transparent py-4 text-sm uppercase tracking-[0.22em] text-[color:var(--gold)] transition-colors hover:bg-[color:var(--gold)]/10"
      >
        + Add Goal
      </button>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-3 text-xs uppercase tracking-[0.2em] text-[color:var(--gold)]">{title}</div>
      {children}
    </div>
  );
}

function AnalyzingScreen() {
  return (
    <PageShell hideNav>
      <div className="grid min-h-screen place-items-center px-6">
        <div className="w-full max-w-lg text-center">
          <div className="mb-10 inline-flex h-20 w-20 items-center justify-center rounded-full border border-[color:var(--gold)]/40">
            <span className="relative grid h-12 w-12 place-items-center rounded-full border border-[color:var(--gold)]/30">
              <span className="absolute inset-0 animate-ping rounded-full bg-[color:var(--gold)]/20" />
              <span className="h-3 w-3 rounded-full bg-[color:var(--gold)]" />
            </span>
          </div>
          <h1 className="font-serif text-3xl text-foreground">Analyzing your finances</h1>
          <p className="mt-3 text-sm text-muted-foreground">Running 20+ advisor benchmarks across your portrait…</p>

          <div className="mt-10 space-y-3 text-left">
            {[
              "Reconciling assets and liabilities",
              "Stress-testing cashflow and savings rate",
              "Comparing allocation to your risk profile",
              "Projecting goal funding at 7% return",
              "Drafting prioritized recommendations",
            ].map((t, i) => (
              <AnalysisLine key={t} text={t} delay={i * 380} />
            ))}
          </div>

          <div className="hairline mx-auto mt-12 w-3/5" />
          <ProgressBar />
        </div>
      </div>
    </PageShell>
  );
}

function AnalysisLine({ text, delay }: { text: string; delay: number }) {
  return (
    <div
      className="flex items-center gap-3 text-sm text-foreground/85 opacity-0"
      style={{ animation: `count-fade 0.5s ease-out ${delay}ms forwards` }}
    >
      <span className="grid h-5 w-5 place-items-center rounded-full border border-[color:var(--emerald-muted)]/40 text-[color:var(--emerald-muted)]">✓</span>
      {text}
    </div>
  );
}

function ProgressBar() {
  return (
    <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-[color:var(--surface)]">
      <div
        className="h-full rounded-full bg-gradient-to-r from-[color:var(--gold)]/40 via-[color:var(--gold)] to-[color:var(--gold-soft)]"
        style={{ animation: "wc-progress 2.2s ease-out forwards", width: "0%" }}
      />
      <style>{`@keyframes wc-progress { from { width: 0% } to { width: 100% } }`}</style>
    </div>
  );
}
