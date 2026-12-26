"use client";

// דף מקורות: אוסף מקורות ופירושים שנאספו במסך הלימוד (כפתור "📄 לדף מקורות"), עם כותרות, הערות וטקסט חופשי.
// סידור בגרירה או בחיצים, הדפסה נקייה, ושיתוף בקישור (התוכן דחוס בתוך הכתובת עצמה).

import { sure } from "@/lib/sure";
import { countOf } from "@/lib/count";
import NoteText from "@/components/ui/NoteText";
import NoteTools from "@/components/ui/NoteTools";
import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { downscaleImage } from "@/lib/browser-tools";
import { pushVersion, safeSheetImage, sourceNumberLabel, versionDiff, type SheetVersion } from "@/lib/sheet-extras";
import { createLocalStore } from "@/lib/local-store";
import { sheetStore, type SheetItem, type SourceSheet } from "@/lib/reader";
import { decodeSheet, encodeSheet, encodeSheetShort, shareSupported } from "@/lib/sheet-share";
import { parseUrlRef, studyHref } from "@/lib/refs";
import { stripHtml } from "@/lib/text-utils";
import { useClientValue } from "@/lib/local-store";
import { burstConfetti } from "@/components/fun/confetti";
import { hebrewDate } from "@/lib/browser-tools";
import SheetLibrary from "./SheetLibrary";
import QrCode from "@/components/ui/QrCode";
import { QR_MAX_BYTES } from "@/lib/qr";
import SheetPresent from "./SheetPresent";

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** קישור ללימוד המקור: "Genesis 1:3" -> /study/Genesis.1.3 ; "Rashi on Genesis 1:3:1" -> /study/Genesis.1.3 */
function studyLink(ref?: string): string | null {
  if (!ref) return null;
  const direct = ref.match(/ on (.+)$/)?.[1]?.replace(/:\d+$/, "") ?? ref;
  const m = direct.match(/^(.+?) (\d+[ab]?)(?::(\d+))?/);
  if (!m) return null;
  const p = parseUrlRef(`${m[1].replace(/ /g, "_")}.${m[2]}`);
  if (!p?.book) return null;
  return studyHref(m[3] ? `${p.base}.${m[3]}` : p.base);
}

const KIND_STYLE: Record<SheetItem["kind"], { label: string; color: string }> = {
  source: { label: "מקור", color: "var(--c-tanakh)" },
  comment: { label: "פירוש", color: "var(--c-yerushalmi)" },
  text: { label: "טקסט", color: "var(--c-mishnah)" },
};

/** קישור קצר מגיע בלי הטקסט של המקורות. כאן הוא נטען לפי מראה המקום */
async function fillSources(sheet: SourceSheet): Promise<SourceSheet | null> {
  const need = sheet.items.filter((i) => i.kind === "source" && i.ref && !i.html);
  if (!need.length) return null;
  const baseOf = (ref: string) => studyLink(ref)?.replace("/study/", "").replace(/^([^.]+\.[^.]+)\..+$/, "$1");
  const bases = [...new Set(need.map((i) => baseOf(i.ref!)).filter((b): b is string => !!b))];
  const html = new Map<string, string>();
  for (const b of bases) {
    const d = (await fetch(`/api/page/${b}`).then((r) => (r.ok ? r.json() : null)).catch(() => null)) as { segments?: { ref: string; html: string }[] } | null;
    for (const s of d?.segments ?? []) html.set(s.ref, s.html);
  }
  return { ...sheet, items: sheet.items.map((i) => (need.includes(i) ? { ...i, html: html.get(i.ref!) ?? "הטקסט לא נטען. אפשר לפתוח את המקור במסך הלימוד." } : i)) };
}

