import "server-only";
import fs from "node:fs";
import path from "node:path";

export interface ChokVerses { b: string; v: [number, number, string][] }
export interface ChokDay { torah?: ChokVerses; nevi?: ChokVerses; ketu?: ChokVerses; mish?: { t: string; he: string; c: number; v: string[] }; gem?: [string, string]; zoh?: [string, string]; ram?: [string, string, number, number, number]; doc?: 1 }
export interface Chok { id: string; he: string; days: ChokDay[] }

export const CHOK_DAYS = ["יום ראשון", "יום שני", "יום שלישי", "יום רביעי", "יום חמישי", "ליל שישי", "יום שישי"];

/** חק לישראל לפרשה. נבנה מראש: מניין הפסוקים לפי שער המצוות, פרשת ואתחנן */
export function getChok(id: string): Chok | null {
  if (!/^[a-z]{2}\/[a-z-]+$/.test(id)) return null;
  try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "chok", `${id.replace("/", "-")}.json`), "utf8")) as Chok; } catch { return null; }
}
