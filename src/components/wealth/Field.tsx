import type { InputHTMLAttributes, ReactNode } from "react";

export function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-2 ${className}`}>
      <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted-foreground/80">{hint}</span>}
    </label>
  );
}

export function TextInput({ className = "", ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...rest}
      className={`w-full rounded-lg border border-[color:var(--gold)]/20 bg-[color:var(--surface)]/60 px-4 py-3 text-foreground placeholder:text-muted-foreground/60 outline-none transition-all focus:border-[color:var(--gold)]/60 focus:bg-[color:var(--surface)] focus:ring-2 focus:ring-[color:var(--gold)]/20 ${className}`}
    />
  );
}

export function MoneyInput({
  value,
  onChange,
  placeholder,
  className = "",
}: {
  value: number;
  onChange: (n: number) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
        $
      </span>
      <input
        type="number"
        inputMode="decimal"
        min={0}
        value={value === 0 ? "" : value}
        placeholder={placeholder ?? "0"}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="w-full rounded-lg border border-[color:var(--gold)]/20 bg-[color:var(--surface)]/60 py-3 pl-8 pr-4 text-foreground outline-none transition-all focus:border-[color:var(--gold)]/60 focus:bg-[color:var(--surface)] focus:ring-2 focus:ring-[color:var(--gold)]/20"
      />
    </div>
  );
}
