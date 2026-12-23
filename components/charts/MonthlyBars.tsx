import { MONTHS, type MonthId } from "@/lib/data";

export function MonthlyBars({
  selected,
  onChange,
}: {
  selected: MonthId;
  onChange: (month: MonthId) => void;
}) {
  const max = Math.max(...MONTHS.map((m) => m.contactsPerDay));
  return (
    <div className="bar-labels" role="group" aria-label="Тёплые контакты в день">
      {MONTHS.map((m) => (
        <button key={m.id} aria-pressed={selected === m.id} onClick={() => onChange(m.id)}>
          <strong
            style={
              {
                bottom: (100 * m.contactsPerDay) / max + "%",
                "--h": (40 * m.contactsPerDay) / max + "cqw",
              } as React.CSSProperties
            }
          >
            {m.contactsPerDay}
          </strong>
          <span>{m.label}</span>
        </button>
      ))}
      <p>Тёплые контакты в день</p>
    </div>
  );
}
