"use client";
import { useState } from "react";
/** צורות הכתב העברי העתיק, מצוירות לאתר בקווים לפי כתובות מימי בית ראשון */
export const PALEO: Record<string, string> = { א: "M34 9L8 20L34 30M26 4V36", ב: "M28 5L14 14L27 20ZM28 5L26 29Q24 35 11 35", ג: "M26 5L24 36M26 5L12 17", ד: "M27 8L10 24L28 26ZM27 8L28 33", ה: "M28 4L27 36M28 6L10 9M28 14L10 17M28 22L10 25", ו: "M20 36V19M20 19Q10 17 11 6M20 19Q30 17 29 6", ז: "M10 9H30M10 31H30M20 9V31", ח: "M12 5V35M28 5V35M12 9L28 11M12 19L28 21M12 29L28 31", ט: "M20 6A14 14 0 1 0 20 34A14 14 0 1 0 20 6M10 10L30 30M30 10L10 30", י: "M10 9L28 6L25 34L10 33M27 20L13 21", כ: "M28 4L25 36M26 19L10 6M26 19L9 19", ל: "M25 4L16 27Q15 36 28 32", מ: "M6 8L12 18L17 8L22 18L29 7L25 36", נ: "M10 10L15 18L28 9L24 36", ס: "M10 8L30 6M10 16L30 14M10 24L30 22M20 7V36", ע: "M20 8A12 12 0 1 0 20 32A12 12 0 1 0 20 8", פ: "M12 9Q26 2 27 14L23 36", צ: "M28 4V36M28 8L17 12L20 21L9 27", ק: "M20 5A8 8 0 1 0 20 21A8 8 0 1 0 20 5M20 5V37", ר: "M27 5L12 14L27 20M27 5V36", ש: "M5 11L12 28L20 12L28 28L35 11", ת: "M9 9L31 31M31 9L9 31" };
const FIN: Record<string, string> = { ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" };
export const PaleoLetter = ({ l, className = "h-14 w-14" }: { l: string; className?: string }) => <svg viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PALEO[FIN[l] ?? l]} /></svg>;
export function PaleoWrite() {
  const [q, setQ] = useState("שלום"), w = [...q].filter((c) => /[א-ת ]/.test(c));
  return <div className="mt-4" data-paleo-write><label className="block text-lg">מילה או שם<input value={q} maxLength={24} onChange={(e) => setQ(e.target.value)} className="mt-1 block min-h-12 w-full max-w-md rounded-lg border border-line bg-surface px-4 text-lg" /></label><p className="mt-4 flex min-h-16 flex-wrap items-center gap-1 text-accent" role="img" aria-label={`${q} בכתב העברי העתיק`}>{w.map((c, i) => (c === " " ? <span key={i} className="w-6" /> : <PaleoLetter key={i} l={c} />))}</p></div>;
}
export function PaleoGuess({ words }: { words: string[] }) {
  const [i, setI] = useState(0), [show, setShow] = useState(false), w = words[i % words.length];
  return <div className="mt-4" data-paleo-guess><p className="flex flex-wrap text-accent" role="img" aria-label="מילה בכתב העברי העתיק">{[...w].map((c, k) => <PaleoLetter key={k} l={c} />)}</p><p role="status" className="mt-2 min-h-10 font-serif text-3xl font-bold">{show ? w : ""}</p><p className="flex gap-3">{show ? <button type="button" className="btn btn-1" onClick={() => { setI(i + 1); setShow(false); }}>למילה הבאה</button> : <button type="button" className="btn btn-1" onClick={() => setShow(true)}>לתשובה</button>}</p></div>;
}
