/** Число с запятой, не более `digits` знаков: 6.857 → «6,9», 6 → «6». */
export function num(value: number, digits = 1): string {
  return String(Number(value.toFixed(digits))).replace(".", ",");
}

/** Число с фиксированным количеством знаков: 6 → «6,0». */
export function fixed(value: number, digits = 1): string {
  return value.toFixed(digits).replace(".", ",");
}

export function signedPct(value: number): string {
  return `${value < 0 ? "−" : "+"}${Math.abs(value)}%`;
}

/** Русское склонение: plural(5, ["менеджер", "менеджера", "менеджеров"]). */
export function plural(n: number, forms: readonly [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}