export default function SheetClient() {
  const sheet = sheetStore.use();
  const [shared, setShared] = useState<SourceSheet | null>(null);
  const [sharedError, setSharedError] = useState(false);
  const [shareState, setShareState] = useState<"idle" | "busy" | "copied" | "long">("idle");
  const [shareUrl, setShareUrl] = useState("");
  const [qrPrint, setQrPrint] = useState(false);
  // הדף השתנה אחרי השיתוף — הקישור והקוד כבר לא מתאימים
  useEffect(() => {
    setShareUrl("");
    setQrPrint(false);
  }, [sheet]);
  const [textCopied, setTextCopied] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [presenting, setPresenting] = useState(false);
  const [overId, setOverId] = useState<string | null>(null);
  const canShare = useClientValue(shareSupported, false);

  // קישור משותף: #s=...
  useEffect(() => {
    const read = () => {
      const code = window.location.hash.match(/^#s=(.+)$/)?.[1];
      if (!code) return;
      setSharedError(false);
      decodeSheet(code).then((s) => {
        if (!s) return (setShared(null), setSharedError(true));
        setShared(s);
        void fillSources(s).then((full) => full && setShared((cur) => (cur === s ? full : cur)));
      });
    };
    read();
    // קישור משותף שנפתח כשהדף כבר פתוח
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const set = (fn: (s: SourceSheet) => SourceSheet) => sheetStore.set(fn);
  const update = (id: string, patch: Partial<SheetItem>) => set((s) => ({ ...s, items: s.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) }));
  const remove = (id: string) => set((s) => ({ ...s, items: s.items.filter((i) => i.id !== id) }));
  const move = (from: number, to: number) =>
    set((s) => {
      if (to < 0 || to >= s.items.length) return s;
      const items = [...s.items];
      const [it] = items.splice(from, 1);
      items.splice(to, 0, it);
      return { ...s, items };
    });
  const addText = (afterIndex?: number) =>
    set((s) => {
      const items = [...s.items];
      items.splice(afterIndex === undefined ? items.length : afterIndex + 1, 0, { id: newId(), kind: "text", html: "", title: "" });
      return { ...s, items };
    });

  const share = async (short = false) => {
    setShareState("busy");
    const code = await (short ? encodeSheetShort(sheet) : encodeSheet(sheet));
    const url = `${window.location.origin}/sheet#s=${code}`;
    setShareUrl(url);
    try {
      await navigator.clipboard.writeText(url);
      setShareState(url.length > 30_000 ? "long" : "copied");
    } catch {
      setShareState(url.length > 30_000 ? "long" : "idle");
    }
  };

  const copyText = async () => {
    const lines = [sheet.title, ...(sheet.author ? [`מאת ${sheet.author}`] : []), ""];
    sheet.items.forEach((it, i) => {
      if (it.kind === "text") {
        if (it.title) lines.push(`## ${it.title}`);
        if (it.html) lines.push(it.html, "");
        return;
      }
      const num = sourceNumberLabel(sheet.items.slice(0, i + 1).filter((x) => x.kind !== "text").length, sheet.numbering);
      lines.push(`${num ? `${num}. ` : ""}${[it.title, it.heRef].filter(Boolean).join(" · ")}`, stripHtml(it.html));
      if (it.note) lines.push(`✎ ${it.note}`);
      lines.push("");
    });
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setTextCopied(true);
      setTimeout(() => setTextCopied(false), 1800);
    } catch {
      // אין הרשאת לוח
    }
  };

  const sources = sheet.items.filter((i) => i.kind !== "text").length;

  if (shared) return <SharedPreview sheet={shared} mine={sheet} onClose={() => (setShared(null), history.replaceState(null, "", "/sheet"))} />;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted">דף מקורות</p>
          <p className="text-xs text-muted">נשמר בדפדפן שלכם · {sources} מקורות</p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <button onClick={() => addText()} className="press rounded-lg border border-line px-3 py-1.5 hover:border-accent">
            כותרת / טקסט
          </button>
          <button onClick={() => setPresenting(true)} disabled={!sheet.items.length} className="press rounded-lg border border-line px-3 py-1.5 hover:border-accent disabled:opacity-40" data-sheet-present-btn>
            מצב הצגה
          </button>
          {presenting && <SheetPresent sheet={sheet} onClose={() => setPresenting(false)} />}
          <label className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1">
            <span className="text-xs text-muted">מספור:</span>
            <select value={sheet.numbering ?? "num"} onChange={(e) => set((s) => ({ ...s, numbering: e.target.value as SourceSheet["numbering"] }))} className="bg-transparent text-sm outline-none" data-sheet-numbering>
              <option value="num">1, 2, 3</option>
              <option value="he">א, ב, ג</option>
              <option value="none">בלי</option>
            </select>
          </label>
          <button onClick={() => window.print()} disabled={!sheet.items.length} className="press rounded-lg border border-line px-3 py-1.5 hover:border-accent disabled:opacity-40">
            הדפסה / PDF
          </button>
          <button onClick={copyText} disabled={!sheet.items.length} className="press rounded-lg border border-line px-3 py-1.5 hover:border-accent disabled:opacity-40">
            {textCopied ? "✓ הועתק" : "העתקה כטקסט"}
          </button>
          {canShare && (
            <button onClick={() => void share(true)} disabled={!sheet.items.some((i) => i.kind === "source" && i.ref) || shareState === "busy"} title="בלי הטקסט עצמו: הוא נטען מחדש כשפותחים את הקישור" className="press rounded-lg border border-line px-3 py-1.5 hover:border-accent disabled:opacity-40" data-share-short>
              קישור קצר
            </button>
          )}
          {canShare && (
            <button onClick={() => void share()} disabled={!sheet.items.length || shareState === "busy"} className="press rounded-lg bg-accent px-4 py-1.5 font-bold text-bg shadow disabled:opacity-40">
              {shareState === "copied" ? "✓ הקישור הועתק" : "שיתוף בקישור"}
            </button>
          )}
        </div>
      </div>
      {shareUrl && (
        <div className="no-print animate-pop mb-6 rounded-2xl border border-line bg-surface p-3 text-xs">
          <p className="mb-1 font-semibold">{shareState === "long" ? "הדף ארוך מאוד — הקישור עלול לא לעבור בחלק מהאפליקציות. אפשר גם להדפיס ל-PDF." : "קישור לשיתוף (התוכן נמצא בקישור עצמו, לא נשמר בשרת):"}</p>
          <input readOnly value={shareUrl} onFocus={(e) => e.target.select()} className="w-full rounded-lg border border-line bg-bg px-2 py-1 font-mono" dir="ltr" aria-label="קישור לשיתוף" />
          {shareUrl.length <= QR_MAX_BYTES ? (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <QrCode value={shareUrl} label="קוד QR לדף המקורות" className="w-40 rounded-lg" />
              <label className="flex cursor-pointer items-center gap-1.5">
                <input type="checkbox" checked={qrPrint} onChange={(e) => setQrPrint(e.target.checked)} className="accent-[var(--color-accent)]" data-qr-print />
                להדפיס את הקוד בתחתית הדף
              </label>
              {shareUrl.length > 900 && <span className="text-muted">הקוד צפוף. הדפיסו בגדול כדי שייסרק בקלות.</span>}
            </div>
          ) : (
            <p className="mt-2 text-muted">הדף ארוך מדי לקוד QR.</p>
          )}
        </div>
      )}
      <ImportSheet />
      <SheetLibrary sheet={sheet} />
      <SheetVersions sheet={sheet} />
      {sharedError && <p className="no-print mb-4 rounded-2xl bg-surface-2 p-3 text-sm">הקישור ששותף פגום או חלקי — לא הצלחנו לפתוח אותו.</p>}

      <div className="mb-8 border-b-4 border-double border-line pb-4 text-center">
        <input
          value={sheet.title}
          onChange={(e) => set((s) => ({ ...s, title: e.target.value.slice(0, 120) }))}
          aria-label="כותרת הדף"
          className="w-full bg-transparent text-center font-serif text-4xl font-bold outline-none focus:bg-surface-2 print:hidden"
        />
        <h1 className="sr-only font-serif text-4xl font-bold print:not-sr-only print:block">{sheet.title || "דף מקורות"}</h1>
        <input
          value={sheet.author}
          onChange={(e) => set((s) => ({ ...s, author: e.target.value.slice(0, 80) }))}
          placeholder="שם המכין/ה (לא חובה)"
          aria-label="מאת"
          className="mt-1 w-full bg-transparent text-center text-muted outline-none focus:bg-surface-2 print:hidden"
        />
        {sheet.author && <p className="hidden text-muted print:block">{sheet.author}</p>}
        <PrintDate count={sheet.items.filter((x) => x.kind !== "text").length} />
        {qrPrint && shareUrl && <QrCode value={shareUrl} label="קוד QR לדף המקורות" className="mt-4 hidden w-[45mm] print:block" />}
      </div>

      {sheet.items.length === 0 ? (
        <EmptyState />
      ) : (
        <ol className={sheet.columns === 3 ? "sheet-book" : sheet.columns === 2 ? "gap-6 md:columns-2 print:columns-2 [&>li]:mb-4 [&>li]:break-inside-avoid" : "space-y-4"} data-columns={sheet.columns ?? 1}>
          {sheet.items.map((it, i) => (
            <li
              key={it.id}
              data-sheet-item={it.id}
              data-kind={it.kind}
              style={sheet.columns === 3 && it.kind === "source" ? { gridRow: `span ${Math.max(1, sheet.items.slice(i + 1).findIndex((x) => x.kind !== "comment") + 1 ? sheet.items.slice(i + 1).findIndex((x) => x.kind !== "comment") : sheet.items.length - i - 1)}` } : undefined}
              draggable={dragId === it.id}
              onDragOver={(e) => {
                if (!dragId) return;
                e.preventDefault();
                setOverId(it.id);
              }}
              onDrop={(e) => {
                e.preventDefault();
                const from = sheet.items.findIndex((x) => x.id === dragId);
                if (from !== -1) move(from, i);
                setDragId(null);
                setOverId(null);
              }}
              onDragEnd={() => (setDragId(null), setOverId(null))}
              className={`print-break group relative rounded-3xl border bg-surface p-5 shadow-sm transition print-plain ${overId === it.id && dragId !== it.id ? "border-accent ring-2 ring-accent" : "border-line"} ${dragId === it.id ? "opacity-50" : ""}`}
            >
              <ItemControls
                index={i}
                count={sheet.items.length}
                onGrab={() => setDragId(it.id)}
                onRelease={() => setDragId((d) => (d === it.id ? null : d))}
                onTouchDrag={(x, y) => setOverId(document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-sheet-item]")?.dataset.sheetItem ?? null)}
                onTouchDrop={() => {
                  const to = sheet.items.findIndex((x) => x.id === overId);
                  if (to !== -1 && to !== i) move(i, to);
                  setDragId(null);
                  setOverId(null);
                }}
                onMove={(to) => move(i, to)}
                onRemove={() => remove(it.id)}
                onAddText={() => addText(i)}
              />
              {it.kind === "text" ? <TextBlock item={it} onChange={(p) => update(it.id, p)} /> : <SourceBlock item={it} number={sourceNumberLabel(sheet.items.slice(0, i + 1).filter((x) => x.kind !== "text").length, sheet.numbering)} onChange={(p) => update(it.id, p)} />}
            </li>
          ))}
        </ol>
      )}

      {sheet.items.length > 0 && (
        <div className="no-print mt-10 flex justify-center">
          <button
            onClick={async (e) => {
              if (!await sure("לנקות את כל הדף? אי אפשר לבטל.")) return;
              set(() => ({ title: "דף מקורות", author: "", items: [] }));
              burstConfetti(e.clientX, e.clientY, 12);
            }}
            className="text-xs text-muted hover:text-[var(--c-bavli)]"
          >
            ניקוי הדף והתחלה מחדש
          </button>
        </div>
      )}
    </main>
  );
}

function ItemControls(p: { index: number; count: number; onGrab: () => void; onRelease: () => void; onMove: (to: number) => void; onRemove: () => void; onAddText: () => void; onTouchDrag: (x: number, y: number) => void; onTouchDrop: () => void }) {
  const btn = "flex h-7 w-7 items-center justify-center rounded-full border border-line bg-surface text-xs text-muted transition hover:border-accent hover:text-ink disabled:opacity-30";
  return (
    <div className="no-print absolute -top-3 end-4 flex gap-1 opacity-100 transition sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
      <button onMouseDown={p.onGrab} onMouseUp={p.onRelease} onTouchStart={p.onGrab} onTouchMove={(e) => p.onTouchDrag(e.touches[0].clientX, e.touches[0].clientY)} onTouchEnd={p.onTouchDrop} onTouchCancel={p.onRelease} className={`${btn} touch-none cursor-grab`} aria-label="גרירה לסידור" title="גרירה לסידור">
        ⠿
      </button>
      <button onClick={() => p.onMove(p.index - 1)} disabled={p.index === 0} className={btn} aria-label="העברה למעלה">
        ↑
      </button>
      <button onClick={() => p.onMove(p.index + 1)} disabled={p.index === p.count - 1} className={btn} aria-label="העברה למטה">
        ↓
      </button>
      <button onClick={p.onAddText} className={btn} aria-label="הוספת טקסט אחרי" title="הוספת כותרת/טקסט אחרי">
        ＋
      </button>
      <button onClick={p.onRemove} className={`${btn} hover:!border-[var(--c-bavli)] hover:!text-[var(--c-bavli)]`} aria-label="הסרה מהדף">
        ✕
      </button>
    </div>
  );
}

function SourceBlock({ item, number, onChange }: { item: SheetItem; number: string; onChange: (p: Partial<SheetItem>) => void }) {
  const [noteOpen, setNoteOpen] = useState(!!item.note);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const link = useMemo(() => studyLink(item.ref), [item.ref]);
  const style = KIND_STYLE[item.kind];
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-baseline gap-2">
        {number && (
          <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-lg px-1 font-bold text-bg print:border print:border-black print:text-black" style={{ background: style.color }} data-source-number>
            {number}
          </span>
        )}
        <span className="font-serif text-lg font-bold">{item.title && item.kind === "comment" ? item.title : item.heRef}</span>
        {item.kind === "comment" && item.heRef && <span className="text-sm text-muted">{item.heRef}</span>}
        {item.kind === "source" && item.title && item.title !== item.heRef && <span className="text-sm text-muted">{item.title}</span>}
        {link && (
          <Link href={link} className="no-print ms-auto text-xs font-semibold text-accent hover:underline">
            ללימוד ←
          </Link>
        )}
      </div>
      <div className={`font-serif leading-[1.9] ${item.kind === "comment" ? "text-[1.02rem]" : "text-xl"}`} dangerouslySetInnerHTML={{ __html: item.html }} />
      {noteOpen ? (
        <div className="mt-3 rounded-e-lg border-s-4 border-accent bg-accent-soft px-3 py-2 print:bg-transparent">
          <NoteTools target={noteRef} value={item.note ?? ""} onChange={(note) => onChange({ note: note.slice(0, 2000) })} />
          <textarea
            ref={noteRef}
            value={item.note ?? ""}
            onChange={(e) => onChange({ note: e.target.value.slice(0, 2000) })}
            placeholder="שאלה לדיון, הערה, הקשר בין המקורות…"
            rows={2}
            aria-label="הערה למקור"
            className="w-full resize-y bg-transparent text-sm outline-none print:hidden"
          />
          {item.note && <p className="hidden whitespace-pre-wrap text-sm print:block">✎ <NoteText>{item.note}</NoteText></p>}
        </div>
      ) : (
        <button onClick={() => setNoteOpen(true)} className="no-print mt-2 text-xs text-muted hover:text-accent">
          ✎ הוספת הערה / שאלה לדיון
        </button>
      )}
    </div>
  );
}

