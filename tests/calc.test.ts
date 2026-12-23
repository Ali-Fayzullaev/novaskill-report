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
import { staffingRows } from "@/lib/staffingReport";
import { SLIDER, STAFFING } from "@/lib/data";
import { fixed, num, plural, signedPct } from "@/lib/format";

describe("расчёт штата", () => {
  const plan = calcStaffing();

  it("48 ч / 7 ч = 6,86 → 7 менеджеров в смене", () => {
    expect(plan.inShiftExact).toBeCloseTo(6.857, 3);
    expect(plan.inShift).toBe(7);
  });

  it("по 7 человек каждый день дают 49 целых смен в неделю", () => {
    expect(plan.shiftsPerWeek).toBe(49);
  });

  it("при 6 сменах на человека нужно минимум 9 человек", () => {
    expect(plan.minStaffExact).toBeCloseTo(49 / 6);
    expect(plan.minStaff).toBe(9);
  });

  it("при графике 5/2 нужно 9,8, то есть 10 человек", () => {
    expect(plan.baseStaffExact).toBeCloseTo(9.8);
    expect(plan.baseStaff).toBe(10);
  });

  it("с резервом 15–20% получается 11–12 человек", () => {
    expect(plan.reserveMinExact).toBeCloseTo(11.27);
    expect(plan.reserveMaxExact).toBeCloseTo(11.76);
    expect(plan.reserveMin).toBe(11);
    expect(plan.reserveMax).toBe(12);
  });

  it("округляет состав смены до умножения на число рабочих дней", () => {
    const shortWeek = calcStaffing({ ...STAFFING, workHoursPerDay: 43, daysPerWeek: 5 });
    expect(shortWeek.inShift).toBe(7);
    expect(shortWeek.shiftsPerWeek).toBe(35);
    expect(shortWeek.minStaff).toBe(6);
    expect(shortWeek.baseStaff).toBe(7);
  });

  it("показывает одинаковые формулы в таблице и PDF", () => {
    expect(staffingRows.map(({ formula, result }) => [formula, result])).toEqual([
      ["48 ч / 7 ч = 6,86", "7"],
      ["7 человек × 7 дней", "49"],
      ["49 / 6 = 8,2", "9"],
      ["49 / 5 = 9,8", "10"],
      ["9,8 × (1,15–1,20)", "11–12"],
    ]);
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
    expect(num(11.27, 2)).toBe("11,27");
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
