interface Segment {
  label: string;
  value: number;
  color: string;
}

export function Donut({ segments, size = 200, label }: { segments: Segment[]; size?: number; label?: string }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const radius = size / 2 - 14;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * radius;
  let offset = 0;
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={cx} cy={cy} r={radius} fill="none" stroke="oklch(0.3 0.02 250)" strokeWidth={14} />
          {segments.map((s, i) => {
            const len = (s.value / total) * circ;
            const el = (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                stroke={s.color}
                strokeWidth={14}
                strokeDasharray={`${len} ${circ - len}`}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
                style={{ transition: "stroke-dasharray 1.2s ease" }}
              />
            );
            offset += len;
            return el;
          })}
        </svg>
        {label && (
          <div className="absolute inset-0 grid place-items-center text-center">
            <span className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">{label}</span>
          </div>
        )}
      </div>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
            <span className="text-muted-foreground">{s.label}</span>
            <span className="ml-auto tabular-nums text-foreground/90">{s.value.toFixed(0)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
