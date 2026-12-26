"use client";

import { countOf } from "@/lib/count";
import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useMemo, useState } from "react";
import { equalGematria, qereKetivPairs } from "@/lib/reading-tools";
import { formatDualDate } from "@/lib/browser-tools";
import { applyNikud } from "@/lib/reader";
import { createLocalStore } from "@/lib/local-store";
import { stripHtml } from "@/lib/text-utils";
import { textCounts } from "@/lib/lashon";
import { copyText, toast } from "@/lib/toast";
import { downloadText } from "@/lib/browser-tools";
import { openSynced } from "./SyncWindow";
import OutsideLinks from "./OutsideLinks";
import type { StudyText } from "@/lib/sefaria";
import dynamic from "next/dynamic";
import InfoDialog from "@/components/ui/InfoDialog";
import { esc, wordDoc } from "@/components/progress/MeExtras";

/** הקדשות לפרקים ("לעילוי נשמת…", "לרפואת…") — בדפדפן בלבד */
export const dedicationsStore = createLocalStore<Record<string, string>>("sefer:dedications", {}, (raw) => (raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, string>) : {}));

type Seg = { n: number; label: string; html: string };
const item = "block w-full rounded-lg px-3 py-1.5 text-start text-sm hover:bg-surface-2";

/** תפריט "עוד" במסך הלימוד: קטע אקראי, העתקה בלי ניקוד, ייצוא ל-Word/טקסט, הדפסת חוברת A5, שאל על הקטע, ספירת מילים, הקדשה */
const PairDialog = dynamic(() => import("./StudyMapDialogs").then((m) => m.PairDialog), { ssr: false });
const SugyaDialog = dynamic(() => import("./StudyMapDialogs").then((m) => m.SugyaDialog), { ssr: false });
const TimelineDialog = dynamic(() => import("./StudyMapDialogs").then((m) => m.TimelineDialog), { ssr: false });
const ScanDialog = dynamic(() => import("./ScanDialog"), { ssr: false });

