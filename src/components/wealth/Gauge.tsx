import { useEffect, useState } from "react";

export function Gauge({ score, size = 260 }: { score: number; size?: number }) {
  const [animated, setAnimated] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setAnimated(score), 80);
    return () => clearTimeout(t);
  }, [score]);

  const stroke = 14;
  const radius = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * radius;
  const arcLength = circ * 0.75;
  const dashOffset = arcLength * (1 - animated / 100);
  const strokeColor =
    score >= 75 ? "oklch(0.68 0.11 160)" : score >= 50 ? "oklch(0.78 0.13 85)" : "oklch(0.7 0.14 50)";
  const numColor =
    score >= 75 ? "oklch(0.85 0.1 160)" : score >= 50 ? "oklch(0.85 0.1 85)" : "oklch(0.78 0.13 50)";

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-[135deg]">
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="oklch(0.3 0.02 250)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${arcLength} ${circ}`}
        />
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${arcLength} ${circ}`}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 1.6s cubic-bezier(.2,.7,.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground">Wealth Score</div>
        <div className="font-serif text-6xl" style={{ color: numColor }}>
          {Math.round(animated)}
        </div>
        <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">/ 100</div>
      </div>
    </div>
  );
}
