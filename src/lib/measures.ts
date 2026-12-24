/** מידות התורה: כמה יחידות בסיס (אצבע או ביצה) יש בכל מידה. הבסיס לפי שתי השיטות, כמו בשער המידות */
export const LENGTH: [string, number][] = [["אצבע", 1], ["טפח", 4], ["אמה", 24], ["מיל", 48_000]];
export const VOLUME: [string, number][] = [["כביצה", 1], ["רביעית", 1.5], ["לוג", 6], ["קב", 24], ["עומר", 43.2], ["סאה", 144], ["איפה", 432]];
/** [ר׳ חיים נאה, חזון איש]: ס״מ לאצבע, סמ״ק לביצה */
export const BASE = { length: [2, 2.4], volume: [57.6, 99.5] } as const;

const num = (n: number) => new Intl.NumberFormat("he-IL", { maximumFractionDigits: n < 10 ? 2 : n < 100 ? 1 : 0 }).format(n);
export function measure(kind: "length" | "volume", count: number, units: number, opinion: 0 | 1): string {
  const v = count * units * BASE[kind][opinion];
  if (kind === "length") return v >= 100_000 ? `${num(v / 100_000)} ק״מ` : v >= 100 ? `${num(v / 100)} מטר` : `${num(v)} ס״מ`;
  return v >= 1000 ? `${num(v / 1000)} ליטר` : `${num(v)} סמ״ק`;
}
