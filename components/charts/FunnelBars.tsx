import type { FunnelStage } from "@/lib/data";

export function FunnelBars({
  stages,
  label,
  selected,
  select,
}: {
  selected: number;
  select: (index: number) => void;
  stages: FunnelStage[];
  label: string;
}) {
  return (
    <div>
      <p className="stage-hint">Выберите этап, чтобы увидеть конверсию</p>
      <ol className="funnel-bars" aria-label={label}>
        {stages.map(({ label, value }, i) => (
          <li key={i}>
            <button aria-pressed={selected === i} onClick={() => select(i)}>
              <span>{label}</span>
              {i > 0 && <small>−{stages[i - 1].value - value}</small>}
              <strong key={value} className="changed">
                {value}
              </strong>
            </button>
            <div className="meter">
              <i style={{ width: value + "%" }} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
