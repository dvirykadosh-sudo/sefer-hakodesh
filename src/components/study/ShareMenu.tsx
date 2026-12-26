"use client";

import { useEffect, useState } from "react";
import { renderShareImage, shareOrDownload, type ShareDesign } from "@/lib/browser-tools";
import { DEDICATIONS, GREETING_CARDS, mailHref, shareMessage, telegramHref, whatsappHref } from "@/lib/share-links";
import { stripHtml } from "@/lib/text-utils";

interface Props {
  html: string;
  heRef: string;
  subtitle: string;
  url: string;
  /** פירוש קצר להוספה לתמונה (למשל רש״י על הקטע) */
  extra?: { title: string; text: string };
  onDone?: (msg: string) => void;
}

/** שליחה לחבר: וואטסאפ / טלגרם / מייל, עם הקדשה ושורת פתיחה, וכרטיס ברכה עם הפסוק */
export default function ShareMenu({ html, heRef, subtitle, url, extra, onDone }: Props) {
  const [design, setDesign] = useState<ShareDesign>("classic");
  const [withExtra, setWithExtra] = useState(false);
  const [dedication, setDedication] = useState("");
  const [greeting, setGreeting] = useState("");
  const [card, setCard] = useState("");
  const [busy, setBusy] = useState(false);
  const parts = { heRef, plain: stripHtml(html), url, dedication, greeting };
  const styled = shareMessage(parts, true);
  const plain = shareMessage(parts, false);
  const link = "press inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-3 py-1 text-xs font-semibold transition hover:border-accent hover:text-accent";

  const paint = () => renderShareImage({ html, heRef, subtitle, theme: document.documentElement.dataset.theme ?? "day", banner: GREETING_CARDS.find((g) => g.id === card)?.banner, dedication: dedication.trim() || undefined, design, extra: withExtra ? extra : undefined });
  // התמונה כמו שתישלח, מתעדכנת עם כל בחירה
  const [shot, setShot] = useState("");
  useEffect(() => { let on = true; const t = setTimeout(() => { paint().then((b) => { if (on) setShot((o) => { if (o) URL.revokeObjectURL(o); return URL.createObjectURL(b); }); }, () => undefined); }, 250); return () => { on = false; clearTimeout(t); }; /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [html, heRef, subtitle, card, dedication, design, withExtra]);

  const makeCard = async () => {
    setBusy(true);
    try {
      const c = GREETING_CARDS.find((g) => g.id === card);
      const blob = await paint();
      const r = await shareOrDownload(blob, `card-${card || "verse"}.png`, c?.banner ?? heRef);
      onDone?.(r === "shared" ? "הכרטיס נשלח" : "הכרטיס ירד למחשב");
    } catch {
      onDone?.("לא הצלחנו ליצור את הכרטיס — נסו שוב");
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="animate-pop mt-2 block space-y-2 rounded-2xl border border-line bg-bg/60 p-3 text-sm" data-share-menu>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <span className="mx-auto block w-48 overflow-hidden rounded-xl border border-line bg-surface-2 sm:float-end sm:ms-4" style={{ aspectRatio: "1080 / 1350" }}>{shot && <img src={shot} alt={`התמונה שתישלח: ${heRef}`} className="h-full w-full object-cover" data-share-shot />}</span>
      <span className="grid gap-2 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs text-muted">שורת פתיחה (לא חובה)</span>
          <input value={greeting} onChange={(e) => setGreeting(e.target.value)} placeholder="שלום חיים, ראיתי וחשבתי עליך —" className="mt-0.5 w-full rounded-xl border border-line bg-surface px-3 py-1.5 outline-none focus:border-accent" data-share-greeting />
        </label>
        <label className="block">
          <span className="text-xs text-muted">הקדשה (לא חובה)</span>
          <input value={dedication} onChange={(e) => setDedication(e.target.value)} placeholder="לעילוי נשמת…" className="mt-0.5 w-full rounded-xl border border-line bg-surface px-3 py-1.5 outline-none focus:border-accent" data-share-dedication />
        </label>
      </span>
      <span className="flex flex-wrap gap-1">
        {DEDICATIONS.map((d) => (
          <button key={d} type="button" onClick={() => setDedication(d)} className="rounded-lg bg-accent/10 px-2 py-0.5 text-[11px] hover:bg-accent/20">
            {d.trim()}…
          </button>
        ))}
      </span>
      <span className="flex flex-wrap items-center gap-1.5" role="group" aria-label="שליחה">
        <a href={whatsappHref(styled)} target="_blank" rel="noopener noreferrer" className={link} data-share-whatsapp>
          וואטסאפ
        </a>
        <a href={telegramHref(url, plain)} target="_blank" rel="noopener noreferrer" className={link} data-share-telegram>
          טלגרם
        </a>
        <a href={mailHref(`${heRef} — מספר הקודש`, plain)} className={link} data-share-email>
          מייל
        </a>
      </span>
      <span className="flex flex-wrap items-center gap-1.5">
        <label className="text-xs text-muted" htmlFor={`card-${heRef}`}>
          כרטיס ברכה:
        </label>
        <select id={`card-${heRef}`} value={card} onChange={(e) => setCard(e.target.value)} className="rounded-lg border border-line bg-surface px-2 py-1 text-xs" data-share-card>
          <option value="">בלי כותרת</option>
          {GREETING_CARDS.map((g) => (
            <option key={g.id} value={g.id}>
              {g.label}
            </option>
          ))}
        </select>
        <select value={design} onChange={(e) => setDesign(e.target.value as ShareDesign)} aria-label="עיצוב התמונה" className="rounded-lg border border-line bg-surface px-2 py-1 text-xs" data-share-design>
          <option value="classic">עיצוב קלאסי</option>
          <option value="poster">כרזה ממורכזת</option>
          <option value="minimal">מינימלי</option>
        </select>
        {extra && (
          <label className="flex items-center gap-1 text-xs">
            <input type="checkbox" checked={withExtra} onChange={(e) => setWithExtra(e.target.checked)} data-share-extra />
            כולל {extra.title}
          </label>
        )}
        <button type="button" onClick={makeCard} disabled={busy} className={link} data-share-card-make>
          {busy ? "מכינים…" : "שליחת התמונה"}
        </button>
      </span>
      <details className="text-xs text-muted">
        <summary className="cursor-pointer">תצוגת ההודעה</summary>
        <pre className="mt-1 whitespace-pre-wrap font-sans" data-share-preview>{styled}</pre>
      </details>
    </span>
  );
}
