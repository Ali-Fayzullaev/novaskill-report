"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  BALANCE_MAX_HOURS,
  BALANCE_MIN_HOURS,
  contractorLoad,
  launchTimes,
  loadPerManager,
  loadStatus,
  staffing,
  type LoadStatus,
} from "@/lib/calc";
import { CONTRACTOR, SLIDER, STAFFING } from "@/lib/data";
import { fixed, num, plural } from "@/lib/format";

const { workHoursPerDay, usefulHoursPerShift, daysPerWeek, maxShiftsPerWeek, baseShiftsPerWeek } = STAFFING;

const VALUES = Array.from({ length: SLIDER.max - SLIDER.min + 1 }, (_, i) => SLIDER.min + i);

const STATUS_TEXT: Record<LoadStatus, string> = {
  deficit: "Команда не успевает: на человека приходится больше полезных часов, чем есть в смене.",
  balance: "Команда справляется с обычным днём без большого простоя.",
  reserve: "Людей больше, чем нужно для обычного дня.",
};

const FORMULAS = [
  {
    label: "В смене",
    formula: `${workHoursPerDay} ч / ${usefulHoursPerShift} ч = ${num(staffing.inShiftExact, 2)}`,
    result: `${staffing.inShift}`,
  },
  {
    label: "Смен в неделю по объёму работы",
    formula: `${workHoursPerDay} ч × ${daysPerWeek} дней / ${usefulHoursPerShift} ч`,
    result: `${staffing.shiftsPerWeek}`,
  },
  {
    label: `Минимум по часам, ${maxShiftsPerWeek} смен на человека`,
    formula: `${staffing.shiftsPerWeek} / ${maxShiftsPerWeek}`,
    result: `${staffing.minStaff}`,
  },
  {
    label: "Базовый штат, график 5/2",
    formula: `${staffing.shiftsPerWeek} / ${baseShiftsPerWeek} = ${num(staffing.baseStaffExact)}`,
    result: `${staffing.baseStaff}`,
  },
  {
    label: `С резервом ${STAFFING.reserveMinPct}–${STAFFING.reserveMaxPct}% на отпуска, болезни и пики`,
    formula: `${num(staffing.baseStaffExact)} × 1,${STAFFING.reserveMinPct}–1,${STAFFING.reserveMaxPct} = ${num(staffing.reserveMinExact, 2)}–${num(staffing.reserveMaxExact, 2)}`,
    result: `${staffing.reserveMin}–${staffing.reserveMax}`,
  },
];

const COMPARISON = [
  { label: "Менеджеров в смене", own: `${staffing.inShift}`, contractor: num(CONTRACTOR.avgInShift) },
  {
    label: "Нагрузка на человека",
    own: `${fixed(loadPerManager(staffing.inShift))} ч`,
    contractor: `${fixed(contractorLoad)} ч`,
  },
  {
    label: "Человек в штате",
    own: `${staffing.baseStaff}, с резервом ${staffing.reserveMin}–${staffing.reserveMax}`,
    contractor: `${CONTRACTOR.managers}`,
  },
];