function TextBlock({ item, onChange }: { item: SheetItem; onChange: (p: Partial<SheetItem>) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!item.title && !item.html) ref.current?.focus();
    // רק בהוספה
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div>
      <input ref={ref} value={item.title ?? ""} onChange={(e) => onChange({ title: e.target.value.slice(0, 120) })} placeholder="כותרת (למשל: א. הקושיה)" aria-label="כותרת" className="w-full bg-transparent font-serif text-2xl font-bold outline-none print:hidden" />
      {item.title && <h2 className="hidden font-serif text-2xl font-bold print:block">{item.title}</h2>}
      <textarea value={item.html} onChange={(e) => onChange({ html: e.target.value.slice(0, 4000) })} placeholder="טקסט חופשי: הקדמה, שאלות, סיכום…" rows={2} aria-label="טקסט" className="mt-1 w-full resize-y bg-transparent outline-none print:hidden" />
      {item.html && <p className="hidden whitespace-pre-wrap print:block">{item.html}</p>}
      {safeSheetImage(item.image) && (
        <figure className="relative mt-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={safeSheetImage(item.image)} alt={item.title || "תמונה בדף המקורות"} className="mx-auto max-h-96 rounded-2xl border border-line" data-sheet-image />
          <button type="button" onClick={() => onChange({ image: undefined })} className="no-print absolute end-2 top-2 rounded-lg bg-surface/90 px-2 text-xs shadow" aria-label="הסרת התמונה">
            ✕
          </button>
        </figure>
      )}
      <label className="no-print mt-1 inline-block cursor-pointer text-xs text-muted hover:text-accent">
        <Icon name="image" /> {item.image ? "החלפת תמונה" : "הוספת תמונה"}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          data-sheet-image-input
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            try {
              onChange({ image: await downscaleImage(f) });
            } catch (err) {
              alert(err instanceof Error ? err.message : "לא הצלחנו להוסיף את התמונה");
            }
          }}
        />
      </label>
    </div>
  );
}

