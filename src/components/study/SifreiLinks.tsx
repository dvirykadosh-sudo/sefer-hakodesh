"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Info { code?: string; unit: string | null; essays: number; verses: Record<string, number> }
const cache = new Map<string, Promise<Info>>();
/** המאמרים שבספרי הקודש על הפרק הפתוח במסך הלימוד */
function useSifrei(ref: string | null): Info | null {
  const [d, setD] = useState<Info | null>(null);
  useEffect(() => {
    if (!ref) return;
    let live = true;
    if (!cache.has(ref)) cache.set(ref, fetch(`/api/sifrei/verses?ref=${encodeURIComponent(ref)}`).then((r) => { if (!r.ok) throw new Error(); return r.json(); }));
    cache.get(ref)!.then((x) => live && setD(x), () => cache.delete(ref));
    return () => { live = false; };
  }, [ref]);
  return d;
}
const num = (n: number) => (n === 1 ? "מאמר אחד" : `${n} מאמרים`);

export function SifreiChapterLink({ urlRef }: { urlRef: string }) {
  const d = useSifrei(urlRef);
  // המקום נשמר מראש, כדי שהטקסט לא יקפוץ למטה כשהקישור מגיע
  if (!d) return <span className="invisible inline-flex h-9 items-center whitespace-nowrap px-2.5 text-sm font-semibold" aria-hidden>10 מאמרים על הפרק</span>;
  if (!d.unit || !d.essays) return null;
  return <Link href={`/sifrei/${d.code}/${d.unit}`} className="press inline-flex h-9 items-center whitespace-nowrap rounded-lg px-2.5 text-sm font-semibold text-accent hover:bg-surface-2" data-sifrei-chapter>{num(d.essays)} על הפרק</Link>;
}
export function SifreiVerseLink({ urlRef, n }: { urlRef: string; n: number }) {
  const d = useSifrei(urlRef);
  const c = d?.verses[n];
  if (!d?.code || !c) return null;
  return <Link href={`/sifrei/pasuk?ref=${d.code}.${urlRef.split(".")[1]}.${n}`} onClick={(e) => e.stopPropagation()} className="no-print mt-1 inline-block py-1 font-sans text-sm font-semibold text-accent underline-offset-4 hover:underline" data-sifrei-verse>{num(c)} שמביאים את הפסוק</Link>;
}
