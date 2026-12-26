"use client";
/** חלון אישור אחיד: כותרת, מה בדיוק יקרה, ושמות ברורים לשני הכפתורים. null = סגרו בלי להחליט */
export interface SureAsk { title: string; what?: string; ok?: string; no?: string; soft?: boolean; done: (v: boolean | null) => void }
let host: ((a: SureAsk) => void) | null = null;
export const setSureHost = (h: typeof host) => { host = h; };
/** מחלק ״שאלה? הסבר״ לכותרת ולתיאור */
export function askSure(title: string, o: Omit<SureAsk, "title" | "done"> = {}): Promise<boolean | null> {
  if (!host) return Promise.resolve(window.confirm([title, o.what].filter(Boolean).join("\n\n")));
  return new Promise((done) => host!({ title, ...o, done }));
}
export const sure = async (text: string, ok = "כן, להמשיך"): Promise<boolean> => { const i = text.indexOf("? "), t = i > 0 ? text.slice(0, i + 1) : text, w = i > 0 ? text.slice(i + 2) : undefined; return (await askSure(t, { what: w, ok })) === true; };
