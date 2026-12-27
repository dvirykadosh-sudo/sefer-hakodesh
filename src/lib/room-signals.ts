// אותות בחדר חברותא שעוברים כהודעות רגילות: מוביל הלימוד, שם החדר והדגשות משותפות. פונקציות טהורות.

import { HIGHLIGHT_COLORS, type HighlightColor } from "./reader";

export const LEAD_ON = "🎓 מוביל/ה את הלימוד";
export const LEAD_OFF = "🎓 סיום ההובלה";
export const TITLE = "🏷️ שם החדר: ";
export const SUMMARY = "סיכום הלימוד: ";
const CLOCK = "סבב דוברים: ";
export const CLOCK_OFF = "השעון נעצר";
const MARK = "🖍️ הדגשה: ";
const NONE = "ללא";

export const titleText = (t: string) => TITLE + t.trim().slice(0, 40);
export const markText = (c: HighlightColor | null) => MARK + (c ? HIGHLIGHT_COLORS.find((x) => x.id === c)!.label : NONE);
export const isSignal = (text: string): boolean => text === LEAD_ON || text === LEAD_OFF || text === CLOCK_OFF || text.startsWith(CLOCK) || text.startsWith(SUMMARY) || text.startsWith(TITLE) || text.startsWith(MARK);

export interface RoomSignals {
  leader: string | null;
  title: string | null;
  /** הדגשות משותפות בדף הנוכחי: קטע → צבע */
  marks: Map<number, HighlightColor>;
}

export function roomSignals(messages: { name: string; text: string; segment: number | null; urlRef: string | null }[], urlRef: string): RoomSignals {
  const out: RoomSignals = { leader: null, title: null, marks: new Map() };
  for (const m of messages) {
    if (m.text === LEAD_ON) out.leader = m.name;
    else if (m.text === LEAD_OFF) out.leader = null;
    else if (m.text.startsWith(TITLE)) out.title = m.text.slice(TITLE.length) || null;
    else if (m.text.startsWith(MARK) && m.segment && m.urlRef === urlRef) {
      const c = HIGHLIGHT_COLORS.find((x) => x.label === m.text.slice(MARK.length));
      if (c) out.marks.set(m.segment, c.id);
      else out.marks.delete(m.segment);
    }
  }
  return out;
}

/** סבב דוברים: כמה דקות לכל אחד, ובאיזה סדר. זמן ההתחלה הוא זמן ההודעה בשרת, ולכן השעון זהה אצל כולם */
export const clockText = (min: number, names: string[]) => `${CLOCK}${min} דקות לכל אחד: ${names.map((n) => n.replace(/,/g, " ")).join(", ")}`.slice(0, 600);
export interface RoomClock { at: number; min: number; names: string[] }
export function roomClock(messages: { text: string; at: number }[]): RoomClock | null {
  let out: RoomClock | null = null;
  for (const m of messages) { if (m.text === CLOCK_OFF) out = null; else if (m.text.startsWith(CLOCK)) { const x = /^(\d+) דקות לכל אחד: (.+)$/.exec(m.text.slice(CLOCK.length)); if (x) out = { at: m.at, min: Number(x[1]), names: x[2].split(", ") }; } }
  return out;
}
export function clockAt(c: RoomClock, now: number): { who: string; left: number; over: boolean } {
  const s = Math.max(0, Math.floor((now - c.at) / 1000)), i = Math.floor(s / (c.min * 60));
  return i >= c.names.length ? { who: "", left: 0, over: true } : { who: c.names[i], left: c.min * 60 - (s % (c.min * 60)), over: false };
}
export function summaryOf(messages: { name: string; text: string; urlRef: string | null }[], urlRef: string): { name: string; text: string } | null {
  const m = messages.filter((x) => x.urlRef === urlRef && x.text.startsWith(SUMMARY)).at(-1);
  return m ? { name: m.name, text: m.text.slice(SUMMARY.length) } : null;
}
