import { CONTRACTOR, LAUNCH, MONTHS, SLIDER, STAFFING, type FunnelId, type MonthId } from "./data";
import { loadPerManager, loadStatus, staffing } from "./calc";

export const days = [
  { id: "normal", label: "Обычный день", contacts: MONTHS[2].contactsPerDay },
  { id: "launch", label: "Запуск", contacts: LAUNCH.avgContacts },
  { id: "peak", label: "Максимум", contacts: LAUNCH.maxContacts },
] as const;
export type Scenario = {
  day: (typeof days)[number]["id"];
  managers: number;
  reserve: number;
  month: MonthId;
  funnel: FunnelId;
  stage: number;
};
export const defaults: Scenario = {
  day: "normal",
  managers: staffing.inShift,
  reserve: 20,
  month: "august",
  funnel: "hot",
  stage: 3,
};
export const maxManagers = SLIDER.max;
export const reserveLimit = 40;

export function readScenario(query: string): Scenario {
  const params = new URLSearchParams(query);
  function integer(key: keyof Scenario, min: number, max: number) {
    const raw = params.get(key);
    if (!raw || !/^\d+$/.test(raw)) return Number(defaults[key]);
    return Math.max(min, Math.min(max, Number(raw)));
  }
  return {
    day: days.find((d) => d.id === params.get("day"))?.id ?? defaults.day,
    managers: integer("managers", SLIDER.min, maxManagers),
    reserve: integer("reserve", 0, reserveLimit),
    month: MONTHS.find((m) => m.id === params.get("month"))?.id ?? defaults.month,
    funnel: params.get("funnel") === "warm" ? "warm" : "hot",
    stage: integer("stage", 0, 3),
  };
}
export function scenarioLink(base: string, state: Scenario) {
  const url = new URL(base);
  for (const [key, value] of Object.entries(state)) url.searchParams.set(key, String(value));
  url.hash = "staffing-section";
  return url.href;
}
export function forecast({ day, managers, reserve }: Scenario) {
  const selected = days.find((d) => d.id === day)!;
  const hours = (STAFFING.workHoursPerDay * selected.contacts) / days[0].contacts;
  const required = Math.ceil(hours / STAFFING.usefulHoursPerShift);
  const load = loadPerManager(managers, hours);
  const contractor = loadPerManager(CONTRACTOR.avgInShift, hours);
  const permanent = Math.max(staffing.baseStaff, Math.round(staffing.baseStaffExact * (1 + reserve / 100)));
  return {
    selected,
    hours,
    required,
    load,
    contractor,
    permanent,
    status: loadStatus(load),
    missing: Math.max(0, required - managers),
  };
}
