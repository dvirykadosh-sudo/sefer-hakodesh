// אותות בחדר חברותא שעוברים כהודעות רגילות: מוביל הלימוד, שם החדר והדגשות משותפות. פונקציות טהורות.

import { HIGHLIGHT_COLORS, type HighlightColor } from "./reader";

export const LEAD_ON = "🎓 מוביל/ה את הלימוד";
export const LEAD_OFF = "🎓 סיום ההובלה";
export const TITLE = "🏷️ שם החדר: ";
const MARK = "🖍️ הדגשה: ";
const NONE = "ללא";

export const titleText = (t: string) => TITLE + t.trim().slice(0, 40);
export const markText = (c: HighlightColor | null) => MARK + (c ? HIGHLIGHT_COLORS.find((x) => x.id === c)!.label : NONE);
export const isSignal = (text: string): boolean => text === LEAD_ON || text === LEAD_OFF || text.startsWith(TITLE) || text.startsWith(MARK);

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
