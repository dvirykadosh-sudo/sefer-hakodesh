"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "@/lib/toast";

type Pip = { requestWindow: (o: { width: number; height: number }) => Promise<Window> };
/** ההלכה היומית בחלון קטן שנשאר מעל כל החלונות. בדפדפן שלא תומך: חלון קטן רגיל */
export default function HalachaFloat({ title, html, href }: { title: string; html: string[]; href: string }) {
  const [win, setWin] = useState<Window | null>(null), [ok, setOk] = useState(false), w = useRef<Window | null>(null);
  useEffect(() => { setOk(matchMedia("(min-width: 1024px)").matches); return () => w.current?.close(); }, []);
  if (!ok || !html.length) return null;
  const open = async () => {
    if (w.current && !w.current.closed) { w.current.close(); return; }
    try {
      const pip = (window as unknown as { documentPictureInPicture?: Pip }).documentPictureInPicture, n = pip ? await pip.requestWindow({ width: 400, height: 460 }) : window.open("", "sefer-halacha", "popup,width=420,height=500");
      if (!n) return toast("הדפדפן חסם את החלון. אפשר לאשר חלונות קופצים לאתר", "⚠️");
      document.querySelectorAll<HTMLElement>('link[rel="stylesheet"], style').forEach((s) => n.document.head.append(s.cloneNode(true)));
      const h = document.documentElement, t = n.document.documentElement; t.lang = "he"; t.dir = "rtl"; t.className = h.className; for (const [k, v] of Object.entries(h.dataset)) if (k === "theme" || k === "contrast") t.dataset[k] = v; n.document.title = title; n.document.body.className = "hf";
      n.addEventListener("pagehide", () => { w.current = null; setWin(null); }); w.current = n; setWin(n);
    } catch { toast("החלון הקטן לא נפתח בדפדפן הזה", "⚠️"); }
  };
  return <><p className="no-print mt-4 text-center"><button type="button" className="btn btn-2" onClick={() => void open()} aria-pressed={!!win} data-halacha-float>{win ? "סגירת החלון הקטן" : "בחלון קטן שנשאר על המסך"}</button></p>{win && createPortal(<main><h1>{title}</h1>{html.map((x, i) => <p key={i} className="sefaria-html" dangerouslySetInnerHTML={{ __html: x }} />)}<p className="hf-e"><a href={new URL(href, location.origin).href} target="_blank" rel="noopener">לדף המלא. למעשה שואלים רב</a></p></main>, win.document.body)}</>;
}
