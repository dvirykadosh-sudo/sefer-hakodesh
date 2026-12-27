"use client";
import ALT from "@/data/scene-alt.json";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { saveBlob } from "@/lib/save-blob";
import { phoneWallpaper } from "@/lib/cover-tools";
import { toast } from "@/lib/toast";
import { SCENE_LIST } from "@/data/scenes-list";

const ALL = SCENE_LIST.flatMap(([, l]) => l);
/** גלריה: קיר ציורים, ולחיצה פותחת ציור במסך מלא */
export default function Gallery() {
  const [i, setI] = useState<number | null>(null), dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = dlg.current; if (!d) return; if (i !== null && !d.open) d.showModal(); if (i === null && d.open) d.close(); }, [i]);
  const step = (n: number) => setI((v) => (v === null ? v : (v + n + ALL.length) % ALL.length));
  const save = async (id: string) => {
    try {
      const im = new Image(); im.src = `/scenes/${id}.webp`; await im.decode();
      const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext("2d")!.drawImage(im, 0, 0);
      const b = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.92)); if (!b) throw new Error();
      saveBlob(b, `${id}.jpg`); toast("הציור ירד למכשיר");
    } catch { toast("הציור לא נשמר. נסו שוב."); }
  };
  const B = "press min-h-12 rounded-lg border border-[#f3eddf]/50 px-5 font-semibold text-[#f3eddf]", cur = i === null ? null : ALL[i];
  return (
    <div data-gallery>
      {SCENE_LIST.map(([t, l]) => <section key={t} className="mt-14" aria-label={t}><h2 className="font-serif text-4xl font-bold">{t}</h2>
        <ul className="museum mt-5">{l.map(([id, he]) => <li key={id}><button type="button" className="press" onClick={() => setI(ALL.findIndex((x) => x[0] === id))}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/scenes/${id}-s.webp`} alt={(ALT as Record<string, string>)[id] ?? ""} width={800} height={450} loading="lazy" /><span>{he}</span></button></li>)}</ul></section>)}
      <dialog ref={dlg} className="museum-open" aria-label={cur?.[1] ?? "ציור"} onClose={() => setI(null)} onKeyDown={(e) => { if (e.key === "ArrowLeft") step(1); if (e.key === "ArrowRight") step(-1); }}>
        {cur && <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/scenes/${cur[0]}.webp`} alt={(ALT as Record<string, string>)[cur[0]] ?? cur[1]} />
          <div><h2 className="font-serif text-3xl font-bold">{cur[1]}</h2><p className="mx-auto mt-1 max-w-xl text-lg" data-alt>{(ALT as Record<string, string>)[cur[0]]}</p><p className="mt-3 flex flex-wrap justify-center gap-2"><button type="button" className={B} onClick={() => step(-1)}>הקודם</button><button type="button" className={B} onClick={() => step(1)}>הבא</button><button type="button" className={B} onClick={() => void save(cur[0])}>רקע למחשב</button><button type="button" className={B} onClick={() => void phoneWallpaper(`/scenes/${cur[0]}.webp`, cur[0])}>רקע לטלפון</button><Link className={`${B} inline-flex items-center`} href={`/card?s=${cur[0]}`}>לכתוב עליו פסוק</Link><button type="button" className={B} onClick={() => setI(null)}>סגירה</button></p></div></>}
      </dialog>
    </div>
  );
}
