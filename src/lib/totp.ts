import { createHmac, timingSafeEqual } from "node:crypto";
// קוד חד־פעמי לפי RFC 6238 (SHA-1, 6 ספרות, 30 שניות): כל אפליקציית אימות רגילה מתאימה.
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function base32(s: string): Buffer {
  let bits = 0, n = 0; const out: number[] = [];
  for (const c of s.toUpperCase().replace(/[\s=-]/g, "")) { const v = ABC.indexOf(c); if (v < 0) throw new Error("bad base32"); n = (n << 5) | v; bits += 5; if (bits >= 8) { bits -= 8; out.push((n >> bits) & 255); n &= (1 << bits) - 1; } }
  return Buffer.from(out);
}
export function codeAt(key: Buffer, step: number): string {
  const b = Buffer.alloc(8); b.writeBigUInt64BE(BigInt(step));
  const h = createHmac("sha1", key).update(b).digest(), o = h[h.length - 1] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}
export const totpOn = () => !!process.env.ADMIN_TOTP_SECRET;
let used = 0;
/** מתקבל קוד של חצי הדקה הנוכחית, הקודמת או הבאה. קוד שכבר שימש לכניסה אינו מתקבל שוב */
export function checkTotp(code: string, now = Date.now()): boolean {
  if (!totpOn()) return true;
  if (!/^\d{6}$/.test(code)) return false;
  let key: Buffer; try { key = base32(process.env.ADMIN_TOTP_SECRET!); } catch { return false; }
  if (key.length < 10) return false;
  const t = Math.floor(now / 30_000);
  for (const s of [t, t - 1, t + 1]) if (s > used && timingSafeEqual(Buffer.from(codeAt(key, s)), Buffer.from(code))) { used = s; return true; }
  return false;
}
