import { DAY_NAMES, formatHourLabel, hoursFor } from "@/lib/salon";
import { cn } from "@/lib/utils";

type Row = { label: string; value: string };

function rows(compact: boolean): Row[] {
  const all = DAY_NAMES.map((name, day) => {
    const h = hoursFor(day);
    return { label: name, value: h ? `${formatHourLabel(h.open)} – ${formatHourLabel(h.close)}` : "Closed" };
  });
  // Week starts on Monday; Sunday goes last.
  const ordered = [...all.slice(1), ...all.slice(0, 1)];
  if (!compact) return ordered;
  const grouped: Row[] = [];
  let start = 0;
  for (let i = 1; i <= ordered.length; i++) {
    const first = ordered[start];
    const current = ordered[i];
    const prev = ordered[i - 1];
    if (!first || !prev) continue;
    if (!current || current.value !== first.value) {
      grouped.push({
        label: start === i - 1 ? first.label.slice(0, 3) : `${first.label.slice(0, 3)} – ${prev.label.slice(0, 3)}`,
        value: first.value,
      });
      start = i;
    }
  }
  return grouped;
}

export function HoursList({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <dl className={cn("space-y-2", className)}>
      {rows(compact).map((row) => (
        <div key={row.label} className="flex justify-between gap-4">
          <dt>{row.label}</dt>
          <dd className="text-right tabular-nums">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
