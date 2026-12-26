// שרשרת החתימות של יומן העורך. טהור, נבדק ב-selftest
import { createHmac, scryptSync } from "node:crypto";
export interface Row { seq: number | null; at: Date; action: string; targetId: string | null; summary: string; hash: string | null }
/** המפתח נגזר מסוד שיש רק לשרת, ולכן מי שמשנה את המסד לבדו אינו יכול לחשב חתימה חדשה */
let key: { from: string; k: Buffer } | null = null;
function auditKey(): Buffer {
  const from = process.env.AUDIT_KEY || process.env.ADMIN_PASSWORD || "dev"; if (key?.from !== from) key = { from, k: scryptSync(from, "sefer-hakodesh/audit/v1", 32) }; return key.k;
}
export const rowHash = (prev: string, r: Omit<Row, "hash">, k: Buffer = auditKey()) => createHmac("sha256", k).update(JSON.stringify([prev, r.seq, r.at.toISOString(), r.action, r.targetId, r.summary])).digest("hex");
/** עובר על השרשרת מההתחלה. bad = מספר השורה הראשונה שאינה מתאימה */
export function verifyRows(rows: Row[], k?: Buffer): { ok: boolean; n: number; bad?: number } {
  let prev = "", want = 1;
  for (const r of rows) { if (r.seq !== want || r.hash !== rowHash(prev, r, k)) return { ok: false, n: rows.length, bad: want }; prev = r.hash; want++; }
  return { ok: true, n: rows.length };
}
