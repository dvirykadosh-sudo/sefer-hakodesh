/** מקום המקדש, הר הבית */
export const MIKDASH = { lat: 31.778, lon: 35.2354 };
const r = Math.PI / 180;

/** הכיוון (0 = צפון, עם השעון) מנקודה אל מקום המקדש, בקו הקצר על פני כדור הארץ */
export function bearingTo(lat: number, lon: number, to = MIKDASH): number {
  const dl = (to.lon - lon) * r;
  const y = Math.sin(dl) * Math.cos(to.lat * r);
  const x = Math.cos(lat * r) * Math.sin(to.lat * r) - Math.sin(lat * r) * Math.cos(to.lat * r) * Math.cos(dl);
  return (Math.atan2(y, x) / r + 360) % 360;
}
export function distanceKm(lat: number, lon: number, to = MIKDASH): number {
  const a = Math.sin(((to.lat - lat) * r) / 2) ** 2 + Math.cos(lat * r) * Math.cos(to.lat * r) * Math.sin(((to.lon - lon) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}
export const WINDS = ["צפון", "צפון-מזרח", "מזרח", "דרום-מזרח", "דרום", "דרום-מערב", "מערב", "צפון-מערב"];
export const windOf = (deg: number) => WINDS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
/** ההפרש הקצר בין שני כיוונים, בין 180- ל-180 */
export const turn = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;

/**
 * הכיוון שאליו המחזיק בטלפון פונה, במעלות עם כיוון השעון, מתוך זוויות החיישן.
 * מחברים את כיוון ראש המכשיר ואת כיוון גבו, ולכן הכיוון נכון גם כשהטלפון שוכב וגם כשהוא זקוף
 */
export function facing(alpha: number, beta: number, gamma: number) {
  const r = Math.PI / 180, a = alpha * r, b = beta * r, g = gamma * r;
  const east = -Math.cos(b) * Math.sin(a) - (Math.cos(g) * Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.sin(g));
  const north = Math.cos(b) * Math.cos(a) - (Math.sin(a) * Math.sin(g) - Math.cos(a) * Math.cos(g) * Math.sin(b));
  return ((Math.atan2(east, north) / r) + 360) % 360;
}
