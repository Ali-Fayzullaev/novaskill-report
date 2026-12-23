import { describe, expect, it } from "vitest";
import {
  calcStaffing,
  contactsGrowthTimes,
  contractorLoad,
  hotGrowthTimes,
  hotToWarmPaidTimes,
  launchTimes,
  loadPerManager,
  loadStatus,
  monthKpi,
} from "@/lib/calc";
import { SLIDER, STAFFING } from "@/lib/data";
import { fixed, num, plural, signedPct } from "@/lib/format";

describe("расчёт штата", () => {
  const plan = calcStaffing();

  it("48 ч / 7 ч = 7 менеджеров в смене", () => {
    expect(plan.inShiftExact).toBeCloseTo(6.857, 3);
    expect(plan.inShift).toBe(7);
  });

  it("за неделю нужно 48 смен", () => {
    expect(plan.shiftsPerWeek).toBe(48);
  });

  it("при 6 сменах на человека достаточно 8 человек", () => {
    expect(plan.minStaff).toBe(8);
  });

  it("при графике 5/2 нужно 9,6, то есть 10 человек", () => {
    expect(plan.baseStaffExact).toBeCloseTo(9.6);
    expect(plan.baseStaff).toBe(10);
  });

  it("с резервом 15–20% получается 11–12 человек", () => {
    expect(plan.reserveMinExact).toBeCloseTo(11.04);
    expect(plan.reserveMaxExact).toBeCloseTo(11.52);
    expect(plan.reserveMin).toBe(11);
    expect(plan.reserveMax).toBe(12);
  });

  it("пересчитывается при другом объёме работы", () => {
    const bigger = calcStaffing({ ...STAFFING, workHoursPerDay: 70 });
    expect(bigger.inShift).toBe(10);
    expect(bigger.shiftsPerWeek).toBe(70);
    expect(bigger.baseStaff).toBe(14);
  });
});

describe("нагрузка и статус", () => {
  it("обе границы, 6 и 7 часов, относятся к балансу", () => {
    expect(loadStatus(7)).toBe("balance");
    expect(loadStatus(6)).toBe("balance");
  });

  it("сразу за границами статус меняется", () => {
    expect(loadStatus(7.001)).toBe("deficit");
    expect(loadStatus(5.999)).toBe("reserve");
  });

  it("статус верен для каждого положения слайдера", () => {
    const statuses = [];
    for (let n = SLIDER.min; n <= SLIDER.max; n++) statuses.push(loadStatus(loadPerManager(n)));
    expect(statuses).toEqual([
      "deficit", "deficit", "deficit", // 4–6
      "balance", "balance", // 7–8
      ...Array.from({length:SLIDER.max-8}, () => "reserve"), // 9–36
    ]);
  });

  it("8 менеджеров дают ровно 6 часов", () => {
    expect(loadPerManager(8)).toBe(6);
  });

  it("расчётная норма в смене попадает в баланс", () => {
    expect(loadStatus(loadPerManager(calcStaffing().inShift))).toBe("balance");
  });

  it("у подрядчика 5,2 ч на человека, это резерв", () => {
    expect(fixed(contractorLoad)).toBe("5,2");
    expect(loadStatus(contractorLoad)).toBe("reserve");
  });

  it("ноль менеджеров не допускается", () => {
    expect(() => loadPerManager(0)).toThrow(RangeError);
  });
});

describe("динамика", () => {
  it("в первом месяце прироста нет", () => {
    const june = monthKpi("june");
    expect(june.contactsGrowthPct).toBeNull();
    expect(june.hotGrowthPct).toBeNull();
  });

  it("июль и август сравниваются с предыдущим месяцем", () => {
    expect(monthKpi("july")).toMatchObject({ contactsGrowthPct: 38, hotGrowthPct: 56 });
    expect(monthKpi("august")).toMatchObject({ contactsGrowthPct: 39, hotGrowthPct: 29 });
  });

  it("в августе одна горячая заявка на 9,8 контакта, как в задании", () => {
    expect(num(monthKpi("august").contactsPerHot)).toBe("9,8");
  });

  it("кратности в заголовках соответствуют данным", () => {
    expect(num(contactsGrowthTimes)).toBe("1,9");
    expect(hotGrowthTimes).toBe(2);
    expect(num(launchTimes)).toBe("2,4");
    expect(Math.round(hotToWarmPaidTimes)).toBe(6);
  });
});

describe("форматирование", () => {
  it("не теряет значащие нули", () => {
    expect(num(10)).toBe("10");
    expect(num(100, 0)).toBe("100");
    expect(num(6.857)).toBe("6,9");
    expect(num(11.04, 2)).toBe("11,04");
    expect(fixed(6)).toBe("6,0");
    expect(signedPct(38)).toBe("+38%");
  });

  it("склоняет существительные", () => {
    const forms = ["менеджер", "менеджера", "менеджеров"] as const;
    expect([1, 4, 5, 11, 12, 21].map((n) => plural(n, forms))).toEqual([
      "менеджер", "менеджера", "менеджеров", "менеджеров", "менеджеров", "менеджер",
    ]);
  });
});
