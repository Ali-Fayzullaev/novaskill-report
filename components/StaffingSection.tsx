"use client";

import { ParticleFigure } from "./ParticleFigure";
import { useReport } from "./ReportState";
import { SegmentedControl } from "./ui/SegmentedControl";
import { ScenarioActions } from "./ScenarioActions";
import { days, defaults, forecast, maxManagers, reserveLimit } from "@/lib/scenario";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { BALANCE_MAX_HOURS, BALANCE_MIN_HOURS, launchTimes, staffing, type LoadStatus } from "@/lib/calc";
import { CONTRACTOR, SLIDER, STAFFING } from "@/lib/data";
import { fixed, num, plural } from "@/lib/format";

const { workHoursPerDay, usefulHoursPerShift, daysPerWeek, maxShiftsPerWeek, baseShiftsPerWeek } = STAFFING;

const STATUS_TEXT: Record<LoadStatus, string> = {
  deficit: "Команда не успевает: на человека приходится больше полезных часов, чем есть в смене.",
  balance: "Команда справляется с выбранным потоком без большого простоя.",
  reserve: "У команды есть запас времени.",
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
];

function track(value: number, min: number, max: number) {
  return { "--fill": `calc(16px + (100% - 32px) * ${(value - min) / (max - min)})` } as React.CSSProperties;
}

