"use client";
import Link from "next/link";
import { useState } from "react";
import { useClientValue } from "@/lib/local-store";
import { myWordsStore } from "@/lib/my-words";
import { countOf } from "@/lib/count";
export default function MyWords() {
  const ready = useClientValue(() => true, false), l = myWordsStore.use(), [i, setI] = useState(-1), [show, setShow] = useState(false), [deck, setDeck] = useState<string[]>([]);
  if (!ready) return <p className="mt-8 min-h-40 text-lg text-muted">טוען…</p>;
  if (!l.length) return <div className="mt-8 max-w-2xl text-lg leading-relaxed"><p>עוד אין כאן מילים. בזמן הלימוד לוחצים פעמיים על מילה, והיא נשמרת כאן עם הפירוש שלה. גם מילה שמחפשים במילון נשמרת.</p><p className="mt-4 flex flex-wrap gap-3"><Link href="/study/Genesis.1" className="btn btn-1">לבראשית, פרק א׳</Link><Link href="/dictionary" className="btn btn-2">למילון</Link></p></div>;
  const c = l.find((x) => x.w === deck[i]), next = (ok: boolean) => { if (c) myWordsStore.set((a) => a.map((x) => (x.w === c.w ? { ...x, ok: ok ? (x.ok ?? 0) + 1 : 0 } : x))); setShow(false); setI(i + 1); };
  return <div data-my-words>
    <section aria-labelledby="mw-p" className="no-print mt-8 border-y border-line py-6"><h2 id="mw-p" className="font-serif text-3xl font-bold">חזרה</h2>
      {c ? <div className="mt-3" aria-live="polite"><p className="text-muted">מילה {i + 1} מתוך {deck.length}</p><p className="mt-2 font-serif text-5xl font-bold">{c.w}</p>{show ? <><p className="mt-3 max-w-2xl text-xl" dir="auto">{c.m}</p><p className="mt-4 flex gap-3"><button type="button" className="btn btn-1" onClick={() => next(true)}>ידעתי</button><button type="button" className="btn btn-2" onClick={() => next(false)}>עוד לא</button></p></> : <button type="button" className="btn btn-1 mt-4" onClick={() => setShow(true)}>לפירוש</button>}</div>
        : <>{i >= 0 && <p role="status" className="mt-2 text-lg">סיימתם את הסבב.</p>}<button type="button" className="btn btn-1 mt-3" onClick={() => { setDeck([...l].sort((a, b) => (a.ok ?? 0) - (b.ok ?? 0) || a.at - b.at).slice(0, 12).map((x) => x.w)); setI(0); setShow(false); }}>{i >= 0 ? "סבב נוסף" : "להתחיל חזרה"}</button></>}
    </section>
    <h2 className="mt-8 font-serif text-3xl font-bold">{countOf(l.length, "מילים")}</h2>
    <ul className="mt-2">{l.map((x) => <li key={x.w} className="grid grid-cols-[1fr_auto] gap-x-4 border-t border-line py-3"><div><b className="font-serif text-2xl">{x.w}</b>{(x.ok ?? 0) > 1 && <span className="text-muted"> ידועה</span>}<p dir="auto" className="text-start">{x.m}</p>{x.r && <Link href={`/study/${x.r}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">למקום שבו שאלתם</Link>}</div><button type="button" className="no-print min-h-11 px-3 text-muted hover:text-ink" aria-label={`להסיר את ${x.w}`} onClick={() => myWordsStore.set((a) => a.filter((y) => y.w !== x.w))}>להסיר</button></li>)}</ul>
  </div>;
}
