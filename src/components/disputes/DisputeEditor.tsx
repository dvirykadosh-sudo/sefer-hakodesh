"use client";

import { sure } from "@/lib/sure";
import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useEffect, useId, useMemo, useState } from "react";
import type { CommentatorGroup, StudyText } from "@/lib/sefaria";
import type { DisputeDTO } from "@/lib/disputes";
import type { SeedDispute, SeedHolder, SeedPosition } from "@/data/disputes-seed";
import type { Check, ValidationResult } from "@/lib/dispute-validate";
import type { Era } from "@/lib/commentators";
import { stripHtml } from "@/lib/text-utils";
import { studyHref, toHebrewNumeral } from "@/lib/refs";
import { DisputeCard } from "@/components/study/DepthPanel";
import { possibleDuplicates } from "@/lib/dispute-extras";
import { mySuggestionsStore } from "@/lib/study-extras";
import { queueSuggestion } from "@/lib/suggestion-queue";
import { DISPUTE_TEMPLATES, liveQuoteCheck, moveItem } from "@/lib/reading-tools";

export interface CommentatorOption {
  slug: string;
  nameHe: string;
  era: Era;
}

interface Props {
  mode: "suggest" | "admin";
  initial?: SeedDispute;
  /** עריכת מחלוקת קיימת */
  replaceId?: string;
  /** הצעת תיקון למחלוקת קיימת (במצב הצעה) */
  correctsId?: string;
  /** אישור הצעת קהילה (במצב עורך) */
  suggestionId?: string;
  commentators: CommentatorOption[];
}

const DRAFT_KEY = "sefer:dispute-draft";
type Draft = { d: SeedDispute; refInput: string; author: string; at: number };

const EMPTY_HOLDER: SeedHolder = { slug: "", quote: "" };
const emptyPosition = (): SeedPosition => ({ summary: "", holders: [{ ...EMPTY_HOLDER }] });

const LEVEL_STYLE: Record<Check["level"], string> = {
  ok: "text-[var(--c-mishnah)]",
  info: "text-muted",
  warn: "text-[var(--c-yerushalmi)]",
  error: "text-[var(--c-bavli)] font-semibold",
};
const LEVEL_ICON: Record<Check["level"], string> = { ok: "✓", info: "ℹ️", warn: "⚠️", error: "✗" };

const input = "w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm outline-none transition focus:border-accent";

