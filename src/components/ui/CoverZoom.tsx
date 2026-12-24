"use client";

import { useRef } from "react";
import { phoneWallpaper } from "@/lib/cover-tools";
import Icon from "@/components/ui/Icon";

/** לחיצה על הכריכה פותחת אותה בגודל מלא, עם הורדה כתמונה */
export default function CoverZoom({ src, he, children, className = "" }: { src: string; he: string; children: React.ReactNode; className?: string }) {
  const dlg = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" onClick={() => dlg.current?.showModal()} aria-label={`הכריכה של ${he} בגודל מלא`} aria-haspopup="dialog" className={`block cursor-zoom-in text-start ${className}`} data-cover-zoom>
        {children}
      </button>
      <dialog ref={dlg} className="cover-zoom" aria-label={`כריכת ${he}`} onClick={(e) => e.target === e.currentTarget && dlg.current?.close()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={`כריכת ${he}`} loading="lazy" width={720} height={1016} />
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <a href={src} download className="press inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#f3eddf] px-4 font-semibold text-[#0f1a34]"><Icon name="download" /> הורדה</a>
          <button type="button" onClick={() => phoneWallpaper(src, src.replace(/^.*\/|\.webp$/g, ""))} className="press min-h-11 rounded-lg border border-[#f3eddf]/60 px-4 font-semibold" data-wallpaper>טפט לטלפון</button>
          <button type="button" onClick={() => dlg.current?.close()} className="press min-h-11 rounded-lg border border-[#f3eddf]/60 px-4 font-semibold">סגירה</button>
        </div>
      </dialog>
    </>
  );
}
