"use client";

import { useState } from "react";
import InfoDialog from "@/components/ui/InfoDialog";
import QrCode from "@/components/ui/QrCode";
import CopyBox from "./CopyBox";

/** כפתור שיתוף אחד לכל דף: העתקה, הודעה, דואר, קוד לסריקה והדפסה */
export default function ShareAll({ title }: { title: string }) {
  const [url, setUrl] = useState<string | null>(null), t = `${title}, ספר הקודש`, A = "btn btn-2", e = encodeURIComponent;
  return (
    <>
      <button type="button" className="btn btn-3" onClick={() => setUrl(location.origin + location.pathname + location.search)} aria-haspopup="dialog" data-share-all>שיתוף הדף</button>
      {url && <InfoDialog title={`שיתוף: ${title}`} onClose={() => setUrl(null)}>
        <CopyBox text={url} ltr label="העתקת הקישור" />
        <div className="mt-4 grid grid-cols-2 gap-2">
          <a className={A} href={`https://wa.me/?text=${e(`${t}\n${url}`)}`} target="_blank" rel="noreferrer">וואטסאפ</a><a className={A} href={`https://t.me/share/url?url=${e(url)}&text=${e(t)}`} target="_blank" rel="noreferrer">טלגרם</a>
          <a className={A} href={`mailto:?subject=${e(t)}&body=${e(url)}`}>דואר</a><button type="button" className={A} onClick={() => { setUrl(null); setTimeout(() => window.print(), 80); }}>הדפסה</button>
          {typeof navigator !== "undefined" && "share" in navigator && <button type="button" className={`${A} col-span-2`} onClick={() => void navigator.share({ title: t, url }).catch(() => {})}>עוד אפשרויות במכשיר</button>}
        </div>
        <QrCode value={url} label={`קוד לסריקה: ${title}`} className="mx-auto mt-5 w-52 rounded-xl" /><p className="mt-2 text-center">סורקים עם מצלמת הטלפון.</p>
      </InfoDialog>}
    </>
  );
}
