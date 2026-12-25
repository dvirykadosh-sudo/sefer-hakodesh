"use client";

import { useState } from "react";
import PrintButton from "@/components/school/PrintButton";

const ART = ["olive", "spring", "sunrise-scroll", "harvest"];
export default function VerseCards({ sets }: { sets: { id: string; t: string; v: { he: string; x: string }[] }[] }) {
  const [id, setId] = useState(sets[0].id), [kind, setKind] = useState<"note" | "mark">("note"), [msg, setMsg] = useState("");
  const l = sets.find((s) => s.id === id)!.v, B = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-bg";
  return (
    <div className="mt-8" data-verse-cards={kind}>
      <div className="no-print space-y-4">
        <div role="group" aria-label="סוג" className="flex flex-wrap gap-2"><button type="button" className={B} aria-pressed={kind === "note"} onClick={() => setKind("note")}>פתקים לתיק</button><button type="button" className={B} aria-pressed={kind === "mark"} onClick={() => setKind("mark")}>סימניות</button></div>
        <div role="group" aria-label="נושא" className="flex flex-wrap gap-2">{sets.map((s) => <button key={s.id} type="button" className={B} aria-pressed={id === s.id} onClick={() => setId(s.id)}>{s.t}</button>)}</div>
        <label className="block text-lg">מילה אישית, אם רוצים<input value={msg} maxLength={50} onChange={(e) => setMsg(e.target.value)} placeholder="אוהבים אותך, אבא ואמא" className="mt-1 block min-h-12 w-full max-w-md rounded-lg border border-line bg-surface px-3" /></label>
        <PrintButton label="הדפסה" primary />
      </div>
      <div className={`vc vc-${kind}`}>{(kind === "note" ? l : l.slice(0, 4)).map((v, i) => <div key={v.he} className="vc-c">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {kind === "mark" && <img src={`/scenes/${ART[i % 4]}-s.webp`} alt="" width={800} height={450} />}
        <p className="vc-v">{v.x}</p><p className="vc-r">{v.he}</p>{msg.trim() && <p className="vc-m">{msg.trim()}</p>}</div>)}</div>
    </div>
  );
}
