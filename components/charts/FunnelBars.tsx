import type { FunnelStage } from "@/lib/data";

export function FunnelBars({ stages, label }: { stages: FunnelStage[]; label: string }) {
  return (
    <ol className="funnel-bars" aria-label={label}>
      {stages.map(({ label, value }, i) => (
        <li key={i}>
          <div>
            <span>{label}</span>
            {i > 0 && <small>−{stages[i - 1].value - value}</small>}
            <strong key={value} className="changed">
              {value}
            </strong>
          </div>
          <div className="meter">
            <i style={{ width: value + "%" }} />
          </div>
        </li>
      ))}
    </ol>
  );
}
