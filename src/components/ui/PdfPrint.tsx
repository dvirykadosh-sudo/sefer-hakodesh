"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { toast } from "@/lib/toast";

/**
 * הדפסת הקובץ המעוצב עצמו, ולא של הדף שעל המסך.
 * בטלפון נפתח חלון השיתוף של המכשיר, ובו ״הדפסה״ ו״שמירה בקבצים״. במחשב (כרום ואדג׳) נפתח מיד חלון ההדפסה של הקובץ, ובדפדפן אחר הקובץ נפתח בלשונית משלו
 */
export default function PdfPrint({ file, he, className, label = "הדפסת הפרשה (קובץ PDF)" }: { file: string; he: string; className: string; label?: string }) {
  const [busy, setBusy] = useState(false), [ready, setReady] = useState<File | null>(null);
  const url = `/pdf/${file}.pdf`;
  const share = async (f: File) => {
    try { await navigator.share({ files: [f], title: he }); setReady(null); }
    catch (e) {
      // ההורדה ארכה והדפדפן דורש לחיצה חדשה: הקובץ כבר מוכן, ולחיצה נוספת פותחת אותו מיד
      if ((e as Error).name === "NotAllowedError") { setReady(f); toast("הקובץ מוכן. לחצו שוב כדי להדפיס"); }
    }
  };
  const open = async (e: React.MouseEvent) => {
    const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
    if (!matchMedia("(pointer: coarse)").matches && (navigator as Navigator & { pdfViewerEnabled?: boolean }).pdfViewerEnabled && /Chrome\//.test(navigator.userAgent) && !/Electron/.test(navigator.userAgent)) {
      e.preventDefault();
      if (busy) return;
      setBusy(true);
      document.getElementById("pdf-print")?.remove();
      const fr = Object.assign(document.createElement("iframe"), { id: "pdf-print", src: url, title: he });
      fr.style.cssText = "position:fixed;inset-inline-start:0;bottom:0;width:1px;height:1px;border:0;opacity:0";
      fr.setAttribute("aria-hidden", "true"); fr.tabIndex = -1;
      fr.onload = () => setTimeout(() => {
        setBusy(false);
        try { fr.contentWindow!.focus(); fr.contentWindow!.print(); } catch { location.href = url; }
      }, 400);
      fr.onerror = () => { setBusy(false); location.href = url; };
      document.body.append(fr);
      return;
    }
    if (!matchMedia("(pointer: coarse)").matches || !nav.canShare?.({ files: [new File([""], "a.pdf", { type: "application/pdf" })] })) return;
    e.preventDefault();
    if (busy) return;
    if (ready) return void share(ready);
    setBusy(true);
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(String(r.status));
      await share(new File([await r.blob()], `${file}.pdf`, { type: "application/pdf" }));
    } catch { toast("הקובץ לא נטען. בדקו את החיבור ונסו שוב"); }
    setBusy(false);
  };
  return <a href={url} target="_blank" rel="noopener" onClick={open} aria-busy={busy || undefined} className={className} data-pdf-print><Icon name="print" /> {busy ? "הקובץ בדרך…" : ready ? "הקובץ מוכן, להדפסה" : label}</a>;
}
