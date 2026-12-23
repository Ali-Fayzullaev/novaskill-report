import { CONTRACTOR, FUNNELS, LAUNCH, MONTHS, STAFFING, type FunnelId, type MonthId } from "./data";

export type LoadStatus = "deficit" | "balance" | "reserve";

/** Границы статуса в часах на человека за смену. Обе границы входят в баланс. */
export const BALANCE_MIN_HOURS = 6;
export const BALANCE_MAX_HOURS = 7;

/** Часы полезной работы на одного менеджера в смене. */
export function loadPerManager(managersInShift: number, workHoursPerDay: number = STAFFING.workHoursPerDay): number {
  if (!(managersInShift > 0)) throw new RangeError("Число менеджеров в смене должно быть больше нуля");
  return workHoursPerDay / managersInShift;
}

/** Статус считается по точной нагрузке, до округления. */
export function loadStatus(hoursPerManager: number): LoadStatus {
  if (hoursPerManager > BALANCE_MAX_HOURS) return "deficit";
  if (hoursPerManager < BALANCE_MIN_HOURS) return "reserve";
  return "balance";
}

export type StaffingInput = {
  workHoursPerDay: number;
  usefulHoursPerShift: number;
  daysPerWeek: number;
  maxShiftsPerWeek: number;
  baseShiftsPerWeek: number;
  reserveMinPct: number;
  reserveMaxPct: number;
};

export type StaffingPlan = {
  inShiftExact: number;
  inShift: number;
  shiftsPerWeek: number;
  /** Минимум людей при максимальном числе смен на человека. */
  minStaff: number;
  baseStaffExact: number;
  /** Штат при графике 5/2. */
  baseStaff: number;
  reserveMinExact: number;
  reserveMaxExact: number;
  reserveMin: number;
  reserveMax: number;
};

/**
 * Потребность в людях округляется вверх: дробного менеджера не нанять.
 * Резерв считается от точного базового штата (9,6, а не 10), чтобы не округлять
 * дважды, и даёт диапазон, поэтому его края округляются до ближайшего целого.
 */
export function calcStaffing(input: StaffingInput = STAFFING): StaffingPlan {
  const inShiftExact = input.workHoursPerDay / input.usefulHoursPerShift;
  const shiftsPerWeek = Math.ceil((input.workHoursPerDay * input.daysPerWeek) / input.usefulHoursPerShift);
  const baseStaffExact = shiftsPerWeek / input.baseShiftsPerWeek;
  const reserveMinExact = (baseStaffExact * (100 + input.reserveMinPct)) / 100;
  const reserveMaxExact = (baseStaffExact * (100 + input.reserveMaxPct)) / 100;
  return {
    inShiftExact,
    inShift: Math.ceil(inShiftExact),
    shiftsPerWeek,
    minStaff: Math.ceil(shiftsPerWeek / input.maxShiftsPerWeek),
    baseStaffExact,
    baseStaff: Math.ceil(baseStaffExact),
    reserveMinExact,
    reserveMaxExact,
    reserveMin: Math.round(reserveMinExact),
    reserveMax: Math.round(reserveMaxExact),
  };
}

/** Прирост в процентах, до целого. */
export function growthPct(previous: number, current: number): number {
  return Math.round(((current - previous) / previous) * 100);
}

export type MonthKpi = {
  contactsPerDay: number;
  hotPerDay: number;
  contactsPerHot: number;
  /** null для первого месяца: сравнивать не с чем. */
  contactsGrowthPct: number | null;
  hotGrowthPct: number | null;
};

export function monthKpi(id: MonthId): MonthKpi {
  const index = MONTHS.findIndex((m) => m.id === id);
  const month = MONTHS[index];
  const previous = index > 0 ? MONTHS[index - 1] : null;
  return {
    contactsPerDay: month.contactsPerDay,
    hotPerDay: month.hotPerDay,
    contactsPerHot: month.contactsPerDay / month.hotPerDay,
    contactsGrowthPct: previous && growthPct(previous.contactsPerDay, month.contactsPerDay),
    hotGrowthPct: previous && growthPct(previous.hotPerDay, month.hotPerDay),
  };
}

/** Доля полностью оплативших из 100 на входе воронки. */
export function paidShare(id: FunnelId): number {
  return FUNNELS[id].stages[FUNNELS[id].stages.length - 1].value;
}

const firstMonth = MONTHS[0];
const lastMonth = MONTHS[MONTHS.length - 1];

/** Во сколько раз выросли тёплые контакты и горячие заявки за период. */
export const contactsGrowthTimes = lastMonth.contactsPerDay / firstMonth.contactsPerDay;
export const hotGrowthTimes = lastMonth.hotPerDay / firstMonth.hotPerDay;

/** Во сколько раз горячие заявки оплачивают чаще тёплых контактов. */
export const hotToWarmPaidTimes = paidShare("hot") / paidShare("warm");

/** Во сколько раз день запуска больше обычного дня последнего месяца. */
export const launchTimes = LAUNCH.avgContacts / lastMonth.contactsPerDay;

export const contractorLoad = loadPerManager(CONTRACTOR.avgInShift);

export const staffing = calcStaffing();