export default function StudyMore({ onSplit, onBook, onVoice, onInk, text, segments, urlRef, heRef, segment, segLabel, onSegment }: { onSplit: () => void; onBook: () => void; onVoice: () => void; onInk: () => void; text: StudyText; segments: Seg[]; urlRef: string; heRef: string; segment: number; segLabel: string; onSegment: (n: number) => void }) {
  const dedications = dedicationsStore.use();
  const dedication = dedications[urlRef];
  const counts = useMemo(() => textCounts(segments.map((s) => stripHtml(s.html)).join(" ")), [segments]);
  const cur = segments.find((s) => s.n === segment);
  const fileBase = urlRef.replace(/[^A-Za-z0-9.]+/g, "_");
  const close = (e: React.MouseEvent) => (e.currentTarget.closest("details") as HTMLDetailsElement | null)?.removeAttribute("open");
  const [panel, setPanel] = useState<null | "gem" | "qk" | "timeline" | "sugya" | "pair" | "scan">(null);
  const [shift, setShift] = useState(0);
  const qk = useMemo(() => qereKetivPairs(segments), [segments]);
  const gem = useMemo(() => (cur ? equalGematria(stripHtml(cur.html)) : null), [cur]);
  const printDesigned = () => {
    const html = document.documentElement;
    html.classList.add("print-designed");
    // עמוד שער — בראש הדף, רק להדפסה
    const cover = document.createElement("div");
    cover.className = "print-cover";
    cover.setAttribute("aria-hidden", "true");
    for (const [cls, t] of [["print-cover-orn", "❦"], ["print-cover-title", heRef], ["print-cover-sub", "ספר הקודש"], ["print-cover-ded", dedication ?? ""], ["print-cover-date", formatDualDate(new Date())]] as const) {
      if (!t) continue;
      const el = document.createElement(cls === "print-cover-title" ? "h1" : "p");
      el.className = cls;
      el.textContent = t;
      cover.appendChild(el);
    }
    document.body.prepend(cover);
    const done = () => {
      cover.remove();
      html.classList.remove("print-designed");
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    window.print();
  };
  return (
    <>
      <details
        className="no-print relative"
        data-study-more
        onToggle={(e) => {
          // התפריט נשאר בתוך עמודת הלימוד, גם כשהכפתור בקצה השורה
          const d = e.currentTarget;
          if (!d.open) return;
          const r = d.getBoundingClientRect();
          const col = (d.closest("main, [data-study-column]") ?? document.documentElement).getBoundingClientRect();
          const width = 256;
          setShift(r.right - Math.max(col.left + width + 8, Math.min(r.right, col.right - 8)));
        }}
      >
        <summary className="press flex h-8 cursor-pointer list-none items-center gap-1 rounded-lg border border-line px-3 text-xs font-semibold hover:border-accent [&::-webkit-details-marker]:hidden">⋯ עוד</summary>
        <div className="scrollbar-thin absolute z-40 mt-1 max-h-[65vh] w-64 overflow-y-auto rounded-2xl border border-line bg-surface p-1.5 shadow-xl" style={{ insetInlineStart: shift }} onClick={close}>
          <button type="button" className={item} onClick={() => segments.length > 1 && onSegment(segments[Math.floor(Math.random() * segments.length)].n)}>
            קטע אקראי מהפרק
          </button>
          <button type="button" className={item} disabled={!cur} onClick={() => cur && copyText(`${stripHtml(applyNikud(cur.html, "none"))}\n(${heRef}, ${cur.label})`, "הקטע הועתק בלי ניקוד")}>
            ⧉ העתקת הקטע בלי ניקוד
          </button>
          <button type="button" className={item} onClick={() => copyText(`${heRef}\n\n${segments.map((s) => `(${s.label}) ${stripHtml(s.html)}`).join("\n")}`, "כל הפרק הועתק")}>
            ⧉ העתקת כל הפרק
          </button>
          <button type="button" className={item} onClick={() => downloadText(wordDoc(heRef, `<h1>${esc(heRef)}</h1>${segments.map((s) => `<p><b>(${esc(s.label)})</b> ${esc(stripHtml(s.html))}</p>`).join("")}<p style="color:#777">ספר הקודש · ${esc(location.origin)}</p>`), `${fileBase}.doc`, "application/msword")}>
            ייצוא ל-Word
          </button>
          <button type="button" className={item} onClick={() => downloadText(`${heRef}\n\n${segments.map((s) => `(${s.label}) ${stripHtml(s.html)}`).join("\n\n")}\n`, `${fileBase}.txt`, "text/plain")}>
            ייצוא לקובץ טקסט
          </button>
          <button
            type="button"
            className={item}
            onClick={() => {
              document.documentElement.classList.add("print-a5");
              const page = document.createElement("style");
              page.textContent = "@page { size: A5; margin: 12mm; }";
              document.head.appendChild(page);
              const done = () => {
                document.documentElement.classList.remove("print-a5");
                page.remove();
                window.removeEventListener("afterprint", done);
              };
              window.addEventListener("afterprint", done);
              window.print();
            }}
          >
            הדפסה כחוברת A5
          </button>
          <Link href={`/print/text/${urlRef}?k=large`} className={item} data-print-large>הדפסה באותיות גדולות</Link>
          <Link href={`/print/text/${urlRef}?k=scroll`} className={item}>הדפסה כמגילה</Link>
          <button type="button" className={item} onClick={printDesigned} data-print-designed>
            PDF מעוצב (עם עמוד שער)
          </button>
          <button type="button" className={item} disabled={!cur} onClick={() => setPanel("gem")} data-gematria-equal>
            גימטריה שווה בקטע
          </button>
          {qk.length > 0 && (
            <button type="button" className={item} onClick={() => setPanel("qk")} data-qere-ketiv>
              קרי וכתיב בפרק ({qk.length})
            </button>
          )}
          {text.commentators.length > 1 && (
            <button type="button" className={item} onClick={() => setPanel("timeline")} data-open-timeline>
              ציר הדורות של הפרק
            </button>
          )}
          {text.isTalmud && (
            <button type="button" className={item} onClick={() => setPanel("sugya")} data-open-sugya>
              מבנה הסוגיה
            </button>
          )}
          <button type="button" className={item} onClick={() => setPanel("scan")} data-open-scan>
            הדף המקורי (דפוס או כתב יד)
          </button>
          <button type="button" className={item} onClick={(e) => { e.currentTarget.closest("details")!.open = false; onBook(); }} data-open-book-mode>
            מצב ספר, עם דפדוף
          </button>
          <button type="button" className={item} onClick={(e) => { e.currentTarget.closest("details")!.open = false; onSplit(); }} data-open-split>
            מסך מפוצל: סידור, מילון או ספר אחר
          </button>
          <button type="button" className={item} onClick={(e) => { e.currentTarget.closest("details")!.open = false; onInk(); }} data-open-ink>
            כתיבה וסימון על הדף, בעט או בעכבר
          </button>
          <button type="button" className={`${item} hidden lg:block`} onClick={() => openSynced(urlRef, segment)} data-open-sync>
            חלון שני שנע יחד עם זה
          </button>
          <button type="button" className={item} onClick={() => window.dispatchEvent(new Event("sefer:present"))}>
            מצגת מהפרק (m)
          </button>
          <Link href={`/desk?add=${encodeURIComponent(`${urlRef}.${segment}`)}`} className={item}>
            לשולחן הסוגיה
          </Link>
          <Link href={`/screen/${urlRef}${segment > 1 ? `.${segment}` : ""}`} className={item} data-open-screen>
            מסך גדול לבית כנסת או לכיתה
          </Link>
          <button type="button" className={item} onClick={(e) => { e.currentTarget.closest("details")!.open = false; onVoice(); }} data-open-voice>
            פקודות קוליות
          </button>
          <OutsideLinks urlRef={urlRef} className={item} />
          <button type="button" className={item} onClick={() => setPanel("pair")} data-open-pair>
            לימוד בזוג על המכשיר הזה
          </button>
          <Link href={`/ask?q=${encodeURIComponent(`${heRef} ${segLabel}`)}`} className={item}>
            שאל על הקטע הזה
          </Link>
          <button
            type="button"
            className={item}
            onClick={() => {
              const t = window.prompt("הקדשת הלימוד בפרק (למשל: לעילוי נשמת…, לרפואת…). ריק = הסרה", dedication ?? "");
              if (t === null) return;
              dedicationsStore.set((d) => {
                const n = { ...d };
                if (t.trim()) n[urlRef] = t.trim().slice(0, 80);
                else delete n[urlRef];
                return n;
              });
              toast(t.trim() ? "ההקדשה נשמרה" : "ההקדשה הוסרה", "🕯️");
            }}
          >
            <Icon name="candle" /> {dedication ? "עריכת ההקדשה" : "הקדשת הלימוד"}
          </button>
          <p className="border-t border-line px-3 pt-1.5 text-xs text-muted" data-chapter-counts>
            בפרק: {counts.words.toLocaleString("he-IL")} מילים · {counts.letters.toLocaleString("he-IL")} אותיות · {countOf(segments.length, "קטעים")}
          </p>
        </div>
      </details>
      {panel === "timeline" && <TimelineDialog text={text} onSelect={onSegment} onClose={() => setPanel(null)} />}
      {panel === "sugya" && <SugyaDialog text={text} onSelect={onSegment} onClose={() => setPanel(null)} />}
      {panel === "scan" && <ScanDialog urlRef={urlRef} heRef={heRef} onClose={() => setPanel(null)} />}
      {panel === "pair" && <PairDialog urlRef={urlRef} segment={segment} onClose={() => setPanel(null)} />}
      {(panel === "gem" || panel === "qk") && (
        <InfoDialog title={panel === "gem" ? `גימטריה — ${heRef}, ${segLabel}` : `קרי וכתיב ב${heRef}`} onClose={() => setPanel(null)}>
          {panel === "gem" && gem && (
            <div data-gematria-panel>
              <p>
                ערך הקטע כולו: <b className="tabular-nums">{gem.total.toLocaleString("he-IL")}</b>
              </p>
              {gem.groups.length === 0 ? (
                <p className="mt-2 text-muted">אין בקטע מילים שונות בגימטריה שווה.</p>
              ) : (
                <ul className="mt-2 space-y-1">
                  {gem.groups.map((g) => (
                    <li key={g.value} className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-accent-soft px-2 font-bold tabular-nums">{g.value}</span>
                      <span className="font-serif">{g.words.join(" = ")}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {panel === "qk" && (
            <table className="w-full text-sm" data-qk-table>
              <thead>
                <tr className="text-muted">
                  <th className="text-start">פסוק</th>
                  <th className="text-start">כתיב</th>
                  <th className="text-start">קרי</th>
                </tr>
              </thead>
              <tbody>
                {qk.map((p, i) => (
                  <tr key={i} className="border-t border-line">
                    <td>
                      <button type="button" onClick={() => (onSegment(p.n), setPanel(null))} className="text-accent hover:underline">
                        {p.label}
                      </button>
                    </td>
                    <td className="font-serif">{p.ketiv}</td>
                    <td className="font-serif font-semibold">{p.qere}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </InfoDialog>
      )}
      {dedication && (
        <span className="rounded-lg border border-gold/50 px-2.5 py-0.5 text-xs text-gold" data-dedication>
          <Icon name="candle" /> {dedication}
        </span>
      )}
    </>
  );
}
