"use client";

import { sure } from "@/lib/sure";
import { useMemo } from "react";
import { createLocalStore, useClientValue } from "@/lib/local-store";
import { hdate, isoOf, parashaOf, plus, prayerNotes, utc } from "@/lib/hebrew-year";
import { hebrewDate, parseIso } from "@/lib/halacha-days";
import { PARASHOT } from "@/data/parashot";
import PrintButton from "@/components/school/PrintButton";

/** מה אומרים בשבת הזו: גשם או טל, ראש חודש, חנוכה, ושבת שמברכים בה את החודש (חוץ מתשרי) */
function notes(iso: string): string {
  const d = utc(iso), out = prayerNotes(hdate(d)).filter((x) => !x.startsWith("ברכ") && !x.startsWith("ברך"));
  for (let i = 1; i <= 7; i++) { const h = hdate(plus(d, i)); if (h.d === 1 && !h.m.startsWith("Tish")) { const two = hdate(plus(d, i - 1)).d === 30, days = (two && i > 1 ? [i - 1, i] : [i]).map((n) => ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"][(n - 1) % 7]); out.push(`מברכים את החודש, ראש חודש ביום ${days.join(" וביום ")}`); } }
  return out.join(" · ");
}
const ALIYOT = ["כהן", "לוי", "שלישי", "רביעי", "חמישי", "שישי", "שביעי", "מפטיר"];
const LEAD = ["קבלת שבת", "ערבית", "שחרית", "קורא בתורה", "מוסף", "מנחה"];
const TIMES = ["הדלקת נרות", "מנחה וקבלת שבת", "שחרית", "שיעור", "מנחה", "ערבית וצאת השבת"];
type Sheet = Record<string, string>;
const store = createLocalStore<Sheet>("sefer:gabbai", {}, (r) => (r && typeof r === "object" && !Array.isArray(r) ? (Object.fromEntries(Object.entries(r).filter(([, v]) => typeof v === "string").slice(0, 80).map(([k, v]) => [k, (v as string).slice(0, 1200)])) as Sheet) : {}));
const nextShabbat = () => { const n = new Date(); let d = utc(`${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`); while (d.getUTCDay() !== 6) d = plus(d, 1); return isoOf(d); };

export default function GabbaiSheet() {
  const s = store.use(), first = useClientValue(nextShabbat, ""), iso = s.date && s.date >= first ? s.date : first, set = (k: string, v: string) => store.set((x) => ({ ...x, [k]: v }));
  const week = useMemo(() => (iso ? { p: parashaOf(utc(iso)).map((n) => PARASHOT[n - 1].he).join(", "), he: hebrewDate(parseIso(iso)!) } : { p: "", he: "" }), [iso]);
  const row = (k: string, l: string) => <li key={k}><label><span>{l}</span><input value={s[k] ?? ""} maxLength={80} onChange={(e) => set(k, e.target.value)} /></label></li>;
  const move = (n: number) => { const d = isoOf(plus(utc(iso), n)); if (d >= first) set("date", d); };
  const clear = async () => { if (await sure("לנקות את שמות העולים ובעלי התפילה? הזמנים, האזכרות וההודעות יישארו.")) store.set((x) => Object.fromEntries(Object.entries(x).filter(([k]) => !/^[al]\d/.test(k)))); };
  const B = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg hover:border-accent disabled:opacity-50";
  return (
    <div className="mt-8" data-gabbai>
      <div className="no-print mb-6 flex flex-wrap gap-3"><button type="button" className={B} onClick={() => move(-7)} disabled={!iso || iso <= first}>השבת הקודמת</button><button type="button" className={B} onClick={() => move(7)}>השבת הבאה</button><button type="button" className={B} onClick={clear}>ניקוי השמות</button><PrintButton label="הדפסה" primary /></div>
      <div className="gab">
        <div className="gab-h"><input aria-label="שם בית הכנסת" placeholder="שם בית הכנסת" maxLength={60} value={s.name ?? ""} onChange={(e) => set("name", e.target.value)} /><h2>{week.p ? `שבת פרשת ${week.p}` : "שבת חג"}</h2><p>{week.he}</p>{iso && <p className="gab-n">{notes(iso)}</p>}</div>
        <div className="gab-g">
          <section><h3>עליות לתורה</h3><ol>{ALIYOT.map((l, i) => row(`a${i}`, l))}</ol></section>
          <section><h3>בעלי תפילה</h3><ul>{LEAD.map((l, i) => row(`l${i}`, l))}</ul><h3 className="gab-2">זמנים</h3><ul>{TIMES.map((l, i) => row(`t${i}`, l))}</ul></section>
        </div>
        {[["mem", "אזכרות השבוע"], ["msg", "הודעות"]].map(([k, l]) => <label key={k} className="gab-t" data-empty={s[k]?.trim() ? undefined : ""}><span>{l}</span><textarea rows={Math.max(3, (s[k] ?? "").split("\n").length)} maxLength={1200} value={s[k] ?? ""} onChange={(e) => set(k, e.target.value)} /></label>)}
      </div>
    </div>
  );
}
