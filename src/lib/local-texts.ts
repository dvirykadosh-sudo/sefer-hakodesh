import "server-only";
import fs from "node:fs";
import path from "node:path";
import { sanitizeHtml } from "./text-utils";

interface Saved { version: string; license: string; source: string; parts: string[][] }
const mem = new Map<string, Saved | null>();

/** חלק (מ-1) מספר ברישיון פתוח ששמור אצלנו (scripts/gen-texts.mjs), או null אם הספר נטען חי */
export function localText(id: string, n: number): { paragraphs: string[]; version: string; license: string } | null {
  if (!mem.has(id)) {
    const f = path.join(process.cwd(), "content", "texts", `${id}.json`);
    mem.set(id, fs.existsSync(f) ? (JSON.parse(fs.readFileSync(f, "utf8")) as Saved) : null);
  }
  const b = mem.get(id);
  const p = b?.parts[n - 1];
  return b && p?.length ? { paragraphs: p.map(sanitizeHtml), version: b.version, license: b.license } : null;
}
