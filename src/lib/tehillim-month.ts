// חלוקת התהילים לימי החודש. קובץ נפרד מ-plans.ts, כדי שאפשר יהיה לקרוא לו גם בשרת
const TEHILLIM_DAYS: [number, number][] = [
  [1, 9], [10, 17], [18, 22], [23, 28], [29, 34], [35, 38], [39, 43], [44, 48], [49, 54], [55, 59],
  [60, 65], [66, 68], [69, 71], [72, 76], [77, 78], [79, 82], [83, 87], [88, 89], [90, 96], [97, 103],
  [104, 105], [106, 107], [108, 112], [113, 118], [119, 119], [119, 119], [120, 134], [135, 139], [140, 144], [145, 150],
];
/** היחידות של יום 1–30 בחודש (בפרק קיט: א–צו ביום כ״ה, צז–קעו ביום כ״ו) */
export const TEHILLIM_MONTH: string[][] = TEHILLIM_DAYS.map(([a, b], i) =>
  i === 24 ? ["Psalms.119.1-96"] : i === 25 ? ["Psalms.119.97-176"] : Array.from({ length: b - a + 1 }, (_, k) => `Psalms.${a + k}`),
);

/** מה אומרים היום: ביום כ״ט בחודש חסר (29 יום) אומרים גם את של יום ל׳ */
export function tehillimForHebrewDay(day: number, monthLength: 29 | 30): string[] {
  if (day < 1 || day > 30) return [];
  if (day === 29 && monthLength === 29) return [...TEHILLIM_MONTH[28], ...TEHILLIM_MONTH[29]];
  return TEHILLIM_MONTH[day - 1];
}
