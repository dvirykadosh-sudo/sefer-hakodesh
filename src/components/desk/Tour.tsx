"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

const KEY = "sefer:tour", EV = "sefer:tour-start";
type Step = [sel: string, title: string, text: string];
const HOME: Step[] = [
  ["header button[aria-label^='חיפוש ושאלה']", "מחפשים ושואלים", "כותבים מראה מקום, מפרש או שאלה רגילה. התשובה מגיעה מהמקורות. במחשב אפשר גם Ctrl ו־K."],
  ["header button[aria-label='מצב קלף']", "שלושה מראות", "אור, קלף ולילה. הבחירה נשמרת במכשיר."],
  ["header button[aria-label^='פתיחת התפריט']", "כל האתר", "כאן כל הדפים, לפי נושא: שבת ותפילה, ילדים וכיתה, לימוד יומי ועוד."],
  ["[data-doors]", "מה תרצו לעשות?", "שישה שערים לדברים שעושים הכי הרבה."],
  ["[data-day-verse]", "פסוק היום", "מתחלף בכל יום. אפשר לפתוח אותו בלימוד."],
];
const STUDY: Step[] = [
  ["button.seg-num[data-n='1']", "לוחצים על פסוק", "הפסוק מסומן, והמפרשים שלו נפתחים."],
  ["aside[aria-label='מפרשים ומחלוקות']", "המפרשים והמחלוקות", "מי אומר מה, ומה יוצא מזה. למעלה עוברים בין מחלוקות, מפרשים וקשרים."],
  [".st-fab", "אל המפרשים", "בטלפון הכפתור הזה פותח את גיליון המפרשים של הפסוק."],
  ["[data-heat]", "מפת הפרק", "כל משבצת היא פסוק. ככל שהיא בהירה יותר, יש עליו יותר פירושים."],
  ["[data-modes]", "מצבי קריאה", "ריכוז, אור נר, שוליים ועוד דרכים להציג את הטקסט."],
  ["[data-tools-toggle]", "כלים", "מהדורות, טעמים, דף מקורות, הדפסה ועוד."],
];
export function StartTour({ to, label }: { to: string; label: string }) {
  const router = useRouter(), path = usePathname();
  return <button type="button" className="btn btn-1" data-start-tour onClick={() => { try { sessionStorage.setItem(KEY, to); } catch { /* אין אחסון */ } if (path === to) dispatchEvent(new Event(EV)); else router.push(to); }}>{label}</button>;
}
/** זרקור שעובר בין חלקי הדף. מופעל רק כשמבקשים */
export default function Tour() {
  const path = usePathname() ?? "/", [list, setList] = useState<Step[]>([]), [i, setI] = useState(0), [r, setR] = useState<DOMRect | null>(null), box = useRef<HTMLDivElement>(null), s = list[i];
  const seen = (q: string) => [...document.querySelectorAll<HTMLElement>(q)].find((e) => e.checkVisibility?.() !== false && e.getBoundingClientRect().width > 0);
  useEffect(() => { const go = () => { let to = ""; try { to = sessionStorage.getItem(KEY) ?? ""; if (to !== path) return; sessionStorage.removeItem(KEY); } catch { return; } setTimeout(() => { setI(0); setList((path === "/" ? HOME : STUDY).filter(([q]) => seen(q))); }, 700); }; setList([]); go(); addEventListener(EV, go); return () => removeEventListener(EV, go); }, [path]);
  const place = useCallback(() => { const e = s && seen(s[0]); if (e) setR(e.getBoundingClientRect()); }, [s]);
  useEffect(() => { if (!s) return; seen(s[0])?.scrollIntoView({ block: "center", behavior: "instant" }); place(); const t = setTimeout(place, 350); box.current?.focus(); addEventListener("scroll", place, true); addEventListener("resize", place); return () => { clearTimeout(t); removeEventListener("scroll", place, true); removeEventListener("resize", place); }; }, [s, place]);
  if (!s || !r) return null;
  const end = () => { setList([]); setR(null); }, pad = 8, bw = Math.min(384, innerWidth - 32), h = Math.min(r.height, innerHeight * 0.55), top0 = Math.max(6, r.top - pad), below = top0 + h + pad * 2 + 14, up = below + 230 > innerHeight, side = r.height > innerHeight * 0.5 && innerWidth > 1000;
  const left = side ? (r.left > innerWidth / 2 ? r.left - bw - 24 : r.right + 24) : Math.min(innerWidth - bw - 16, Math.max(16, r.left + r.width / 2 - bw / 2)), top = side ? innerHeight * 0.3 : up ? Math.max(12, top0 - 235) : below;
  return <div role="dialog" aria-modal="true" aria-label="סיור באתר" data-tour={i} onKeyDown={(e) => { if (e.key === "Escape") end(); else if (e.key === "ArrowLeft") setI((x) => Math.min(list.length - 1, x + 1)); else if (e.key === "ArrowRight") setI((x) => Math.max(0, x - 1)); else if (e.key === "Tab") { const b = [...box.current!.querySelectorAll("button")], k = b.indexOf(document.activeElement as HTMLButtonElement); e.preventDefault(); b[(k + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); return; } else return; e.preventDefault(); e.stopPropagation(); }}>
    <div className="tr-bg" onClick={end} aria-hidden /><div className="tr-hole" style={{ left: Math.max(4, r.left - pad), top: top0, width: Math.min(innerWidth - 8, r.width + pad * 2), height: h + pad * 2 }} aria-hidden />
    <div ref={box} className="tr-box" tabIndex={-1} style={{ left, top }} aria-live="polite"><h2>{s[1]}</h2><p className="mt-2 text-lg leading-relaxed">{s[2]}</p><div>{i < list.length - 1 ? <button type="button" className="btn btn-1" onClick={() => setI(i + 1)} data-tour-next>הבא</button> : <button type="button" className="btn btn-1" onClick={end} data-tour-end>סיום</button>}{i > 0 && <button type="button" className="btn btn-3" onClick={() => setI(i - 1)}>הקודם</button>}<span className="ms-auto text-muted">{i + 1} מתוך {list.length}</span>{i < list.length - 1 && <button type="button" className="min-h-11 underline underline-offset-4" onClick={end}>דילוג</button>}</div></div>
  </div>;
}