export function StaffingSection() {
  const [managers, setManagers] = useState<number>(staffing.inShift);
  const load = loadPerManager(managers);
  const status = loadStatus(load);
  const managersText = `${managers} ${plural(managers, ["менеджер", "менеджера", "менеджеров"])}`;
  const fill = (managers - SLIDER.min) / (SLIDER.max - SLIDER.min);

  return (
    <Section
      id="staffing"
      title={`${staffing.inShift} менеджеров в смене`}
      lead={`В обычный день нужно ${workHoursPerDay} часов работы. Один менеджер даёт ${usefulHoursPerShift} полезных часов за смену. Измените состав смены, чтобы проверить нагрузку.`}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="simulator">
          <label htmlFor="managers" className="flex items-baseline justify-between gap-4">
            <span className="font-medium">Менеджеров в смене</span>
            <span className="text-3xl font-semibold tracking-tight">{managers}</span>
          </label>
          <div className="people" aria-hidden>
            {Array.from({ length: SLIDER.max }, (_, i) => (
              <svg key={i} viewBox="0 0 24 30" className={i < managers ? "selected" : ""}>
                <circle cx="12" cy="7" r="6" />
                <path d="M2 28v-4a10 10 0 0 1 20 0v4z" />
              </svg>
            ))}
          </div>
          <input
            id="managers"
            type="range"
            className="range mt-2"
            min={SLIDER.min}
            max={SLIDER.max}
            step={1}
            value={managers}
            onChange={(e) => setManagers(Number(e.target.value))}
            aria-valuetext={managersText}
            style={{ "--fill": `calc(16px + (100% - 32px) * ${fill})` } as React.CSSProperties}
          />
          <div aria-hidden className="flex justify-between text-sm text-muted tabular-nums">
            {VALUES.map((v) => (
              <span
                key={v}
                className={`w-8 text-center ${v === managers ? "font-semibold text-accent" : ""}`}
              >
                {v}
              </span>
            ))}
          </div>

          <div aria-live="polite" className="mt-6 border-t border-line pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p>
                <span key={load} className="changed text-4xl font-semibold tracking-tight sm:text-5xl">
                  {fixed(load)} ч
                </span>{" "}
                <span className="text-muted">на человека</span>
              </p>
              <StatusBadge status={status} />
            </div>
            <p className="mt-2 text-sm text-muted tabular-nums">
              {workHoursPerDay} ч / {managers} = {fixed(load)} ч при {usefulHoursPerShift} полезных часах за
              смену
            </p>
            <p className="mt-4">{STATUS_TEXT[status]}</p>
          </div>
          <p className="mt-4 text-sm text-muted">
            Дефицит: больше {BALANCE_MAX_HOURS} ч. Баланс: {BALANCE_MIN_HOURS}–{BALANCE_MAX_HOURS} ч. Резерв:
            меньше {BALANCE_MIN_HOURS} ч.
          </p>
        </Card>

        <Card>
          <h3 className="font-medium">Штат для базовой смены</h3>
          <dl className="mt-2 divide-y divide-line">
            {FORMULAS.map((row) => (
              <div key={row.label} className="grid grid-cols-[1fr_auto] items-center gap-x-4 py-3">
                <dt className="text-sm">
                  {row.label}
                  <span className="mt-0.5 block text-muted tabular-nums">{row.formula}</span>
                </dt>
                <dd className="text-2xl font-semibold tracking-tight">{row.result}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      <Card className="comparison">
        <table className="w-full text-left text-sm sm:text-base">
          <caption className="mb-3 text-left font-medium">Расчётная норма и подрядчик</caption>
          <thead className="text-sm text-muted">
            <tr className="border-b border-line">
              <th scope="col" className="py-2 pr-3 font-normal">
                <span className="sr-only">Показатель</span>
              </th>
              <th scope="col" className="py-2 pr-3 font-normal">
                Расчёт
              </th>
              <th scope="col" className="py-2 font-normal">
                Подрядчик
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {COMPARISON.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="py-3 pr-3 font-normal">
                  {row.label}
                </th>
                <td className="py-3 pr-3 font-semibold">{row.own}</td>
                <td className="py-3 font-semibold">{row.contractor}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 border-t border-line pt-4 text-sm text-muted">
          По часам хватает {staffing.shiftsPerWeek} смен в неделю. Для ежедневного выхода по{" "}
          {staffing.inShift} человек нужно {staffing.inShift * daysPerWeek} смен. При графике 5/2 это те же{" "}
          {staffing.baseStaff} человек. Резерв — допущение для отпусков и болезней. В день запуска контактов в{" "}
          {num(launchTimes)} раза больше, чем в обычный день августа, и резерв {STAFFING.reserveMinPct}–
          {STAFFING.reserveMaxPct}% такой пик не закрывает.
        </p>
      </Card>
    </Section>
  );
}