export default function DisputeEditor({ mode, initial, replaceId, correctsId, suggestionId, commentators }: Props) {
  const [d, setD] = useState<SeedDispute>(
    initial ?? { ref: "", segment: 1, topic: "", question: "", nafkaMina: "", positions: [emptyPosition(), emptyPosition()] },
  );
  const [refInput, setRefInput] = useState(initial?.ref.replace(/_/g, " ") ?? "");
  const [text, setText] = useState<StudyText | null>(null);
  const [textState, setTextState] = useState<"idle" | "loading" | "error">("idle");
  const [textError, setTextError] = useState("");
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [validating, setValidating] = useState(false);
  const [author, setAuthor] = useState("");
  const [reviewNote, setReviewNote] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submit, setSubmit] = useState<{ state: "idle" | "sending" | "done" | "error"; message?: string; queued?: boolean; id?: string }>({ state: "idle" });
  const [extraGroups, setExtraGroups] = useState<Record<string, CommentatorGroup>>({});
  const [onRef, setOnRef] = useState<DisputeDTO[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const draftable = mode === "suggest" && !initial;

  // טיוטה: שחזור בכניסה, ושמירה אוטומטית בזמן הכתיבה (רק בהצעה חדשה)
  useEffect(() => {
    if (!draftable) return;
    try {
      const raw = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as Draft | null;
      if (raw?.d?.positions && Date.now() - raw.at < 30 * 86_400_000) setDraft(raw);
    } catch {
      /* טיוטה פגומה — מתעלמים */
    }
  }, [draftable]);
  useEffect(() => {
    if (!draftable || draft) return;
    if (!d.topic.trim() && !d.question.trim() && !refInput.trim()) return;
    const id = setTimeout(() => localStorage.setItem(DRAFT_KEY, JSON.stringify({ d, refInput, author, at: Date.now() } satisfies Draft)), 600);
    return () => clearTimeout(id);
  }, [d, refInput, author, draftable, draft]);

  // בדיקת כפילויות: מחלוקות שכבר ממופות על אותו דף/פרק
  useEffect(() => {
    if (!d.ref) return setOnRef([]);
    let alive = true;
    fetch(`/api/disputes?ref=${encodeURIComponent(d.ref)}`)
      .then((r) => (r.ok ? r.json() : { disputes: [] }))
      .then((j: { disputes?: DisputeDTO[] }) => alive && setOnRef(j.disputes ?? []))
      .catch(() => alive && setOnRef([]));
    return () => {
      alive = false;
    };
  }, [d.ref]);
  const dups = useMemo(() => possibleDuplicates(onRef, d, replaceId ?? correctsId), [onRef, d, replaceId, correctsId]);

  const patch = (p: Partial<SeedDispute>) => {
    setD((x) => ({ ...x, ...p }));
    setValidation(null);
  };
  const patchPos = (i: number, p: Partial<SeedPosition>) => patch({ positions: d.positions.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  const patchHolder = (i: number, k: number, p: Partial<SeedHolder>) =>
    patchPos(i, { holders: d.positions[i].holders.map((h, j) => (j === k ? { ...h, ...p } : h)) });

  // טעינת הטקסט מ-Sefaria
  const loadText = async (urlRef: string) => {
    setTextState("loading");
    setText(null);
    setExtraGroups({});
    try {
      const r = await fetch(`/api/text/${encodeURIComponent(urlRef)}`);
      const t = (await r.json()) as StudyText & { error?: string };
      if (!r.ok) throw new Error(t.error ?? "הטעינה נכשלה");
      setText(t);
      setTextState("idle");
    } catch (e) {
      setTextState("error");
      setTextError(e instanceof Error ? e.message : "הטעינה נכשלה");
    }
  };
  useEffect(() => {
    if (initial?.ref) void loadText(initial.ref);
  }, [initial?.ref]);

  const resolveRef = async () => {
    const q = refInput.trim();
    if (!q) return;
    setTextState("loading");
    try {
      const r = await fetch(`/api/resolve?q=${encodeURIComponent(q)}`);
      const j = (await r.json()) as { urlRef?: string; heRef?: string; error?: string };
      if (!r.ok || !j.urlRef) throw new Error(j.error ?? "לא זוהה");
      const base = j.urlRef.split(".").slice(0, 2).join(".");
      const focus = Number(j.urlRef.split(".")[2]);
      patch({ ref: base, segment: Number.isFinite(focus) && focus > 0 ? focus : 1 });
      setRefInput(j.heRef ?? q);
      await loadText(base);
    } catch (e) {
      setTextState("error");
      setTextError(e instanceof Error ? e.message : "לא זוהה");
    }
  };

  const seg = text?.segments.find((s) => s.n === d.segment);
  const segGroups = useMemo(() => {
    const loaded = text?.commentary[d.segment] ?? [];
    const extras = Object.values(extraGroups).filter((g) => !loaded.some((l) => l.en === g.en));
    return [...loaded, ...extras];
  }, [text, d.segment, extraGroups]);
  const pendingNames = (text?.pending[d.segment] ?? []).filter((p) => !extraGroups[p.en]);

  const fetchCommentator = async (en: string) => {
    if (!text) return;
    const r = await fetch(`/api/commentary/${encodeURIComponent(text.urlRef)}?segment=${d.segment}&names=${encodeURIComponent(en)}`);
    if (!r.ok) return;
    const j = (await r.json()) as { groups: CommentatorGroup[] };
    setExtraGroups((m) => ({ ...m, ...Object.fromEntries(j.groups.map((g) => [g.en, g])) }));
  };

  // שמות לתצוגה: מהמסד, מהמפרשים בדף, או ה-slug עצמו
  const nameOf = (slug: string) =>
    commentators.find((c) => c.slug === slug)?.nameHe ?? text?.commentators.find((c) => c.en === slug)?.he ?? segGroups.find((g) => g.en === slug)?.he ?? slug;
  const allOptions = useMemo(() => {
    const m = new Map<string, string>();
    for (const g of segGroups) m.set(g.en, g.he);
    for (const p of text?.pending[d.segment] ?? []) m.set(p.en, p.he);
    for (const c of commentators) if (!m.has(c.slug)) m.set(c.slug, c.nameHe);
    return [...m];
  }, [segGroups, text, d.segment, commentators]);

  const useSelectionAsAnchor = () => {
    const sel = window.getSelection()?.toString().replace(/\s+/g, " ").trim();
    if (sel) patch({ anchorText: sel.slice(0, 120) });
  };

  const preview: DisputeDTO = {
    id: "preview",
    ref: d.ref,
    segment: d.segment,
    anchorText: d.anchorText ?? null,
    corpus: text?.corpus ?? "",
    book: text?.title ?? "",
    bookHe: text?.heTitle ?? "",
    heRef: text?.heRef ?? "",
    topic: d.topic || "נושא המחלוקת",
    question: d.question || "השאלה שבמחלוקת…",
    nafkaMina: d.nafkaMina || "…",
    halakha: d.halakha ?? null,
    origin: mode === "suggest" ? "COMMUNITY" : "EDITORIAL",
    credit: mode === "suggest" ? author || null : null,
    positions: d.positions.map((p, i) => ({
      id: String(i),
      order: i,
      label: p.label || `שיטה ${toHebrewNumeral(i + 1)}`,
      summary: p.summary || "…",
      holders: p.holders.filter((h) => h.slug).map((h) => ({ slug: h.slug, nameHe: nameOf(h.slug), era: "OTHER" as Era, quote: h.quote || "…", sourceRef: h.sourceRef ?? null, dibur: h.dibur ?? null })),
    })),
  };

  const validate = async () => {
    setValidating(true);
    try {
      const r = await fetch("/api/disputes/validate", { method: "POST", body: JSON.stringify(d) });
      const j = (await r.json()) as ValidationResult & { error?: string };
      if (!r.ok) throw new Error(j.error ?? "הבדיקה נכשלה");
      setValidation(j);
    } catch (e) {
      setValidation({ ok: false, segment: d.segment, externalVerified: 0, checks: [{ level: "error", message: e instanceof Error ? e.message : "הבדיקה נכשלה" }] });
    } finally {
      setValidating(false);
    }
  };

  const send = async () => {
    setSubmit({ state: "sending" });
    try {
      let r: Response;
      if (mode === "suggest") {
        const body = JSON.stringify({ dispute: d, authorName: author, disputeId: correctsId, website: honeypot });
        if (!navigator.onLine) {
          queueSuggestion(d.topic, body);
          if (draftable) localStorage.removeItem(DRAFT_KEY);
          return setSubmit({ state: "done", queued: true });
        }
        r = await fetch("/api/suggestions", { method: "POST", body });
      } else if (suggestionId) {
        r = await fetch(`/api/admin/suggestions/${suggestionId}`, { method: "POST", body: JSON.stringify({ action: "approve", dispute: d, note: reviewNote }) });
      } else {
        r = await fetch("/api/admin/disputes", { method: "POST", body: JSON.stringify({ dispute: d, replaceId }) });
      }
      const j = (await r.json()) as { error?: string; details?: string[]; id?: string; disputeId?: string };
      if (!r.ok) throw new Error([j.error, ...(j.details ?? [])].filter(Boolean).join(" · "));
      setSubmit({ state: "done", id: j.id ?? j.disputeId });
      if (mode === "suggest" && j.id) mySuggestionsStore.set((l) => [{ id: j.id!, topic: d.topic, at: Date.now(), seen: "PENDING" as const }, ...l].slice(0, 50));
      if (draftable) localStorage.removeItem(DRAFT_KEY);
    } catch (e) {
      setSubmit({ state: "error", message: e instanceof Error ? e.message : "השליחה נכשלה" });
    }
  };

  if (submit.state === "done") {
    return (
      <div className="animate-pop mx-auto max-w-xl rounded-3xl border border-mint bg-surface p-8 text-center">
        <p className="text-5xl">{mode === "suggest" ? <Icon name="hand" /> : <Icon name="checkCircle" />}</p>
        <h2 className="mt-3 font-serif text-2xl font-bold">{submit.queued ? "ההצעה נשמרה במכשיר" : mode === "suggest" ? "תודה! ההצעה התקבלה" : "המחלוקת נשמרה"}</h2>
        <p className="mt-2 text-muted">
          {submit.queued ? "אין כרגע חיבור לרשת. ההצעה תישלח לבד כשהחיבור יחזור והאתר יהיה פתוח." : mode === "suggest" ? "עורך יעבור עליה, יבדוק את המקורות, ויפרסם אותה במפת המחלוקות — עם קרדיט לשמך." : "היא כבר מופיעה במסך הלימוד ובמפת המחלוקות."}
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link href={studyHref(`${d.ref}.${d.segment}`)} className="press rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-bg">
            למקור ←
          </Link>
          {mode === "admin" && (
            <Link href="/admin" className="press rounded-lg border border-line px-4 py-2 text-sm">
              ללוח העורך
            </Link>
          )}
        </div>
      </div>
    );
  }

  const applyTemplate = async (id: string) => {
    const t = DISPUTE_TEMPLATES.find((x) => x.id === id);
    if (!t) return;
    const filled = d.positions.some((p) => p.summary.trim() || p.holders.some((h) => h.quote.trim()));
    if (filled && !await sure("להחליף את השיטות שכבר כתבתם בתבנית?")) return;
    patch({ positions: t.positions.map((p) => ({ label: p.label, summary: "", holders: p.holders.map((slug) => ({ slug, quote: "" })) })) });
  };
  const movePos = (from: number, to: number) => patch({ positions: moveItem(d.positions, from, to) });

  const canSubmit = d.ref && d.topic.trim() && d.question.trim() && d.nafkaMina.trim() && d.positions.length >= 2 && d.positions.every((p) => p.summary.trim() && p.holders.some((h) => h.slug && h.quote.trim()));

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_440px]">
      <form
        className="space-y-6"
        onKeyDown={(e) => {
          // קיצורי מקלדת בעורך
          const mod = e.ctrlKey || e.metaKey;
          if (mod && e.shiftKey && e.key === "Enter") {
            e.preventDefault();
            if (d.ref && !validating) void validate();
          } else if (mod && e.key === "Enter") {
            e.preventDefault();
            if (canSubmit && submit.state !== "sending" && (mode !== "suggest" || author.trim())) void send();
          } else if (e.altKey && (e.code === "KeyP" || e.key === "p")) {
            e.preventDefault();
            if (d.positions.length < 6) patch({ positions: [...d.positions, emptyPosition()] });
          }
        }}
        data-editor-form
        onSubmit={(e) => {
          e.preventDefault();
          if (canSubmit) void send();
        }}
      >
        {draft && (
          <div role="status" className="flex flex-wrap items-center gap-2 rounded-2xl border border-gold/50 bg-accent-soft p-3 text-sm" data-draft>
            <span>
              נמצאה טיוטה שמורה{draft.d.topic ? ` („${draft.d.topic}”)` : ""} מ-{new Date(draft.at).toLocaleDateString("he-IL")}.
            </span>
            <button
              type="button"
              onClick={() => {
                setD(draft.d);
                setRefInput(draft.refInput);
                setAuthor(draft.author);
                setDraft(null);
              }}
              className="press rounded-lg bg-accent px-3 py-1 font-semibold text-bg"
            >
              המשך מהטיוטה
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem(DRAFT_KEY);
                setDraft(null);
              }}
              className="press rounded-lg border border-line px-3 py-1"
            >
              התחלה מחדש
            </button>
          </div>
        )}
        {/* 1. מקום */}
        <Section n={1} title="איפה המחלוקת?">
          {(dups.same.length > 0 || dups.nearby.length > 0) && (
            <div className={`mb-3 rounded-2xl border p-3 text-sm ${dups.same.length ? "border-[var(--c-yerushalmi)]" : "border-line"}`} data-duplicates>
              <p className="font-semibold">{dups.same.length ? "ייתכן שהמחלוקת כבר קיימת:" : "מחלוקות שכבר ממופות על המקום הזה:"}</p>
              <ul className="mt-1 list-inside list-disc">
                {[...dups.same, ...dups.nearby].slice(0, 6).map((x) => (
                  <li key={x.id}>
                    <Link href={`/disputes/${encodeURIComponent(x.id)}`} target="_blank" className="text-accent underline">
                      {x.topic}
                    </Link>{" "}
                    <span className="text-xs text-muted">(קטע {x.segment})</span>
                  </li>
                ))}
              </ul>
              {dups.same.length > 0 && mode === "suggest" && <p className="mt-1 text-xs text-muted">אם זו אותה מחלוקת — עדיף להציע תיקון בדף שלה.</p>}
            </div>
          )}
          <div className="flex gap-2">
            <input value={refInput} onChange={(e) => setRefInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), void resolveRef())} placeholder='למשל: ברכות ב א, בראשית א, משנה ברכות א' className={input} aria-label="מראה מקום" />
            <button type="button" onClick={resolveRef} className="press shrink-0 rounded-xl bg-accent px-4 text-sm font-semibold text-bg">
              טעינה
            </button>
          </div>
          {textState === "loading" && <div className="shimmer mt-3 h-24 rounded-xl" />}
          {textState === "error" && <p className="mt-2 text-sm text-[var(--c-bavli)]"><Icon name="sad" /> {textError}</p>}
          {text && (
            <div className="mt-3">
              <p className="mb-2 text-xs text-muted">
                {text.heRef} · בחרו קטע ({text.segments.length} קטעים):
              </p>
              <div className="scrollbar-thin flex max-h-28 flex-wrap gap-1 overflow-y-auto">
                {text.segments.map((s) => (
                  <button
                    key={s.n}
                    type="button"
                    onClick={() => patch({ segment: s.n })}
                    title={stripHtml(s.html).slice(0, 80)}
                    className={`press h-8 min-w-8 rounded-lg border px-2 text-xs ${s.n === d.segment ? "border-accent bg-accent font-bold text-bg" : "border-line hover:border-accent"}`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              {seg && (
                <div className="mt-3 rounded-2xl bg-surface-2 p-3">
                  <p className="text-source sefaria-html text-lg leading-loose" dangerouslySetInnerHTML={{ __html: seg.html }} />
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <button type="button" onClick={useSelectionAsAnchor} className="press rounded-lg border border-accent px-3 py-1 font-semibold text-accent">
                      סמנו מילים בטקסט ולחצו כאן לעיגון
                    </button>
                    {d.anchorText && (
                      <span className="rounded-lg bg-surface px-2 py-1">
                        עיגון: <b className="font-serif">{d.anchorText}</b>{" "}
                        <button type="button" onClick={() => patch({ anchorText: undefined })} aria-label="הסרת העיגון" className="text-muted">
                          ✕
                        </button>
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </Section>

        {/* 2. מה */}
        <Section n={2} title="מה השאלה?">
          <Field label="נושא (כותרת קצרה)">
            <input value={d.topic} onChange={(e) => patch({ topic: e.target.value })} maxLength={200} className={input} placeholder="למשל: מתי מתחיל זמן קריאת שמע של ערבית?" />
          </Field>
          <Field label="השאלה שבמחלוקת">
            <textarea value={d.question} onChange={(e) => patch({ question: e.target.value })} maxLength={1000} rows={2} className={input} />
          </Field>
          <Field label="נפקא מינה — מה ההבדל המעשי/הרעיוני בין השיטות?">
            <textarea value={d.nafkaMina} onChange={(e) => patch({ nafkaMina: e.target.value })} maxLength={1500} rows={2} className={input} />
          </Field>
          <Field label="להלכה (לא חובה)">
            <textarea value={d.halakha ?? ""} onChange={(e) => patch({ halakha: e.target.value || undefined })} maxLength={1000} rows={2} className={input} placeholder="כיצד נפסק? (שולחן ערוך, רמ״א, משנה ברורה...)" />
          </Field>
        </Section>

        {/* 3. השיטות */}
        <Section n={3} title="השיטות">
          <label className="mb-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">תבנית:</span>
            <select value="" onChange={(e) => applyTemplate(e.target.value)} className="rounded-xl border border-line bg-bg px-2 py-1 text-sm" data-editor-template>
              <option value="">בחרו תבנית…</option>
              {DISPUTE_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <div className="space-y-4">
            {d.positions.map((p, i) => (
              <div
                key={i}
                className={`rounded-2xl border border-line p-3 transition ${dragOver === i ? "ring-2 ring-accent" : ""}`}
                style={{ borderColor: `color-mix(in oklab, var(--pos-${"abcd"[i % 4]}) 45%, transparent)` }}
                onDragOver={(e) => {
                  if (dragFrom === null) return;
                  e.preventDefault();
                  setDragOver(i);
                }}
                onDragLeave={() => setDragOver((v) => (v === i ? null : v))}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragFrom !== null) movePos(dragFrom, i);
                  setDragFrom(null);
                  setDragOver(null);
                }}
                data-editor-position={i}
              >
                <div className="mb-2 flex items-center gap-2">
                  <span
                    draggable
                    onDragStart={(e) => {
                      setDragFrom(i);
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", String(i));
                    }}
                    onDragEnd={() => (setDragFrom(null), setDragOver(null))}
                    className="cursor-grab select-none px-1 text-lg text-muted active:cursor-grabbing"
                    title="גררו לשינוי הסדר"
                    aria-hidden
                    data-drag-handle
                  >
                    ⠿
                  </span>
                  <span className="flex flex-col" role="group" aria-label="סדר השיטה">
                    <button type="button" disabled={i === 0} onClick={() => movePos(i, i - 1)} aria-label="הזזת השיטה למעלה" className="text-[10px] leading-none text-muted hover:text-accent disabled:opacity-30" data-pos-up>
                      ▲
                    </button>
                    <button type="button" disabled={i === d.positions.length - 1} onClick={() => movePos(i, i + 1)} aria-label="הזזת השיטה למטה" className="text-[10px] leading-none text-muted hover:text-accent disabled:opacity-30" data-pos-down>
                      ▼
                    </button>
                  </span>
                  <input value={p.label ?? ""} onChange={(e) => patchPos(i, { label: e.target.value || undefined })} placeholder={`שיטה ${toHebrewNumeral(i + 1)}`} className={`${input} max-w-48 font-semibold`} aria-label="כותרת השיטה" />
                  {d.positions.length > 2 && (
                    <button type="button" onClick={() => patch({ positions: d.positions.filter((_, j) => j !== i) })} className="ms-auto text-xs text-muted hover:text-[var(--c-bavli)]">
                      הסרת שיטה
                    </button>
                  )}
                </div>
                <textarea value={p.summary} onChange={(e) => patchPos(i, { summary: e.target.value })} rows={2} placeholder="תמצית השיטה בלשונכם" className={input} aria-label="תמצית השיטה" />
                <div className="mt-3 space-y-3">
                  {p.holders.map((h, k) => (
                    <HolderEditor
                      key={k}
                      holder={h}
                      options={allOptions}
                      groups={segGroups}
                      pending={pendingNames.map((x) => x.en)}
                      onFetch={fetchCommentator}
                      onChange={(x) => patchHolder(i, k, x)}
                      onRemove={p.holders.length > 1 ? () => patchPos(i, { holders: p.holders.filter((_, j) => j !== k) }) : undefined}
                    />
                  ))}
                  <button type="button" onClick={() => patchPos(i, { holders: [...p.holders, { ...EMPTY_HOLDER }] })} className="text-xs font-semibold text-accent hover:underline">
                    + מפרש נוסף בשיטה זו
                  </button>
                </div>
              </div>
            ))}
            {d.positions.length < 6 && (
              <button type="button" onClick={() => patch({ positions: [...d.positions, emptyPosition()] })} className="press w-full rounded-2xl border border-line py-2 text-sm text-muted hover:border-accent hover:text-accent">
                + שיטה נוספת
              </button>
            )}
          </div>
        </Section>

        {/* 4. בדיקה ושליחה */}
        <Section n={4} title={mode === "suggest" ? "בדיקה ושליחה" : "בדיקה ושמירה"}>
          <button type="button" onClick={validate} disabled={validating || !d.ref} className="press rounded-lg border border-accent px-4 py-1.5 text-sm font-semibold text-accent disabled:opacity-50">
            {validating ? "בודקים מול Sefaria…" : "בדיקת המקורות מול Sefaria"}
          </button>
          {validation && (
            <ul className="mt-3 space-y-1 rounded-2xl bg-surface-2 p-3 text-sm">
              <li className="font-semibold">{validation.ok ? "המקורות תקינים" : "יש לתקן את השגיאות לפני הפרסום"}</li>
              {validation.checks.map((c, i) => (
                <li key={i} className={LEVEL_STYLE[c.level]}>
                  <Icon name={LEVEL_ICON[c.level]} /> {c.message}
                </li>
              ))}
            </ul>
          )}
          {mode === "suggest" && (
            <>
              <Field label="השם שלכם (יופיע בקרדיט)">
                <input value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={60} className={input} required />
              </Field>
              <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} className="hidden" aria-hidden name="website" />
              <p className="text-xs text-muted">ההצעה תיבדק על ידי עורך לפני הפרסום. התמציות הן בלשונכם; הלשון המלאה של כל מפרש נטענת אוטומטית מ-Sefaria.</p>
            </>
          )}
          {suggestionId && (
            <Field label="הודעה למציע (תוצג לו — לא חובה)">
              <textarea value={reviewNote} onChange={(e) => setReviewNote(e.target.value.slice(0, 500))} rows={2} className={input} data-review-note />
            </Field>
          )}
          {submit.state === "error" && <p className="rounded-xl bg-accent-soft p-3 text-sm"><Icon name="sad" /> {submit.message}</p>}
          <button
            type="submit"
            disabled={!canSubmit || submit.state === "sending" || (mode === "suggest" && !author.trim())}
            className="press mt-2 w-full rounded-2xl bg-accent py-3 font-bold text-bg shadow-lg transition disabled:opacity-40"
          >
            {submit.state === "sending" ? "שולחים…" : mode === "suggest" ? "שליחת ההצעה" : suggestionId ? "אישור ופרסום" : "שמירה"}
          </button>
          {!canSubmit && <p className="text-center text-xs text-muted">צריך: מראה מקום, נושא, שאלה, נפקא מינה, ולפחות שתי שיטות עם תמצית ומפרש.</p>}
          <p className="text-center text-[11px] text-muted" data-editor-shortcuts>
            <Icon name="keyboard" /> <kbd>Ctrl+Enter</kbd> שליחה · <kbd>Ctrl+Shift+Enter</kbd> בדיקת המקורות · <kbd>Alt+P</kbd> שיטה נוספת
          </p>
        </Section>
      </form>

      <aside className="xl:sticky xl:top-20 xl:self-start">
        <p className="mb-2 text-sm font-semibold text-muted">תצוגה מקדימה חיה</p>
        <DisputeCard dispute={preview} text={text ?? undefined} />
      </aside>
    </div>
  );
}

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="animate-fade-up rounded-3xl border border-line bg-surface p-5 shadow-sm" style={{ ["--i" as string]: n }}>
      <h2 className="mb-3 flex items-center gap-2 font-serif text-xl font-bold">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent font-sans text-sm text-bg">{n}</span>
        {title}
      </h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-muted">{label}</span>
      {children}
    </label>
  );
}

function HolderEditor({
  holder: h,
  options,
  groups,
  pending,
  onFetch,
  onChange,
  onRemove,
}: {
  holder: SeedHolder;
  options: [string, string][];
  groups: CommentatorGroup[];
  pending: string[];
  onFetch: (en: string) => Promise<void>;
  onChange: (p: Partial<SeedHolder>) => void;
  onRemove?: () => void;
}) {
  const group = groups.find((g) => g.en === h.slug);
  const isPending = !group && pending.includes(h.slug);
  const [loading, setLoading] = useState(false);
  const listId = useId();
  // בדיקה חיה מול הפירוש שנבחר (או כל פירושי המפרש על הקטע)
  const live = useMemo(() => {
    if (!group) return { status: "none" as const, missing: [], checked: 0 };
    // כמו בבדיקת השרת: הפירוש שנבחר והדיבור הסמוך אחריו
    const at = group.comments.findIndex((c) => c.sourceRef === h.sourceRef);
    return liveQuoteCheck(h.quote, at >= 0 ? group.comments.slice(at, at + 2).map((c) => c.plain) : group.comments.map((c) => c.plain));
  }, [group, h.quote, h.sourceRef]);
  return (
    <div className="rounded-xl bg-surface-2/60 p-3">
      <div className="flex items-center gap-2">
        <input
          list={listId}
          value={options.find(([en]) => en === h.slug)?.[1] ?? h.slug}
          onChange={(e) => onChange({ slug: options.find(([, he]) => he === e.target.value.trim())?.[0] ?? e.target.value })}
          placeholder="חיפוש מפרש: רש״י, תוספות, רמב״ן…"
          className={`${input} font-semibold`}
          aria-label="מפרש"
          dir="auto"
        />
        <datalist id={listId}>
          {options.map(([en, he]) => (
            <option key={en} value={he}>
              {en}
            </option>
          ))}
        </datalist>
        {onRemove && (
          <button type="button" onClick={onRemove} aria-label="הסרת המפרש" className="text-muted hover:text-ink">
            ✕
          </button>
        )}
      </div>
      {isPending && (
        <button
          type="button"
          disabled={loading}
          onClick={async () => {
            setLoading(true);
            await onFetch(h.slug);
            setLoading(false);
          }}
          className="mt-2 text-xs font-semibold text-accent hover:underline"
        >
          {loading ? "טוען…" : `טעינת הפירושים של ${options.find(([en]) => en === h.slug)?.[1] ?? h.slug} על הקטע`}
        </button>
      )}
      {group && group.comments.length > 0 && (
        <div className="mt-2">
          <p className="mb-1 text-[11px] text-muted">בחרו את הפירוש המדויק (ימלא מראה מקום ודיבור המתחיל):</p>
          <div className="scrollbar-thin max-h-40 space-y-1 overflow-y-auto">
            {group.comments.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onChange({ sourceRef: c.sourceRef, dibur: c.dibur ?? undefined, quote: h.quote || `${group.he}: ${c.plain.slice(0, 180)}${c.plain.length > 180 ? "…" : ""}` })}
                className={`block w-full rounded-lg border px-2 py-1 text-start text-xs transition ${h.sourceRef === c.sourceRef ? "border-accent bg-accent-soft" : "border-line bg-bg hover:border-accent"}`}
              >
                {c.dibur && <b className="font-serif">{c.dibur}. </b>}
                {c.plain.slice(0, 110)}…
              </button>
            ))}
          </div>
        </div>
      )}
      <textarea value={h.quote} onChange={(e) => onChange({ quote: e.target.value })} rows={2} placeholder='תמצית/ציטוט קצר מדבריו (מה שבתוך "מירכאות" נבדק מול המקור)' className={`${input} mt-2`} aria-label="תמצית דברי המפרש" />
      {live.status !== "none" && (
        <p className={`mt-1 text-xs ${live.status === "ok" ? "text-[var(--c-mishnah)]" : "text-[var(--c-yerushalmi)]"}`} role="status" data-live-quote={live.status}>
          {live.status === "ok" ? `✓ ${live.checked === 1 ? "הציטוט נמצא" : `כל ${live.checked} הציטוטים נמצאו`} במקור מילה במילה` : `לא נמצא בפירוש שנטען: "${live.missing[0].slice(0, 50)}" — בדקו את הנוסח`}
        </p>
      )}
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <input value={h.dibur ?? ""} onChange={(e) => onChange({ dibur: e.target.value || undefined })} placeholder="דיבור המתחיל (לא חובה)" className={input} aria-label="דיבור המתחיל" />
        <input value={h.sourceRef ?? ""} onChange={(e) => onChange({ sourceRef: e.target.value || undefined })} placeholder="מראה מקום ב-Sefaria (Rashi on …)" className={input} dir="ltr" aria-label="מראה מקום ב-Sefaria" />
      </div>
    </div>
  );
}
