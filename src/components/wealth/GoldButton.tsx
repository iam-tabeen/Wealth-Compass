import { forwardRef, type ButtonHTMLAttributes } from "react";

type Variant = "primary" | "ghost" | "outline";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export const GoldButton = forwardRef<HTMLButtonElement, Props>(function GoldButton(
  { variant = "primary", className = "", ...rest },
  ref,
) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium tracking-wide transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[color:var(--gold)]/50 disabled:opacity-40 disabled:cursor-not-allowed";
  const styles: Record<Variant, string> = {
    primary:
      "bg-gradient-to-b from-[color:var(--gold-soft)] to-[color:var(--gold)] text-[color:var(--background)] shadow-[0_10px_30px_-10px_oklch(0.78_0.13_85/0.6)] hover:shadow-[0_14px_40px_-10px_oklch(0.78_0.13_85/0.8)]",
    ghost:
      "text-foreground/80 hover:text-foreground border border-transparent hover:border-[color:var(--gold)]/30",
    outline:
      "border border-[color:var(--gold)]/40 text-[color:var(--gold)] hover:bg-[color:var(--gold)]/10",
  };
  return <button ref={ref} className={`${base} ${styles[variant]} ${className}`} {...rest} />;
});
