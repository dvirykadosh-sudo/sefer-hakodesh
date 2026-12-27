import { km } from "@/data/map-info";
import type { MapDef } from "./maps";
const WIND = ["צפון", "צפון־מזרח", "מזרח", "דרום־מזרח", "דרום", "דרום־מערב", "מערב", "צפון־מערב"];
const JER: [number, number] = [35.235, 31.778];
export function windTo(a: [number, number], b: [number, number]): string {
  const x = (b[0] - a[0]) * Math.cos((((a[1] + b[1]) / 2) * Math.PI) / 180), y = b[1] - a[1];
  return WIND[Math.round((((Math.atan2(x, y) * 180) / Math.PI + 360) % 360) / 45) % 8];
}
const dist = (d: number) => (d < 3 ? "סמוך מאוד" : `כ־${d < 20 ? Math.round(d) : Math.round(d / 5) * 5} ק״מ`);
/** המפה במילים: מתחנה לתחנה, או כל מקום לפי ירושלים */
export function mapWords(m: MapDef): string[] {
  return m.p.map((p, i) => {
    if (m.way && i) { const q = m.p[i - 1], d = km(q.at, p.at); return d < 3 ? `${p.n}: סמוך מאוד לתחנה הקודמת, ${q.n}.` : `${p.n}: ${dist(d)} ל${windTo(q.at, p.at)} מ${q.n}.`; }
    const d = km(JER, p.at); return d < 3 ? `${p.n}: בירושלים או סמוך לה.` : `${p.n}: ${dist(d)} ל${windTo(JER, p.at)} מירושלים.`;
  });
}
