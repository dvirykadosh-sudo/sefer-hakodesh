"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import OpenDesk from "./OpenDesk";
import MiniCover from "@/components/ui/MiniCover";
import { loadHistory, type LastPlace } from "@/lib/progress";
import { settingsStore } from "@/lib/reader";
import { studyHref } from "@/lib/refs";

/** שולחן הלימוד: הספרים שנפתחו בשבוע האחרון, במקום שבו עצרו. למי שחוזר אפשר גם לקצר את דף הבית */
export default function HomeDesk() {
  const [l, setL] = useState<LastPlace[]>([]), short = !!settingsStore.use().shortHome;
  useEffect(() => {
    const seen = new Set<string>(), since = Date.now() - 7 * 86_400_000;
    setL(loadHistory().filter((h) => { const b = h.urlRef.split(".")[0]; return h.ts > since && !seen.has(b) && !!seen.add(b); }).slice(0, 4));
  }, []);
  if (!l.length) return null;
  return (
    <section data-home="desk" className="desk" aria-labelledby="desk" data-desk={l.length}>
      <h2 id="desk" className="font-serif text-4xl font-bold sm:text-6xl">השולחן שלכם</h2>
      <OpenDesk h={l[0]} />
      <ul>{l.slice(1).map((h) => <li key={h.urlRef}><Link href={studyHref(h.segment ? `${h.urlRef}.${h.segment}` : h.urlRef)}><MiniCover urlRef={h.urlRef} /><b>{h.heRef}</b></Link></li>)}</ul>
      <button type="button" aria-pressed={short} onClick={() => settingsStore.set((s) => ({ ...s, shortHome: !short }))} className="press min-h-12 rounded-lg border border-[#f3eddf]/60 px-6 font-semibold">{short ? "להציג את כל דף הבית" : "דף בית קצר, רק מה שצריך בכל יום"}</button>
    </section>
  );
}
