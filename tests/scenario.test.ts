import { describe, it, expect } from "vitest";
import { defaults, forecast, readScenario, scenarioLink, type Scenario } from "@/lib/scenario";

describe("Сценарий отчёта", () => {
  it.each([
    ["normal", 7],
    ["launch", 17],
    ["peak", 27],
  ] as const)("Смена и постоянный штат — %s", (day, required) => {
    const dayState = { ...defaults, day };
    const model = forecast(dayState);
    expect(model.required).toBe(required);
    expect(model.permanent).toBe(12);
    expect(model.missing).toBe(required - defaults.managers);
    expect(forecast({ ...dayState, managers: required }).status).toBe("balance");
    expect(forecast({ ...dayState, managers: required - 1 }).status).toBe("deficit");
    expect(forecast({ ...dayState, managers: 36 }).status).toBe("reserve");
  });
  it("Меняет только постоянный штат при настройке резерва", () => {
    expect(forecast({ ...defaults, reserve: 0 }).permanent).toBe(10);
    expect(forecast({ ...defaults, reserve: 15 }).permanent).toBe(11);
    expect(forecast({ ...defaults, reserve: 15 }).required).toBe(7);
  });
  it("считает резерв от 9,8 ставки и при смене сценария", () => {
    for (const day of ["normal", "launch", "peak"] as const) {
      expect(forecast({ ...defaults, day, reserve: 17 }).permanent).toBe(11);
      expect(forecast({ ...defaults, day, reserve: 18 }).permanent).toBe(12);
      expect(forecast({ ...defaults, day, reserve: 20 }).permanent).toBe(12);
    }
  });

  it("Восстанавливает все параметры из ссылки", () => {
    const sample: Scenario = {
      day: "peak",
      month: "june",
      funnel: "warm",
      stage: 2,
      reserve: 34,
      managers: 25,
    };
    const url = new URL(scenarioLink("https://example.org/#top", sample));
    expect(url.hash).toBe("#staffing-section");
    expect(readScenario(url.search)).toEqual(sample);
  });
  it("Ограничивает параметры и игнорирует неизвестные значения", () => {
    expect(readScenario("?day=none&month=x&funnel=x&managers=0&reserve=999&stage=abc")).toEqual({
      ...defaults,
      managers: 4,
      reserve: 40,
    });
  });
});
