"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { bandOf } from "@/components/home/SeasonBand";
import { useCity } from "@/lib/city-pref";
import { createLocalStore } from "@/lib/local-store";
import { recentPages } from "@/lib/recent-pages";
import { serviceNow } from "@/lib/siddur-day";

type P = { href: string; t: string };
export const pinned = createLocalStore<P[]>("sefer:pins", [], (r) => (Array.isArray(r) ? (r as P[]).filter((x) => typeof x?.href === "string" && x.href.startsWith("/") && typeof x.t === "string").slice(0, 4) : []));
const PRAY: Record<string, string> = { "weekday-shacharit": "שחרית", "weekday-mincha": "מנחה", "weekday-arvit": "ערבית", "shabbat-shacharit": "שחרית של שבת", "shabbat-mincha": "מנחה של שבת", "shabbat-arvit": "ערבית של שבת", "kabbalat-shabbat": "קבלת שבת", havdalah: "הבדלה" };
/** מה מתאים לשעה הזאת */
const HOURS: [number, string, P[]][] = [
  [4, "בוקר טוב", [{ href: "/halacha", t: "ההלכה היומית" }, { href: "/mishnah/day", t: "שתי משניות" }]],
  [11, "באמצע היום", [{ href: "/bracha", t: "מה מברכים?" }, { href: "/week", t: "פרשת השבוע" }]],
  [17, "ערב טוב", [{ href: "/kids", t: "סיפור לילדים" }, { href: "/week", t: "פרשת השבוע" }]],
  [21, "לפני השינה", [{ href: "/siddur/bedtime-shema", t: "קריאת שמע על המיטה" }, { href: "/tehillim", t: "תהילים" }]],
];
/** ראש התפריט: מה עכשיו, ארבעה דפים קבועים, וערימת הדפים האחרונים */
export default function MenuNow({ path }: { path: string }) {
  const city = useCity(), pins = pinned.use(), recent = recentPages.use().filter((r) => r.href !== path), [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  if (!now) return null;
  const h = now.getHours(), slot = [...HOURS].reverse().find(([x]) => h >= x) ?? HOURS[3], s = serviceNow(now, city), band = bandOf(now, city);
  const links: P[] = [...(band ? band.links.slice(0, 2).map(([href, t]) => ({ href, t })) : []), ...(s ? [{ href: `/siddur/${s.id}`, t: PRAY[s.id] ?? "התפילה של עכשיו" }] : []), ...slot[2]].filter((x, i, l) => l.findIndex((y) => y.href === x.href) === i).slice(0, 5);
  const here = recentPages.get().find((r) => r.href === path) ?? { href: path, t: document.title.replace(/\s*[·—|].*$/, "").trim().slice(0, 40) }, on = pins.some((p) => p.href === path);
  const books = recent.filter((r) => /^\/(study|sifrei\/[a-z0-9]+\/|texts\/)/.test(r.href)), L = "press inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-base hover:border-accent";
  return (
    <div className="min-[1180px]:mx-auto min-[1180px]:max-w-7xl" data-menu-now>
      <nav aria-label="מה עכשיו" className="flex flex-wrap items-center gap-2 px-1"><b className="me-2 font-serif text-xl">{band ? band.t : slot[1]}</b>{links.map((x) => <Link key={x.href} href={x.href} className={L}>{x.t}</Link>)}</nav>
      <nav aria-label="הדפים הקבועים שלכם" className="mt-3 flex flex-wrap items-center gap-2 px-1">{pins.map((p) => <span key={p.href} className="inline-flex items-center rounded-lg border border-accent bg-accent-soft"><Link href={p.href} className="inline-flex min-h-11 items-center ps-4 pe-1 text-base font-semibold">{p.t}</Link><button type="button" aria-label={`הסרת ${p.t} מהקבועים`} className="min-h-11 min-w-9 text-muted hover:text-ink" onClick={() => pinned.set((l) => l.filter((x) => x.href !== p.href))}>×</button></span>)}
        {path !== "/" && !on && (pins.length < 4 ? <button type="button" className="min-h-11 px-1 text-base text-accent underline underline-offset-4" onClick={() => pinned.set((l) => [...l, here].slice(0, 4))}>להצמיד את הדף הזה</button> : null)}
        {books[0] && <Link href={books[0].href} className="inline-flex min-h-11 items-center px-1 text-base text-accent underline underline-offset-4">חזרה לספר הקודם: {books[0].t}</Link>}</nav>
      {recent.length > 1 && <nav aria-label="ביקרתם לאחרונה" data-menu-recent><h2 className="mt-4 px-1 text-sm font-semibold text-muted">ביקרתם לאחרונה</h2><ul className="rec">{recent.slice(0, 7).map((r) => <li key={r.href}><Link href={r.href}>{r.t}</Link></li>)}</ul></nav>}
    </div>
  );
}

/** חזרה אל הדף שממנו באתם, בשמו */
export function SmartBack() {
  const [p, setP] = useState<P | null>(null);
  useEffect(() => { const l = recentPages.get().filter((r) => r.href !== location.pathname); setP(l[0] && window.history.length > 1 ? l[0] : null); }, []);
  return p ? <Link href={p.href} className="ms-auto inline-flex min-h-6 items-center gap-1 text-accent hover:underline" data-smart-back>חזרה אל {p.t}</Link> : null;
}