/** גרסאות של הדף: שמירה ידנית, גרסה אוטומטית בכל פתיחה, ושחזור (הנוכחית נשמרת לפני כן) */
const sheetVersionsStore = createLocalStore<SheetVersion[]>("sefer:sheet-versions", [], (raw) => (Array.isArray(raw) ? (raw as SheetVersion[]).slice(0, 20) : []));
function SheetVersions({ sheet }: { sheet: SourceSheet }) {
  const versions = sheetVersionsStore.use();
  const [label, setLabel] = useState("");
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || !sheet.items.length) return;
    opened.current = true;
    sheetVersionsStore.set((l) => pushVersion(l, sheet, "אוטומטית — בפתיחת הדף"));
  }, [sheet]);
  const restore = async (v: SheetVersion) => {
    if (!await sure(`לשחזר את הגרסה מ-${new Date(v.at).toLocaleString("he-IL")}? הדף הנוכחי יישמר כגרסה לפני כן.`)) return;
    sheetVersionsStore.set((l) => pushVersion(l, sheet, "לפני שחזור"));
    sheetStore.set(() => structuredClone(v.sheet));
  };
  return (
    <details className="no-print mb-4 rounded-2xl border border-line bg-surface p-3 text-sm" data-sheet-versions>
      <summary className="cursor-pointer font-semibold">גרסאות ({versions.length})</summary>
      <div className="mt-2 flex flex-wrap gap-2">
        <input value={label} onChange={(e) => setLabel(e.target.value.slice(0, 60))} placeholder="שם לגרסה (לא חובה)" className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-2 py-1" aria-label="שם הגרסה" />
        <button
          type="button"
          onClick={() => (sheetVersionsStore.set((l) => pushVersion(l, sheet, label.trim() || "שמירה ידנית")), setLabel(""))}
          className="press rounded-lg bg-accent px-3 py-1 font-semibold text-bg"
          data-sheet-version-save
        >
          שמירת גרסה
        </button>
      </div>
      <ul className="mt-2 space-y-1">
        {versions.map((v, i) => {
          const d = versionDiff(v.sheet, sheet);
          return (
            <li key={v.at + ":" + i} className="flex flex-wrap items-center gap-2 rounded-xl px-2 py-1 hover:bg-surface-2" data-sheet-version>
              <span className="font-semibold">{v.label}</span>
              <span className="text-xs text-muted">
                {new Date(v.at).toLocaleString("he-IL", { dateStyle: "short", timeStyle: "short" })} · {v.sheet.items.length} פריטים
                {(d.added || d.removed) > 0 && ` · מאז: +${d.added} −${d.removed}`}
              </span>
              <button type="button" onClick={() => restore(v)} className="ms-auto text-xs font-semibold text-accent underline" data-sheet-version-restore>
                שחזור
              </button>
              <button type="button" onClick={() => sheetVersionsStore.set((l) => l.filter((x) => x !== v))} className="text-xs text-muted" aria-label="מחיקת הגרסה">
                ✕
              </button>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

function EmptyState() {
  return (
    <div className="animate-fade-up rounded-3xl border border-line p-10 text-center">
      <p className="text-6xl"><Icon name="doc" /></p>
      <h2 className="mt-3 font-serif text-2xl font-bold">הדף עוד ריק</h2>
      <p className="mx-auto mt-2 max-w-md text-muted">
        במסך הלימוד, לחצו על קטע ובחרו <b>״דף מקורות״</b> — או הוסיפו פירוש מחלונית המפרשים, או מקבילה מחלונית הקישורים. כל מה שתאספו יופיע כאן, ותוכלו לסדר, להוסיף שאלות לדיון, להדפיס ולשתף.
      </p>
      <Link href="/study/Genesis.1" className="press mt-5 inline-block rounded-lg bg-accent px-5 py-2 font-bold text-bg">
        להתחיל ללמוד ←
      </Link>
    </div>
  );
}

function SharedPreview({ sheet, mine, onClose }: { sheet: SourceSheet; mine: SourceSheet; onClose: () => void }) {
  const [done, setDone] = useState<string | null>(null);
  const take = async (mode: "replace" | "append") => {
    if (mode === "replace" && mine.items.length && !await sure(`להחליף את הדף שלכם (${mine.items.length} פריטים) בדף ששותף?`)) return;
    sheetStore.set((s) => (mode === "replace" ? { ...sheet } : { ...s, items: [...s.items, ...sheet.items.map((i) => ({ ...i, id: newId() + i.id }))] }));
    setDone(mode === "replace" ? "הדף נשמר כדף שלכם ✓" : "המקורות נוספו לדף שלכם ✓");
  };
  let n = 0;
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print animate-pop mb-8 rounded-3xl border border-accent bg-accent-soft p-4">
        <p className="font-semibold">דף מקורות ששותף איתכם · {sheet.items.length} פריטים</p>
        {done ? (
          <p className="mt-2 text-sm">
            {done}{" "}
            <button onClick={onClose} className="font-semibold text-accent underline">
              לעריכת הדף
            </button>
          </p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2 text-sm">
            <button onClick={() => take("replace")} className="press rounded-lg bg-accent px-4 py-1.5 font-bold text-bg">
              שמירה כדף שלי
            </button>
            {mine.items.length > 0 && (
              <button onClick={() => take("append")} className="press rounded-lg border border-accent px-4 py-1.5 font-semibold">
                הוספה לדף שלי ({mine.items.length})
              </button>
            )}
            <button onClick={() => window.print()} className="press rounded-lg border border-line px-4 py-1.5">
              הדפסה
            </button>
            <button onClick={onClose} className="px-2 text-muted">
              לדף שלי
            </button>
          </div>
        )}
      </div>
      <div className="mb-8 border-b-4 border-double border-line pb-4 text-center">
        <h1 className="orn-h font-serif text-4xl font-bold">{sheet.title}</h1>
        {sheet.author && <p className="text-muted">{sheet.author}</p>}
      </div>
      <ol className="space-y-6">
        {sheet.items.map((it) =>
          it.kind === "text" ? (
            <li key={it.id} className="print-break">
              {it.title && <h2 className="font-serif text-2xl font-bold">{it.title}</h2>}
              {it.html && <p className="whitespace-pre-wrap">{it.html}</p>}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {safeSheetImage(it.image) && <img src={safeSheetImage(it.image)} alt={it.title || "תמונה"} className="mx-auto mt-2 max-h-96 rounded-2xl" />}
            </li>
          ) : (
            <li key={it.id} className="print-break print-plain rounded-3xl border border-line bg-surface p-5">
              <p className="mb-2 font-serif text-lg font-bold">
                {++n}. {it.kind === "comment" && it.title ? `${it.title} · ` : ""}
                {it.heRef}
              </p>
              <div className="font-serif text-lg leading-[1.9]" dangerouslySetInnerHTML={{ __html: it.html }} />
              {it.note && <p className="mt-2 whitespace-pre-wrap rounded-2xl bg-accent-soft px-3 py-2 text-sm">✎ <NoteText>{it.note}</NoteText></p>}
            </li>
          ),
        )}
      </ol>
    </main>
  );
}

/** שורת תאריך בהדפסה בלבד: תאריך עברי ולועזי ומספר המקורות */
function PrintDate({ count }: { count: number }) {
  const [txt, setTxt] = useState("");
  useEffect(() => {
    const d = new Date();
    setTxt(`${hebrewDate(d)} · ${d.toLocaleDateString("he-IL")}`);
  }, []);
  return (
    <p className="hidden text-sm print:block" data-print-date>
      {txt}
      {count ? ` · ${countOf(count, "מקורות")}` : ""} · ספר הקודש
    </p>
  );
}

/** פתיחת דף מקורות מקישור ששותף: מדביקים, והדף נפתח לצפייה לפני שמירה */
function ImportSheet() {
  const [v, setV] = useState("");
  const [bad, setBad] = useState(false);
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = /#s=([\w-]+)/.exec(v)?.[1];
    if (!code || !(await decodeSheet(code))) return setBad(true);
    setV("");
    window.location.hash = `s=${code}`;
  };
  return (
    <details className="no-print mb-4 text-sm" data-sheet-import>
      <summary className="cursor-pointer text-muted hover:text-ink">פתיחת דף מקישור ששותף</summary>
      <form onSubmit={go} className="mt-2 flex flex-wrap gap-2">
        <input value={v} onChange={(e) => (setV(e.target.value), setBad(false))} dir="ltr" aria-label="קישור של דף מקורות" placeholder="https://…/sheet#s=…" className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-1.5 outline-none focus:border-accent" />
        <button type="submit" disabled={!v.trim()} className="press rounded-lg bg-accent px-4 font-bold text-bg disabled:opacity-40">
          פתיחה
        </button>
      </form>
      {bad && (
        <p role="alert" className="mt-1">
          זה לא קישור תקין של דף מקורות. העתיקו את הקישור המלא, כולל מה שאחרי #s=.
        </p>
      )}
    </details>
  );
}
