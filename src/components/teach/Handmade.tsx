"use client";

import { useState } from "react";
import { STONES } from "@/components/play/games";
import { SIGNS } from "@/components/world/Tribes";
import { ART } from "@/data/kid-art";
import SchoolHead from "./School";

const Art = ({ k, line = false }: { k: string; line?: boolean }) => <svg viewBox="0 0 100 100" className={`k-art${line ? " k-line" : ""}`} aria-hidden dangerouslySetInnerHTML={{ __html: ART[k] }} />;

/** דגלי השבטים: שניים בדף, לצביעה ולתלייה */
export function FlagSheets() {
  return <>{Array.from({ length: 6 }, (_, i) => (
    <section key={i} className="tp tp-flags" aria-label={`דף דגלים ${i + 1}`}>
      {STONES.slice(i * 2, i * 2 + 2).map((s) => <div key={s.t} className="tp-flag"><i aria-hidden /><div><svg viewBox="0 0 100 100" className="k-art k-line" aria-hidden>{SIGNS[s.t]}</svg><b>{s.t}</b><p>צבע הדגל: {s.col}. האבן בחושן: {s.s}.</p></div></div>)}
    </section>
  ))}</>;
}

const FRAMES: [string, string][] = [["gold", "זהב"], ["vine", "גפן ורימונים"], ["sky", "כוכבים"], ["tablets", "תכלת וארגמן"]];
export function FramePicker({ value, on }: { value: string; on: (v: string) => void }) {
  return <div role="radiogroup" aria-label="מסגרת" className="tch-frames">{FRAMES.map(([id, t]) => <button key={id} type="button" role="radio" aria-checked={value === id} onClick={() => on(id)}><span className={`cf cf-${id}`} aria-hidden />{t}</button>)}</div>;
}

const OCC: [string, string, string, string][] = [
  ["shabbat", "שבת שלום", "לכבוד השבת הכנתי לכם כרטיס", "cup"], ["thanks", "תודה", "תודה על כל מה שאתם עושים בשבילי", "heart"], ["mazal", "מזל טוב", "איזה כיף לשמוח יחד איתכם", "flower"],
  ["shana", "שנה טובה", "שתהיה לכם שנה טובה ומתוקה", "pomegranate"], ["pesach", "חג שמח", "חג פסח כשר ושמח", "matza"], ["refua", "רפואה שלמה", "מתגעגעים ומתפללים עליכם", "sun"],
];
/** כרטיס ברכה מדף אחד: מקפלים לשניים ועוד פעם לשניים. החלק העליון הפוך כדי שיתיישר בקיפול */
export function GreetingSheet() {
  const [i, setI] = useState(0), [to, setTo] = useState("סבא וסבתא"), [from, setFrom] = useState(""), [, t, x, a] = OCC[i], art = ART[a] ? a : "star";
  return (
    <>
      <div className="no-print tch-tools">
        <div role="group" aria-label="לרגל מה">{OCC.map((o, k) => <button key={o[0]} type="button" className="btn btn-2" aria-pressed={k === i} onClick={() => setI(k)}>{o[1]}</button>)}</div>
        <label>אל<input value={to} maxLength={30} onChange={(e) => setTo(e.target.value)} /></label><label>מאת<input value={from} maxLength={30} onChange={(e) => setFrom(e.target.value)} placeholder="אפשר גם לכתוב ביד" /></label>
      </div>
      <section className="tp tp-greet" aria-label="כרטיס ברכה">
        <div className="tp-g-in"><div><p className="tp-g-to">{to || "‏"},</p><p>{x}.</p></div><div><p className="tp-g-line" /><p className="tp-g-line" /><p className="tp-g-line" /><p>באהבה, {from || "____________"}</p></div></div>
        <div className="tp-g-out"><div className="tp-g-front"><b>{t}</b><Art k={art} line /><p>{to && `אל ${to}`}</p></div><div className="tp-g-back"><Art k="star" line /><p>נוצר באהבה{from && ` בידי ${from}`}</p></div></div>
      </section>
      <p className="no-print tch-note">מדפיסים, צובעים את הציור, מקפלים את החצי העליון אחורה ואז את הדף לשניים. הברכה תהיה בפנים.</p>
    </>
  );
}
export { SchoolHead };
