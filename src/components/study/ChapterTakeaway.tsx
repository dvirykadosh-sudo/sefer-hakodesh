"use client";

import { useState } from "react";
import { addStudyEntry, studyLogStore } from "@/lib/study-log";

/** בסוף הפרק: משפט אחד שלמדנו ושאלה למחר. בביקור הבא הם מוצגים כאן */
export default function ChapterTakeaway({ urlRef, he }: { urlRef: string; he: string }) {
  const mine = studyLogStore.use().filter((e) => e.ref === urlRef), [got, setGot] = useState(""), [ask, setAsk] = useState(""), F = "mt-1 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-lg";
  return (
    <div className="mx-auto mt-6 max-w-xl text-start" data-takeaway>
      {mine.length > 0 && <ul className="mb-3 space-y-2 text-lg">{mine.map((e) => <li key={e.id} className="border-s-4 border-gold ps-3">{e.got && <p>{e.got}</p>}{e.ask && <p><b>שאלה:</b> {e.ask}{e.ans && <span className="block"><b>תשובה:</b> {e.ans}</span>}</p>}</li>)}</ul>}
      <details><summary className="min-h-11 cursor-pointer py-2 text-center text-accent underline underline-offset-4">מה למדתי, ומה אשאל מחר</summary>
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (!got.trim() && !ask.trim()) return; addStudyEntry({ min: 0, got: got.trim(), ask: ask.trim(), ref: urlRef, he }); setGot(""); setAsk(""); }}>
          <label className="block">משפט אחד שלמדתי<textarea rows={2} maxLength={500} value={got} onChange={(e) => setGot(e.target.value)} className={F} /></label>
          <label className="block">שאלה למחר<textarea rows={2} maxLength={500} value={ask} onChange={(e) => setAsk(e.target.value)} className={F} /></label>
          <button className="press min-h-12 rounded-lg border border-line bg-surface px-6 font-semibold hover:border-accent">שמירה במכשיר</button>
        </form></details>
    </div>
  );
}
