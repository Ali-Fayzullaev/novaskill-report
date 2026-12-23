import { staffing } from "./calc";
import { STAFFING } from "./data";
import { fixed, num } from "./format";

const {
  workHoursPerDay,
  usefulHoursPerShift,
  daysPerWeek,
  maxShiftsPerWeek,
  baseShiftsPerWeek,
  reserveMinPct,
  reserveMaxPct,
} = STAFFING;

export const reserveRange = `${reserveMinPct}–${reserveMaxPct}%`;
export const weeklySummary = `По ${staffing.inShift} человек каждый день — это ${staffing.shiftsPerWeek} смен в неделю. При ${maxShiftsPerWeek} сменах на человека нужно минимум ${staffing.minStaff} менеджеров. При графике 5/2 нужно ${staffing.baseStaff} человек, с резервом ${reserveRange} — ${staffing.reserveMin}–${staffing.reserveMax}.`;

export const staffingRows = [
  {
    label: "В смене",
    formula: `${workHoursPerDay} ч / ${usefulHoursPerShift} ч = ${num(staffing.inShiftExact, 2)}`,
    result: `${staffing.inShift}`,
  },
  {
    label: "Смен в неделю",
    formula: `${staffing.inShift} человек × ${daysPerWeek} дней`,
    result: `${staffing.shiftsPerWeek}`,
  },
  {
    label: `Минимум при ${maxShiftsPerWeek} сменах на человека`,
    formula: `${staffing.shiftsPerWeek} / ${maxShiftsPerWeek} = ${num(staffing.minStaffExact)}`,
    result: `${staffing.minStaff}`,
  },
  {
    label: "Базовый штат, график 5/2",
    formula: `${staffing.shiftsPerWeek} / ${baseShiftsPerWeek} = ${num(staffing.baseStaffExact)}`,
    result: `${staffing.baseStaff}`,
  },
  {
    label: `С резервом ${reserveRange}`,
    formula: `${num(staffing.baseStaffExact)} × (${fixed(1 + reserveMinPct / 100, 2)}–${fixed(1 + reserveMaxPct / 100, 2)})`,
    result: `${staffing.reserveMin}–${staffing.reserveMax}`,
  },
];
