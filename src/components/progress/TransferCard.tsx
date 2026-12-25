"use client";

import { useEffect, useState } from "react";
import SealedBackup from "./SealedBackup";
import QrCode from "@/components/ui/QrCode";
import { QR_MAX_BYTES } from "@/lib/qr";
import { mergeBackupValue } from "@/lib/progress-extras";
import { packJson, shareSupported, unpackJson } from "@/lib/sheet-share";
import { useClientValue } from "@/lib/local-store";
import { copyText } from "@/lib/toast";

/** מה עובר: התקדמות, תוכניות, סימניות, הערות והגדרות. לא עוברים מטמון, טיוטות וחדרי חברותא */
const SKIP = /^sefer:(cache|offline|chavruta|sheet-versions|dispute-draft|web-vitals|errors)/;
type Pack = { app: "sefer-hakodesh"; v: 1; d: Record<string, unknown> };

function collect(): Pack {
  const d: Record<string, unknown> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (!k.startsWith("sefer:") || SKIP.test(k)) continue;
    try { d[k] = JSON.parse(localStorage.getItem(k)!); } catch { /* ערך שאינו JSON */ }
  }
  return { app: "sefer-hakodesh", v: 1, d };
}

/** העברה למכשיר אחר: קישור או קוד QR. התוכן נמצא בקישור עצמו, אחרי ה-#, ולא מגיע לשרת */
export default function TransferCard() {
  const ok = useClientValue(shareSupported, false);
  const [url, setUrl] = useState("");
  const [incoming, setIncoming] = useState<Pack | null>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    const read = async () => {
      const code = location.hash.match(/^#t=(.+)$/)?.[1];
      if (!code) return;
      const p = (await unpackJson(code)) as Pack | null;
      history.replaceState(null, "", "/me");
      if (p?.app === "sefer-hakodesh" && p.d && typeof p.d === "object") setIncoming(p);
      else setMsg("הקישור פגום או חלקי. צרו קישור חדש במכשיר הראשון.");
    };
    void read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  // הקישור נפתח בראש הדף, וההודעה נמצאת למטה
  useEffect(() => {
    if (incoming) setTimeout(() => document.querySelector("[data-transfer-incoming]")?.scrollIntoView({ block: "center" }), 300);
  }, [incoming]);
  const accept = () => {
    for (const [k, v] of Object.entries(incoming!.d)) {
      if (!k.startsWith("sefer:") || SKIP.test(k)) continue;
      const cur = localStorage.getItem(k);
      localStorage.setItem(k, JSON.stringify(cur ? mergeBackupValue(JSON.parse(cur), v) : v));
    }
    location.reload();
  };
  if (!ok) return null;
  const btn = "press rounded-lg border border-line px-4 py-1.5 text-sm hover:border-accent";
  return (
    <div className="mt-4 border-t border-line pt-4" data-transfer>
      <h3 className="font-semibold">העברה למכשיר אחר</h3>
      {incoming ? (
        <div role="alert" className="mt-2 rounded-lg bg-accent-soft p-3 text-sm" data-transfer-incoming>
          <p>הגיעו נתונים ממכשיר אחר ({Object.keys(incoming.d).length} סוגי נתונים). הם יתווספו למה שיש כאן, ושום דבר לא יימחק. קבלו רק נתונים ששלחתם בעצמכם.</p>
          <p className="mt-2 flex gap-2"><button type="button" onClick={accept} className="press rounded-lg bg-accent px-4 py-1.5 font-semibold text-bg">הוספה למכשיר הזה</button><button type="button" onClick={() => setIncoming(null)} className={btn}>ביטול</button></p>
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted">יוצרים כאן קישור, ופותחים אותו במכשיר השני. הנתונים נמצאים בקישור עצמו ולא נשמרים בשרת, ולכן מי שמחזיק בקישור רואה אותם.</p>
          <button type="button" onClick={async () => setUrl(`${location.origin}/me#t=${await packJson(collect())}`)} className={`${btn} mt-2`} data-transfer-make>יצירת קישור העברה</button>
        </>
      )}
      {url && (url.length <= QR_MAX_BYTES ? (
        <div className="mt-3"><QrCode value={url} label="קוד QR להעברת הנתונים" className="w-56 rounded-lg" /><button type="button" onClick={() => copyText(url, "הקישור הועתק")} className={`${btn} mt-2`}>העתקת הקישור</button></div>
      ) : url.length < 60_000 ? (
        <p className="mt-3 text-sm">יש הרבה נתונים, ולכן אין קוד לסריקה. שלחו לעצמכם את הקישור. <button type="button" onClick={() => copyText(url, "הקישור הועתק")} className={btn}>העתקת הקישור</button></p>
      ) : <p className="mt-3 text-sm">יש יותר מדי נתונים לקישור. השתמשו בגיבוי לקובץ, ושחזרו אותו במכשיר השני.</p>)}
      <p role="status" className="mt-2 text-sm">{msg}</p>
      <SealedBackup collect={collect} onOpen={(x) => { const p = x as Pack | null; if (p?.app !== "sefer-hakodesh" || !p.d || typeof p.d !== "object") return false; setIncoming(p); return true; }} />
    </div>
  );
}
