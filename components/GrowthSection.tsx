"use client";

import { useState } from "react";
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
  const [monthId, setMonthId] = useState<MonthId>("august");
  const kpi = monthKpi(monthId);
  const previous = MONTHS[MONTHS.findIndex((m) => m.id === monthId) - 1];
  const growth = (pct: number | null) =>
    pct === null ? "первый месяц наблюдения" : `${signedPct(pct)} ${previous.toLabel}`;

  return (
    <Section
      id="growth"
      title="Поток почти удвоился за лето"
      lead={`С июня по август тёплых контактов стало больше в ${num(contactsGrowthTimes)} раза, горячих заявок в ${num(hotGrowthTimes)} раза.`}
    >
      <SegmentedControl legend="Месяц" options={MONTHS} value={monthId} onChange={setMonthId} />

      <dl aria-live="polite" className="grid gap-4 sm:grid-cols-3">
        <Kpi label="Тёплых контактов в день" value={num(kpi.contactsPerDay)} note={growth(kpi.contactsGrowthPct)} />
        <Kpi label="Горячих заявок в день" value={num(kpi.hotPerDay)} note={growth(kpi.hotGrowthPct)} />
        <Kpi label="Контактов на одну горячую заявку" value={num(kpi.contactsPerHot)} note="чем меньше, тем теплее поток" />
      </dl>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <h3 className="font-medium">Тёплые контакты в день</h3>
          <MonthlyBars metric="contactsPerDay" selected={monthId} label="Тёплые контакты в день по месяцам" />
        </Card>
        <Card>
          <h3 className="font-medium">Горячие заявки в день</h3>
          <MonthlyBars metric="hotPerDay" selected={monthId} label="Горячие заявки в день по месяцам" />
        </Card>
      </div>

      <Card>
        <h3 className="font-medium">В дни запуска нагрузка кратно выше, пик обычно длится {LAUNCH.peakDays} дня</h3>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          {LAUNCH_FACTS.map((fact) => (
            <div key={fact.label} className="flex items-baseline gap-3 sm:flex-col-reverse sm:gap-1">
              <dt className="order-2 text-sm text-muted sm:order-none">{fact.label}</dt>
              <dd className="w-14 shrink-0 text-2xl font-semibold tracking-tight">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </Section>
  );
}

function Kpi({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <Card className="flex flex-col">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-4xl font-semibold tracking-tight sm:text-5xl">{value}</dd>
      <dd className="mt-2 text-sm text-muted">{note}</dd>
    </Card>
  );
}
