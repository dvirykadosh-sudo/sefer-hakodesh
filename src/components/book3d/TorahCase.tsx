"use client";

import Link from "next/link";
import { useState } from "react";

/** ספר תורה בתיק עץ, כמנהג עדות המזרח: התיק נפתח לשניים והקלף גלוי */
export default function TorahCase({ text, he, href }: { text: string[]; he: string; href: string }) {
  const [on, setOn] = useState(false);
  const half = (s: "r" | "l") => <div className={`tk3-h tk3-${s}`} aria-hidden>{[0, 1, 2, 3].map((i) => <i key={i} style={{ ["--i" as string]: i }}><b /></i>)}</div>;
  return (
    <div data-torah-case={on ? "open" : "closed"}>
      <div className="tk3" data-on={on || undefined} onClick={() => setOn(true)}>
        <div className="tk3-b">{half("r")}{half("l")}
          <div className="tk3-top" aria-hidden><svg viewBox="0 0 300 120"><path d="M60 118V78l-10-14 10-18 10 18-10 14M150 118V54l-15-20L150 6l15 28-15 20M240 118V78l-10-14 10-18 10 18-10 14" fill="#d9b04e" stroke="#7c5410" strokeWidth="3" /><circle cx="60" cy="42" r="6" fill="#f2d57c" /><circle cx="150" cy="6" r="6" fill="#f2d57c" /><circle cx="240" cy="42" r="6" fill="#f2d57c" /></svg></div>
          <div className="tk3-k" inert={!on}><div>{text.map((t, i) => <p key={i}>{t}</p>)}</div></div>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-3"><button type="button" className="press min-h-12 rounded-lg bg-accent px-7 text-lg font-bold text-bg" onClick={() => setOn(!on)}>{on ? "סגירת התיק" : "פתיחת התיק"}</button><Link href={href} className="press inline-flex min-h-12 items-center rounded-lg border border-line px-5 text-lg">לקריאה: {he}</Link></div>
    </div>
  );
}
