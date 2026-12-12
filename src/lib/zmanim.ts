// זמני שבת לפי עיר — חישוב אסטרונומי מקומי (אלגוריתם הזריחה/שקיעה של ה-Almanac for Computers), בלי רשת.
// דיוק של כדקה–שתיים; לא תחליף ללוח של רב הקהילה. נבדק ב-selftest.

export interface City {
  id: string;
  he: string;
  lat: number;
  lon: number;
  tz: string;
  /** דקות לפני השקיעה להדלקת נרות לפי המנהג הנפוץ בעיר */
  candles: number;
}

export const CITIES: City[] = [
  { id: "jerusalem", he: "ירושלים", lat: 31.778, lon: 35.235, tz: "Asia/Jerusalem", candles: 40 },
  { id: "tel-aviv", he: "תל אביב", lat: 32.085, lon: 34.781, tz: "Asia/Jerusalem", candles: 18 },
  { id: "bnei-brak", he: "בני ברק", lat: 32.084, lon: 34.833, tz: "Asia/Jerusalem", candles: 18 },
  { id: "haifa", he: "חיפה", lat: 32.794, lon: 34.99, tz: "Asia/Jerusalem", candles: 30 },
  { id: "beer-sheva", he: "באר שבע", lat: 31.252, lon: 34.791, tz: "Asia/Jerusalem", candles: 18 },
  { id: "safed", he: "צפת", lat: 32.965, lon: 35.496, tz: "Asia/Jerusalem", candles: 18 },
  { id: "new-york", he: "ניו יורק", lat: 40.713, lon: -74.006, tz: "America/New_York", candles: 18 },
  { id: "los-angeles", he: "לוס אנג׳לס", lat: 34.052, lon: -118.244, tz: "America/Los_Angeles", candles: 18 },
  { id: "london", he: "לונדון", lat: 51.507, lon: -0.128, tz: "Europe/London", candles: 18 },
  { id: "paris", he: "פריז", lat: 48.857, lon: 2.352, tz: "Europe/Paris", candles: 18 },
  { id: "antwerp", he: "אנטוורפן", lat: 51.219, lon: 4.402, tz: "Europe/Brussels", candles: 18 },
  { id: "moscow", he: "מוסקבה", lat: 55.756, lon: 37.617, tz: "Europe/Moscow", candles: 18 },
  { id: "buenos-aires", he: "בואנוס איירס", lat: -34.604, lon: -58.382, tz: "America/Argentina/Buenos_Aires", candles: 18 },
  { id: "johannesburg", he: "יוהנסבורג", lat: -26.204, lon: 28.047, tz: "Africa/Johannesburg", candles: 18 },
  { id: "melbourne", he: "מלבורן", lat: -37.814, lon: 144.963, tz: "Australia/Melbourne", candles: 18 },
];

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const mod = (x: number, m: number) => ((x % m) + m) % m;

/**
 * זמן (UTC, כ-Date) שבו השמש בזווית zenith מעל/מתחת לאופק, בתאריך האזרחי y-m-d (m: 1–12).
 * zenith: 90.833 = זריחה/שקיעה; 98.5 ≈ צאת הכוכבים (8.5° מתחת לאופק). null בקווי רוחב שבהם זה לא קורה באותו יום.
 */
