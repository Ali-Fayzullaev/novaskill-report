import { MONTHS, type MonthId } from "@/lib/data";

type Props = {
  metric: "contactsPerDay" | "hotPerDay";
  selected: MonthId;
  onChange: (value: MonthId) => void;
  label: string;
};

export function MonthlyBars({ metric, selected, label, onChange }: Props) {
  const max = Math.max(...MONTHS.map((m) => m[metric]));
  return (
    <div className="month-plot">
      <h3>{label}</h3>
      <div className="columns">
        {MONTHS.map((m, i) => (
          <button key={m.id} aria-pressed={selected === m.id} onClick={() => onChange(m.id)}>
            <span
              className="column"
              style={{ height: (m[metric] / max) * 74 + "%", animationDelay: i * 90 + "ms" }}
            >
              <strong>{m[metric]}</strong>
            </span>
            {m.label}
          </button>
        ))}
      </div>
    </div>
  );
}
