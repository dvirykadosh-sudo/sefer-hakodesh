/** חברותא קבועה: הזמנה כתובה וקובץ יומן שחוזר בכל שבוע */
export interface Weekly { what: string; day: number; time: string; min: number; place: string; from: string }
export const WEEK = ["יום ראשון", "יום שני", "יום שלישי", "יום רביעי", "יום חמישי", "יום שישי"];
export const inviteText = (f: Weekly) => `בואו נלמד יחד: ${f.what.trim()}.\nבכל ${WEEK[f.day]} בשעה ${f.time}, ${f.min} דקות.${f.place.trim() ? `\nאיפה: ${f.place.trim()}` : ""}${f.from.trim() ? `\n${f.from.trim()}` : ""}`;
const p = (n: number) => String(n).padStart(2, "0"), esc = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
const stamp = (d: Date) => `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`;
export function weeklyIcs(f: Weekly, now: Date): string {
  const [h, m] = f.time.split(":").map(Number), a = new Date(now); a.setHours(h, m, 0, 0); a.setDate(a.getDate() + ((f.day - a.getDay() + 7) % 7)); if (a <= now) a.setDate(a.getDate() + 7);
  const b = new Date(a.getTime() + f.min * 60_000);
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sefer HaKodesh//Chavruta//HE", "BEGIN:VEVENT", `UID:chavruta-${a.getTime()}@sefer-hakodesh`, `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART:${stamp(a)}`, `DTEND:${stamp(b)}`, "RRULE:FREQ=WEEKLY", `SUMMARY:${esc(`חברותא: ${f.what.trim()}`)}`, ...(f.place.trim() ? [`LOCATION:${esc(f.place.trim())}`] : []), "BEGIN:VALARM", "TRIGGER:-PT15M", "ACTION:DISPLAY", "DESCRIPTION:חברותא", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}
