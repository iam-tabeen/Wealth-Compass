import type { RiskTolerance } from "@/lib/wealth/types";

const options: { value: RiskTolerance; label: string; description: string }[] = [
  { value: "conservative", label: "Conservative", description: "Capital preservation first" },
  { value: "moderate", label: "Moderate", description: "Balanced growth and stability" },
  { value: "aggressive", label: "Aggressive", description: "Maximize long-term growth" },
];

export function RiskSlider({
  value,
  onChange,
}: {
  value: RiskTolerance;
  onChange: (v: RiskTolerance) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`group relative overflow-hidden rounded-2xl border p-5 text-left transition-all ${
              active
                ? "border-[color:var(--gold)]/70 bg-[color:var(--gold)]/10 shadow-[0_10px_40px_-15px_oklch(0.78_0.13_85/0.7)]"
                : "border-[color:var(--gold)]/15 bg-[color:var(--surface)]/40 hover:border-[color:var(--gold)]/40"
            }`}
          >
            <div className="mb-3 flex items-center gap-1.5">
              {[0, 1, 2].map((bar) => {
                const filled =
                  (o.value === "conservative" && bar === 0) ||
                  (o.value === "moderate" && bar <= 1) ||
                  o.value === "aggressive";
                return (
                  <span
                    key={bar}
                    className={`h-1.5 w-7 rounded-full ${filled ? "bg-[color:var(--gold)]" : "bg-[color:var(--gold)]/15"}`}
                  />
                );
              })}
            </div>
            <div className={`font-serif text-lg ${active ? "text-[color:var(--gold)]" : "text-foreground"}`}>
              {o.label}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">{o.description}</div>
          </button>
        );
      })}
    </div>
  );
}
