"use client";

import { Counter } from "./ui/Counter";
import { useReport } from "./ReportState";
import { MonthlyBars } from "@/components/charts/MonthlyBars";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { contactsGrowthTimes, hotGrowthTimes, monthKpi } from "@/lib/calc";
import { LAUNCH, MONTHS, type MonthId } from "@/lib/data";
import { num, signedPct } from "@/lib/format";

const LAUNCH_FACTS = [
  { value: LAUNCH.avgContacts, label: "контактов в среднем за день запуска" },
  { value: LAUNCH.maxContacts, label: "контактов в максимальный пик" },
  { value: LAUNCH.maxHot, label: "горячих заявок в пиковый день" },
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
    <Section
      id="growth"
      title="Поток почти удвоился за лето"
      lead={`С июня по август тёплых контактов стало в ${num(contactsGrowthTimes)} раза больше, а число горячих заявок выросло в ${num(hotGrowthTimes)} раза.`}
      control={<SegmentedControl legend="Месяц" options={MONTHS} value={monthId} onChange={setMonthId} />}
    >
      <Card className="growth-panel">
        <dl className="monthly" aria-live="polite">
          <Kpi
            label="Тёплых контактов в день"
            value={num(kpi.contactsPerDay)}
            note={growth(kpi.contactsGrowthPct)}
          />
          <Kpi label="Горячих заявок в день" value={num(kpi.hotPerDay)} note={growth(kpi.hotGrowthPct)} />
          <Kpi label="Контактов на горячую заявку" value={num(kpi.contactsPerHot)} />
        </dl>
        <MonthlyBars
          metric="contactsPerDay"
          selected={monthId}
          onChange={setMonthId}
          label="Тёплые контакты в день"
        />
        <MonthlyBars
          metric="hotPerDay"
          selected={monthId}
          onChange={setMonthId}
          label="Горячие заявки в день"
        />
      </Card>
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
    </Section>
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
