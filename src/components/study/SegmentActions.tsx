"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import NoteTools from "@/components/ui/NoteTools";
import type { SourceSegment, StudyText } from "@/lib/sefaria";
import { addToSheet, highlightLabel, HIGHLIGHT_COLORS, settingsStore, sheetStore, updateNote, type HighlightColor, type SegmentNote } from "@/lib/reader";
import { renderShareImage, shareOrDownload, ttsSupported } from "@/lib/browser-tools";
import { useClientValue } from "@/lib/local-store";
import { stripHtml } from "@/lib/text-utils";
import { studyHref } from "@/lib/refs";
import ShareMenu from "./ShareMenu";
import Dictation from "./Dictation";
import SegmentRecorder from "./SegmentRecorder";
import { FaceToFace, InterLine } from "./LivingMargins";
import { recordingSupported } from "@/lib/recordings";

interface Props {
  text: StudyText;
  segment: SourceSegment;
  note?: SegmentNote;
  onSpeak?: (n: number) => void;
}

/** פעולות על הקטע הנבחר: הדגשה, הערה, שיתוף כתמונה, העתקת קישור, הוספה לדף מקורות, הקראה */
export default function SegmentActions({ text, segment, note, onSpeak }: Props) {
  const tts = useClientValue(ttsSupported, false);
  const canRecord = useClientValue(recordingSupported, false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(note?.note ?? "");
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [more, setMore] = useState(false);
  const heRef = `${text.heRef} · ${segment.label}`;
  const settings = settingsStore.use();

  const say = (m: string) => {
    setFlash(m);
    setTimeout(() => setFlash(null), 2200);
  };

  const base = {
    ref: segment.ref,
    urlRef: text.urlRef,
    segment: segment.n,
    heRef,
    excerpt: stripHtml(segment.html).slice(0, 140),
  };

  const setColor = (c?: HighlightColor) => updateNote({ ...base, color: c, note: note?.note });
  const saveNote = () => {
    updateNote({ ...base, color: note?.color, note: draft });
    setEditing(false);
    say(draft.trim() ? "ההערה נשמרה" : "ההערה נמחקה");
  };

  // פירוש קצר (רש״י, ואם אין — הראשון שנטען) להוספה לתמונת השיתוף
  const shareExtra = (() => {
    const gs = (text.commentary[segment.n] ?? []).filter((g) => g.era !== "TARGUM" && g.comments.length);
    const g = gs.find((x) => x.en === "Rashi") ?? gs[0];
    const c = g?.comments[0];
    return g && c ? { title: g.he, text: stripHtml(c.bodyHtml).slice(0, 320) } : undefined;
  })();

  const share = async () => {
    try {
      say("מכינים תמונה…");
      const theme = document.documentElement.dataset.theme ?? "day";
      const blob = await renderShareImage({ html: segment.html, heRef, subtitle: text.heTitle, theme });
      const r = await shareOrDownload(blob, `${segment.ref.replace(/[^\w.:-]+/g, "_")}.png`, heRef);
      say(r === "shared" ? "שותף" : "התמונה ירדה למחשב");
    } catch {
      say("לא הצלחנו ליצור תמונה");
    }
  };

  // קיצור מקלדת "i" במסך הלימוד — תמונת שיתוף לקטע הנבחר
  useEffect(() => {
    const on = () => void share();
    window.addEventListener("sefer:share-segment", on);
    return () => window.removeEventListener("sefer:share-segment", on);
  });

  const copyLink = async () => {
    const url = `${location.origin}${studyHref(`${text.urlRef}.${segment.n}`)}`;
    try {
      await navigator.clipboard.writeText(url);
      say("הקישור הועתק");
    } catch {
      say(url);
    }
  };

  const [citing, setCiting] = useState(false);
  const cite = async (kind: "torah" | "academic") => {
    const t = stripHtml(segment.html).replace(/\s+/g, " ").replace(/[\s׃:]+$/, "").trim(), at = `${text.heRef}, ${segment.label}`;
    const s = kind === "torah" ? `״${t}״ (${at})` : `"${t}". ${at}. מתוך: ספר הקודש, ${location.origin}${studyHref(`${text.urlRef}.${segment.n}`)} (נצפה ב־${new Intl.DateTimeFormat("he-IL").format(new Date())}).`;
    try { await navigator.clipboard.writeText(s); say("הציטוט הועתק"); } catch { say("ההעתקה לא הצליחה"); }
    setCiting(false);
  };

  const sheet = sheetStore.use();
  const [placing, setPlacing] = useState(false);
  const [at, setAt] = useState(-1);
  const toSheet = (pos?: number) => {
    addToSheet({ kind: "source", ref: segment.ref, heRef, html: segment.html, title: text.heTitle }, pos);
    setPlacing(false);
    say("נוסף לדף המקורות");
  };

  const groups = (text.commentary[segment.n] ?? []).filter((g) => g.comments.length);
  const [inline, setInline] = useState(false);
  const [face, setFace] = useState(false);
  useEffect(() => {
    const on = (e: Event) => (e as CustomEvent<number>).detail === segment.n && setInline(true);
    window.addEventListener("sefer:interline", on);
    return () => window.removeEventListener("sefer:interline", on);
  }, [segment.n]);

  const btn = "press inline-flex min-h-8 items-center gap-1 rounded-md px-2.5 text-[0.8125rem] text-accent hover:bg-accent-soft";

  return (
    <span className="no-print mt-3 block" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      <span className="flex flex-wrap items-center gap-1.5">
        <span className="me-1 flex items-center gap-1.5 py-1" role="group" aria-label="צבע הדגשה">
          {HIGHLIGHT_COLORS.map((c) => (
            <button
              key={c.id}
              title={settings.hlLabels?.[c.id] ? `${settings.hlLabels[c.id]} (${c.label})` : `הדגשה ב${c.label}`}
              aria-label={settings.hlLabels?.[c.id] ? `הדגשה: ${highlightLabel(c.id, settings)}` : `הדגשה ב${c.label}`}
              aria-pressed={note?.color === c.id}
              onClick={() => setColor(note?.color === c.id ? undefined : c.id)}
              className={`h-5 w-5 rounded-full border transition ${note?.color === c.id ? "border-ink" : "border-transparent"}`}
              style={{ background: c.css }}
            />
          ))}
        </span>
        <button className={btn} onClick={() => (setDraft(note?.note ?? ""), setEditing((e) => !e))}>
          <Icon name="note" /> {note?.note ? "עריכת הערה" : "הערה"}
        </button>
        <button className={btn} onClick={() => setInline((v) => !v)} aria-expanded={inline} data-interline-btn>פירוש כאן</button>
        {groups.length > 1 && !settings.simple && <button className={btn} onClick={() => setFace(true)} data-face-btn>זה מול זה</button>}
        {onSpeak && tts && (
          <button className={btn} onClick={() => onSpeak(segment.n)}>הקראה מכאן</button>
        )}
        <button className={btn} onClick={() => setMore((m) => !m)} aria-expanded={more} data-seg-more>{more ? "פחות" : "עוד"}</button>
        {flash && <span role="status" className="animate-pop text-xs font-semibold text-accent">{flash}</span>}
      </span>
      {more && <span className="animate-pop flex flex-wrap items-center gap-1.5">
        <button className={btn} onClick={copyLink}>קישור</button>
        {citing ? <><button className={btn} onClick={() => void cite("torah")}>ציטוט תורני</button><button className={btn} onClick={() => void cite("academic")}>ציטוט אקדמי</button></> : <button className={btn} onClick={() => setCiting(true)} data-cite>ציטוט עם מקור</button>}
        {!settings.simple && <button className={btn} onClick={share}>תמונה לשיתוף</button>}
        {!settings.simple && <button className={btn} onClick={() => setSending((v) => !v)} aria-expanded={sending} data-send-friend>שליחה לחבר</button>}
        {!settings.simple && <button className={btn} onClick={() => (sheet.items.length ? (setAt(sheet.items.length), setPlacing((v) => !v)) : toSheet())} aria-expanded={placing} data-to-sheet>לדף מקורות</button>}
        {!settings.simple && (
          <Link className={btn} href={`/compare/${text.urlRef}#v-${segment.n}`} data-compare-segment>נוסחים</Link>
        )}
        {canRecord && !settings.simple && <SegmentRecorder refKey={segment.ref} className={btn} />}
      </span>}
      {inline && <InterLine groups={groups} n={segment.n} heRef={`${text.heRef}, ${segment.label}`} urlRef={text.urlRef} />}
      {face && groups.length > 1 && <FaceToFace groups={groups} html={segment.html} heRef={heRef} n={segment.n} onClose={() => setFace(false)} />}
      {placing && (
        <span className="animate-pop mt-2 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-bg/60 p-2 text-xs" data-sheet-place>
          <label htmlFor={`place-${segment.n}`}>איפה בדף?</label>
          <select id={`place-${segment.n}`} value={at} onChange={(e) => setAt(Number(e.target.value))} className="max-w-64 rounded-lg border border-line bg-surface px-2 py-1" data-sheet-place-select>
            <option value={0}>בהתחלה</option>
            {sheet.items.map((it, i) => (
              <option key={it.id} value={i + 1}>
                אחרי: {(it.kind === "text" ? it.title || it.html.slice(0, 30) || "טקסט" : [it.title, it.heRef].filter(Boolean).join(" · ")).slice(0, 50)}
              </option>
            ))}
          </select>
          <button type="button" onClick={() => toSheet(at)} className="press rounded-lg bg-accent px-3 py-1 font-semibold text-bg" data-sheet-place-add>
            הוספה
          </button>
        </span>
      )}
      {sending && (
        <ShareMenu html={segment.html} heRef={heRef} subtitle={text.heTitle} extra={shareExtra} url={typeof location === "undefined" ? "" : `${location.origin}${studyHref(`${text.urlRef}.${segment.n}`)}`} onDone={say} />
      )}
      {editing && (
        <span className="animate-pop mt-2 block" data-note-editor>
          <NoteTools target={noteRef} value={draft} onChange={setDraft} />
          <textarea
            ref={noteRef}
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) saveNote();
              if (e.key === "Escape") setEditing(false);
            }}
            rows={3}
            placeholder="מה למדתי? קושיה, חידוש, שאלה לחברותא…"
            className="w-full rounded-xl border border-line bg-bg p-3 text-sm outline-none focus:border-accent"
          />
          <span className="mt-1 flex gap-2">
            <button onClick={saveNote} className="press rounded-lg bg-accent px-4 py-1 text-xs font-semibold text-bg">שמירה</button>
            <button onClick={() => setEditing(false)} className="press rounded-lg border border-line px-3 py-1 text-xs">ביטול</button>
            <Dictation onText={(t) => setDraft((d) => (d ? `${d} ${t}` : t))} />
            <span className="self-center text-[11px] text-muted">Ctrl+Enter לשמירה · נשמר בדפדפן שלך בלבד</span>
          </span>
        </span>
      )}
    </span>
  );
}