export function sunTime(y: number, m: number, d: number, lat: number, lon: number, zenith: number, rising: boolean): Date | null {
  const N = Math.floor((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 86_400_000);
  const lngHour = lon / 15;
  const t = N + ((rising ? 6 : 18) - lngHour) / 24;
  const M = 0.9856 * t - 3.289;
  const L = mod(M + 1.916 * Math.sin(rad(M)) + 0.02 * Math.sin(rad(2 * M)) + 282.634, 360);
  let RA = mod(deg(Math.atan(0.91764 * Math.tan(rad(L)))), 360);
  RA = (RA + (Math.floor(L / 90) * 90 - Math.floor(RA / 90) * 90)) / 15;
  const sinDec = 0.39782 * Math.sin(rad(L));
  const cosDec = Math.cos(Math.asin(sinDec));
  const cosH = (Math.cos(rad(zenith)) - sinDec * Math.sin(rad(lat))) / (cosDec * Math.cos(rad(lat)));
  if (cosH > 1 || cosH < -1) return null;
  const H = (rising ? 360 - deg(Math.acos(cosH)) : deg(Math.acos(cosH))) / 15;
  const T = H + RA - 0.06571 * t - 6.622;
  let UT = mod(T - lngHour, 24);
  // השקיעה ב-UTC יכולה "לגלוש" ליום הסמוך (למשל ביבשת אמריקה) — מיישרים לתאריך הקרוב לצהריים המקומיים
  const noonUtc = 12 - lngHour;
  if (UT - noonUtc > 12) UT -= 24;
  if (noonUtc - UT > 12) UT += 24;
  return new Date(Date.UTC(y, m - 1, d) + UT * 3_600_000);
}

export interface ShabbatTimes {
  /** התאריך האזרחי של יום שישי */
  friday: Date;
  candles: Date | null;
  sunsetFri: Date | null;
  /** צאת השבת (צאת הכוכבים, 8.5°) */
  havdalah: Date | null;
}

/** יום שישי הקרוב (כולל היום אם הוא שישי) לתאריך מקומי */
export function nextFriday(from: Date): Date {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7));
  return d;
}

export function shabbatTimes(friday: Date, city: City, candleOffset = city.candles): ShabbatTimes {
  const y = friday.getFullYear(), m = friday.getMonth() + 1, d = friday.getDate();
  const sunset = sunTime(y, m, d, city.lat, city.lon, 90.833, false);
  const sat = new Date(y, m - 1, d + 1);
  const havdalah = sunTime(sat.getFullYear(), sat.getMonth() + 1, sat.getDate(), city.lat, city.lon, 98.5, false);
  return { friday, sunsetFri: sunset, candles: sunset ? new Date(sunset.getTime() - candleOffset * 60_000) : null, havdalah };
}

/** "16:21" בשעון העיר */
export function fmtTime(d: Date | null, tz: string): string {
  if (!d) return "—";
  return new Intl.DateTimeFormat("he-IL", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz }).format(d);
}

export interface DayTimes {
  /** עלות השחר — 16.1° מתחת לאופק */
  alot: Date | null;
  sunrise: Date | null;
  /** סוף זמן קריאת שמע ותפילה — לפי הגר״א (שעות זמניות מהנץ עד השקיעה) */
  shema: Date | null;
  tefila: Date | null;
  chatzot: Date | null;
  minchaGedola: Date | null;
  plag: Date | null;
  sunset: Date | null;
  /** צאת הכוכבים — 8.5° */
  tzeit: Date | null;
}

/** זמני היום לעיר ולתאריך (לוח אזרחי מקומי). שעה זמנית = (שקיעה − הנץ) / 12, שיטת הגר״א */
export function dayTimes(date: Date, city: City): DayTimes {
  const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
  const sun = (z: number, rising: boolean) => sunTime(y, m, d, city.lat, city.lon, z, rising);
  const sunrise = sun(90.833, true);
  const sunset = sun(90.833, false);
  const at = (hours: number) => (sunrise && sunset ? new Date(sunrise.getTime() + ((sunset.getTime() - sunrise.getTime()) / 12) * hours) : null);
  return {
    alot: sun(106.1, true),
    sunrise,
    shema: at(3),
    tefila: at(4),
    chatzot: at(6),
    minchaGedola: at(6.5),
    plag: at(10.75),
    sunset,
    tzeit: sun(98.5, false),
  };
}

export const DAY_TIME_LABELS: [keyof DayTimes, string][] = [
  ["alot", "עלות השחר"],
  ["sunrise", "הנץ החמה"],
  ["shema", "סוף זמן קריאת שמע (גר״א)"],
  ["tefila", "סוף זמן תפילה (גר״א)"],
  ["chatzot", "חצות היום"],
  ["minchaGedola", "מנחה גדולה"],
  ["plag", "פלג המנחה"],
  ["sunset", "שקיעה"],
  ["tzeit", "צאת הכוכבים"],
];
