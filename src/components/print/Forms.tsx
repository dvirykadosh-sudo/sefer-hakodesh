"use client";

import { useState } from "react";
import { ART } from "@/data/kid-art";
import { createLocalStore } from "@/lib/local-store";

const Art = ({ k }: { k: string }) => <svg viewBox="0 0 100 100" className="k-art" aria-hidden dangerouslySetInnerHTML={{ __html: ART[k] }} />;
/** כרטיסי שולחן לשבת חתן: אוהל נייר, השם משני הצדדים */
export function TentCards({ verse, src }: { verse: string; src: string }) {
  const [pair, setPair] = useState("אברהם ושרה"), [names, setNames] = useState("משפחת כהן\nמשפחת לוי\nסבא וסבתא"), l = names.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 60), pages = Array.from({ length: Math.max(1, Math.ceil(l.length / 3)) }, (_, i) => l.slice(i * 3, i * 3 + 3));
  const Side = ({ n }: { n: string }) => <div className="tent-s"><Art k="flower" /><div><p>שבת חתן · {pair}</p><b>{n}</b><small>{verse} ({src})</small></div><Art k="flower" /></div>;
  return (
    <>
      <div className="no-print tch-tools"><label>שמות החתן והכלה<input value={pair} maxLength={40} onChange={(e) => setPair(e.target.value)} /></label><label className="grow">שמות על השולחנות, שם בכל שורה<textarea value={names} rows={5} onChange={(e) => setNames(e.target.value)} data-tent-names /></label></div>
      {pages.map((p, i) => <section key={i} className="tp tp-tent" aria-label={`כרטיסים, דף ${i + 1}`}>{p.map((n, j) => <div key={`${n}${j}`} className="tent"><div className="tent-up"><Side n={n} /></div><Side n={n} /></div>)}</section>)}
    </>
  );
}
const mem = createLocalStore<{ name: string; date: string; by: string }>("sefer:memorial-page", { name: "", date: "", by: "" });
/** דף לעילוי נשמה: נקי, בלי קישוט מיותר */
export function MemorialSheet({ verse, src }: { verse: string; src: string }) {
  const s = mem.use();
  return (
    <>
      <div className="no-print tch-tools"><label>השם, עם שם ההורים<input value={s.name} maxLength={60} autoComplete="off" onChange={(e) => mem.set({ ...s, name: e.target.value })} data-mem-name /></label><label>יום הפטירה<input value={s.date} maxLength={40} autoComplete="off" placeholder="ט״ז בטבת תשפ״ז" onChange={(e) => mem.set({ ...s, date: e.target.value })} /></label><label>מי לומד<input value={s.by} maxLength={60} autoComplete="off" placeholder="המשפחה והחברים" onChange={(e) => mem.set({ ...s, by: e.target.value })} /></label></div>
      <section className="tp tp-memo" aria-label="דף לעילוי נשמה">
        <svg viewBox="0 0 120 150" className="memo-c" aria-hidden><defs><radialGradient id="mg"><stop offset="0" stopColor="#ffe9a8" /><stop offset="1" stopColor="#ffe9a8" stopOpacity="0" /></radialGradient></defs><circle cx="60" cy="46" r="46" fill="url(#mg)" /><path d="M60 18c14 20 13 34 0 38c-13-4-14-18 0-38Z" fill="#f2b84b" /><path d="M60 34c6 9 6 16 0 18c-6-2-6-9 0-18Z" fill="#fff6dc" /><path d="M60 54v12" stroke="#4a3520" strokeWidth="2.5" /><path d="M36 66h48v58q0 10-24 10t-24-10Z" fill="#f7f0de" stroke="#b39a6a" strokeWidth="2" /><ellipse cx="60" cy="66" rx="24" ry="5" fill="#fffaf0" stroke="#b39a6a" strokeWidth="2" /></svg>
        <blockquote>{verse}</blockquote><cite>{src}</cite><p className="memo-l">לעילוי נשמת</p><h2>{s.name || "‎"}</h2><p>{s.date ? `יום הפטירה: ${s.date}` : "\u00a0"}</p>
        <div className="memo-t"><h3>מה לומדים לעילוי הנשמה</h3>{Array.from({ length: 9 }, (_, i) => <p key={i}><i /><i /></p>)}<div><span>מה לומדים</span><span>מי לומד</span></div></div>
        <p>{s.by && `בלימוד ${s.by}`}</p><p className="memo-e">תנצב״ה</p>
      </section>
    </>
  );
}
