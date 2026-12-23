/** Все исходные цифры отчёта. Производные значения считаются в lib/calc.ts. */

export type MonthId = "june" | "july" | "august";

export type MonthData = {
  id: MonthId;
  label: string;
  /** Месяц в дательном падеже: «к июлю». */
  toLabel: string;
  contactsPerDay: number;
  hotPerDay: number;
};

export const MONTHS: readonly MonthData[] = [
  { id: "june", label: "Июнь", toLabel: "к июню", contactsPerDay: 92, hotPerDay: 9 },
  { id: "july", label: "Июль", toLabel: "к июлю", contactsPerDay: 127, hotPerDay: 14 },
  { id: "august", label: "Август", toLabel: "к августу", contactsPerDay: 176, hotPerDay: 18 },
];

export const LAUNCH = {
  avgContacts: 420,
  maxContacts: 690,
  maxHot: 86,
  peakDays: 2,
} as const;

export const EVENING = { sharePct: 64, from: "18:30", to: "22:30" } as const;

export const SPEED = {
  medianFirstTouch: { hours: 8, minutes: 40 },
  within15MinPct: 6,
  within3WorkHoursPct: 34,
  automationFirstPct: 65,
} as const;

export type FunnelId = "warm" | "hot";

export type FunnelStage = { label: string; value: number };

const STAGE_LABELS = [
  "Начали диалог",
  "Оформили заказ или внесли деньги",
  "Полностью оплатили за 14 дней",
] as const;

const stages = (start: string, values: readonly [number, number, number]): FunnelStage[] => [
  { label: start, value: 100 },
  ...STAGE_LABELS.map((label, i) => ({ label, value: values[i] })),
];

export const FUNNELS: Record<FunnelId, { label: string; stages: FunnelStage[] }> = {
  warm: { label: "Тёплые контакты", stages: stages("Тёплые контакты", [64, 18, 7]) },
  hot: { label: "Горячие заявки", stages: stages("Горячие заявки", [82, 61, 43]) },
};

/** Допущения для расчёта штата. */
export const STAFFING = {
  workHoursPerDay: 48,
  usefulHoursPerShift: 7,
  daysPerWeek: 7,
  maxShiftsPerWeek: 6,
  baseShiftsPerWeek: 5,
  reserveMinPct: 15,
  reserveMaxPct: 20,
} as const;

export const CONTRACTOR = {
  managers: 12,
  avgInShift: 9.2,
  calls: 96,
  messages: 118,
  phoneMinutes: 128,
  activityHours: 6.2,
} as const;

/** Параметры предложения, а не наблюдаемые данные. */
export const PROPOSAL = {
  eveningShift: { from: "18:00", to: "23:00" },
  hotResponseMinutes: 15,
} as const;

export const SLIDER = { min: 4, max: 12 } as const;