export function StaffingSection() {
  const { state, update } = useReport();
  const { day, managers, reserve } = state;
  const { selected, required, hours, load, status, contractor, permanent, missing } = forecast(state);
  const formatManagers = (n: number) => n + " " + plural(n, ["менеджер", "менеджера", "менеджеров"]);
  const comparison = [
    ["В смене", managers, num(CONTRACTOR.avgInShift)],
    ["Нагрузка на человека", fixed(load) + " ч", fixed(contractor) + " ч"],
    ["Постоянный штат", permanent, CONTRACTOR.managers],
  ];
  return (
    <Section
      id="staffing"
      title="Сколько человек нужно в смене?"
      lead={`Проверьте три сценария. На обычный день нужно ${workHoursPerDay} часов работы. Для запусков примем, что трудозатраты растут пропорционально числу контактов.`}
      control={
        <SegmentedControl legend="Нагрузка" options={days} value={day} onChange={(day) => update({ day })} />
      }
    >
      <div className="scenario-line" aria-live="polite">
        <span>{selected.contacts} контактов</span>
        <span>{num(hours)} ч работы</span>
        <strong>Нужно в смене — {required}</strong>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="simulator">
          <div className="stepper">
            <label htmlFor="managers">Менеджеров в смене</label>
            <button
              aria-label="Убрать менеджера"
              disabled={managers <= SLIDER.min}
              onClick={() => update({ managers: managers - 1 })}
            >
              −
            </button>
            <strong>{managers}</strong>
            <button
              aria-label="Добавить менеджера"
              disabled={managers >= maxManagers}
              onClick={() => update({ managers: managers + 1 })}
            >
              +
            </button>
          </div>
          <div className="people" aria-hidden>
            <ParticleFigure scene="team" value={managers} required={required} />
            {Array.from({ length: maxManagers }, (_, i) => (
              <svg
                key={i}
                viewBox="0 0 24 30"
                className={i < managers ? "selected" : i < required ? "needed" : ""}
              >
                <circle cx="12" cy="7" r="6" />
                <path d="M2 28v-4a10 10 0 0 1 20 0v4z" />
              </svg>
            ))}
          </div>
          <input
            id="managers"
            type="range"
            className="range"
            min={SLIDER.min}
            max={maxManagers}
            value={managers}
            onChange={(e) => update({ managers: e.target.valueAsNumber })}
            aria-valuetext={formatManagers(managers)}
            style={track(managers, SLIDER.min, maxManagers)}
          />
          <div className="flex justify-between text-sm text-muted">
            <span>{SLIDER.min}</span>
            <button className="text-link" onClick={() => update({ managers: required })}>
              Подставить норму · {required}
            </button>
            <span>{maxManagers}</span>
          </div>
          <div aria-live="polite" className="mt-5 border-t border-line pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p>
                <strong key={load} className="changed text-4xl tracking-tight">
                  {fixed(load)} ч
                </strong>{" "}
                на человека
              </p>
              <StatusBadge status={status} />
            </div>
            <p className="mt-3">
              {missing ? `Нужно добавить ещё ${missing} чел. на этот день.` : STATUS_TEXT[status]}
            </p>
            <p className="mt-3 text-sm text-muted">
              {num(hours)} ч / {managers} ≈ {fixed(load)} ч. Баланс от {BALANCE_MIN_HOURS} до{" "}
              {BALANCE_MAX_HOURS} ч. Выше — дефицит, ниже — резерв.
            </p>
          </div>
        </Card>
        <Card>
          <h3>Постоянный штат · график 5/2</h3>
          <div className="reserve-row">
            <label htmlFor="reserve">Резерв на отпуска и болезни</label>
            <strong>{reserve}%</strong>
          </div>
          <input
            className="range"
            id="reserve"
            type="range"
            min={0}
            max={reserveLimit}
            step={1}
            value={reserve}
            aria-valuetext={reserve + "%"}
            onChange={(e) => update({ reserve: e.target.valueAsNumber })}
            style={track(reserve, 0, reserveLimit)}
          />
          <p aria-live="polite">
            <strong className="text-3xl tracking-tight">{formatManagers(permanent)}</strong>
          </p>
          <p className="mt-2 text-sm text-muted">
            {num(staffing.baseStaffExact)} × {fixed(1 + reserve / 100, 2)} ≈ {permanent}. Округляем до
            ближайшего целого, минимум {staffing.baseStaff}. Считаем от обычного дня.
          </p>
          <dl className="mt-3 divide-y divide-line">
            {FORMULAS.map((row) => (
              <div key={row.label} className="formula">
                <dt>
                  {row.label}
                  <small>{row.formula}</small>
                </dt>
                <dd>{row.result}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
      <Card className="comparison">
        <table className="w-full text-left text-sm sm:text-base">
          <caption className="mb-3 text-left">Сравнение команд · {selected.label.toLowerCase()}</caption>
          <thead>
            <tr>
              <th scope="col">Показатель</th>
              <th scope="col">Своя команда</th>
              <th scope="col">Подрядчик</th>
            </tr>
          </thead>
          <tbody>
            {comparison.map(([label, own, external]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{own}</td>
                <td>{external}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-sm text-muted">
          Нагрузка рассчитана при одинаковом потоке.{" "}
          {managers > permanent
            ? `На выбранную смену сверх штата нужно привлечь ещё ${managers - permanent} чел. `
            : ""}
          В день запуска поток в {num(launchTimes)} раза выше августовского. На пики оставьте помощь
          подрядчика.
        </p>
        <details>
          <summary>Откуда взялись цифры</summary>
          <p>
            Для {days[0].contacts} контактов берём {workHoursPerDay} часов. В выбранном сценарии это{" "}
            {workHoursPerDay} × {selected.contacts} / {days[0].contacts} ≈ {num(hours)} ч. Делим на{" "}
            {usefulHoursPerShift} и округляем вверх. Для ежедневного выхода по {staffing.inShift} человек
            потребуется {staffing.inShift * daysPerWeek} смен в неделю, то есть{" "}
            {Math.ceil((staffing.inShift * daysPerWeek) / maxShiftsPerWeek)} человек при шести сменах и{" "}
            {staffing.baseStaff} при пяти. Минимум по объёму часов допускает дробные смены.
          </p>
        </details>
        <ScenarioActions />
        <button className="text-link reset" onClick={() => update(defaults)}>
          Сбросить все параметры
        </button>
      </Card>
    </Section>
  );
}
