// כתובת מסד הנתונים, במקום אחד: משמשת את prisma.config.ts, את השרת ואת הסקריפטים.
// נתיב יחסי נמדד מתיקיית prisma/, כמו שהיה ב-Prisma 6 (כך dev.db נשאר במקומו).
import path from "node:path";

export function databaseUrl(url: string | undefined, root: string = process.cwd()): string {
  const u = url || "file:./dev.db";
  if (!u.startsWith("file:")) return u;
  const p = u.slice(5);
  const abs = path.isAbsolute(p) ? p : path.join(/* turbopackIgnore: true */ root, "prisma", p);
  return `file:${abs.replace(/\\/g, "/")}`;
}

export const isPostgres = (url: string | undefined): boolean => /^postgres(ql)?:/.test(url ?? "");
