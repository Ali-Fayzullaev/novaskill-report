"use client";

import { Counter } from "./ui/Counter";
import { useReport } from "./ReportState";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { contactsGrowthTimes, hotGrowthTimes, monthKpi } from "@/lib/calc";
import { LAUNCH, MONTHS, type MonthId } from "@/lib/data";
import { num, signedPct } from "@/lib/format";

const LAUNCH_FACTS = [
  { value: LAUNCH.avgContacts, label: "контактов в среднем" },
  { value: LAUNCH.maxContacts, label: "контактов на пике" },
  { value: LAUNCH.maxHot, label: "горячих заявок на пике" },
];

export function GrowthSection() {
  const {
    state: { month: monthId },
    update,
  } = useReport();
  const setMonthId = (month: MonthId) => update({ month });
  const kpi = monthKpi(monthId);
  const previous = MONTHS[MONTHS.findIndex((m) => m.id === monthId) - 1];
  const growth = (pct: number | null) =>
    pct === null ? "первый месяц наблюдения" : `${signedPct(pct)} ${previous.toLabel}`;

  return (
    <section id="growth-section" className="moment" aria-labelledby="growth">
      <div className="wrap">
        <div className="growth-copy">
          <p className="eyebrow">01 / Динамика обращений</p>
          <h2 id="growth">
            Поток вырос <em>в {num(contactsGrowthTimes)} раза</em>
          </h2>
          <p className="summary">
            С июня по август тёплых контактов стало почти вдвое больше. Число горячих заявок выросло в{" "}
            {num(hotGrowthTimes)} раза.
          </p>
          <SegmentedControl legend="Месяц" options={MONTHS} value={monthId} onChange={setMonthId} />
          <div className="growth-panel">
            <dl className="monthly" aria-live="polite">
              <Kpi
                label="Тёплых контактов в день"
                value={num(kpi.contactsPerDay)}
                note={growth(kpi.contactsGrowthPct)}
              />
              <Kpi label="Горячих заявок в день" value={num(kpi.hotPerDay)} note={growth(kpi.hotGrowthPct)} />
              <Kpi label="Контактов на горячую заявку" value={num(kpi.contactsPerHot)} />
            </dl>
          </div>
        </div>
        <div className="launch reveal">
          <h3>
            В дни запуска <small>Пик длится около {LAUNCH.peakDays} дней</small>
          </h3>
          {LAUNCH_FACTS.map((fact) => (
            <p key={fact.label}>
              <strong>
                <Counter value={fact.value} />
              </strong>
              {fact.label}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

function Kpi({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <strong className="changed" key={value}>
          <Counter value={value} />
        </strong>{" "}
        {note && <small>{note}</small>}
      </dd>
    </div>
  );
}
