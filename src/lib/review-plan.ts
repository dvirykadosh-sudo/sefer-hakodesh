/** חלוקת יחידות לימי חזרה. היום שלפני המבחן נשמר לחזרה כללית, אם יש יותר מיום אחד */
export function reviewPlan<T>(units: T[], todayIso: string, examIso: string): { iso: string; units: T[] }[] {
  const DAY = 86_400_000, from = Date.parse(`${todayIso}T12:00:00Z`), n = Math.round((Date.parse(`${examIso}T12:00:00Z`) - from) / DAY);
  if (!(n >= 1) || n > 400) return [];
  const study = n > 1 ? n - 1 : 1, out = Array.from({ length: n }, (_, i) => ({ iso: new Date(from + i * DAY).toISOString().slice(0, 10), units: [] as T[] }));
  units.forEach((u, i) => out[Math.floor((i * Math.min(study, units.length)) / units.length) * Math.max(1, Math.floor(study / units.length))].units.push(u));
  return out.filter((d, i) => d.units.length || i === n - 1);
}
