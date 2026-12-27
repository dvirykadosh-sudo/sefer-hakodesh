"use client";

import NoteText from "@/components/ui/NoteText";
import { isStam } from "@/lib/stam";
import Icon from "@/components/ui/Icon";
import { Fragment, memo, useEffect, useRef, useState } from "react";
import type { CommentatorGroup, StudyText } from "@/lib/sefaria";
import { applyDivineName, applyNikud, HIGHLIGHT_COLORS, segNumLabel, settingsStore, type ReaderSettings, type SegmentNote } from "@/lib/reader";
import SegmentActions from "./SegmentActions";
import SegmentLayers from "./SegmentLayers";
import { isChazal } from "@/lib/study-layers";
import { parseUrlRef, sectionLabelHe, toHebrewNumeral } from "@/lib/refs";
import { parseAmud } from "@/lib/catalog";
import { perekAt, perakimStartingIn, type Perek } from "@/lib/perakim";
import VilnaSheet from "./VilnaSheet";
import MeasureArt from "./MeasureArt";
import PerekEnd from "./PerekEnd";
import SugyaFlow from "./SugyaFlow";
import { loadedNames, MarginCell, MarginPick } from "./LivingMargins";
import { ASKS, REPLIES, talkMap } from "@/lib/talk";
import { sidesOf } from "@/lib/daf-sides";
import { ordinal } from "@/lib/ordinal";
import { dafImage } from "@/lib/daf-image";
import { shareOrDownload } from "@/lib/browser-tools";
import { SUGYA_LABELS } from "@/lib/study-maps";
import { bookUnits, findBook } from "@/lib/catalog";
import { toast } from "@/lib/toast";
import { MarginMarks, MarginNotes, useMargins } from "./StudyMaps";
import { stripHtml } from "@/lib/text-utils";
import DafLineNumbers from "./DafLineNumbers";
import { OPEN_DEPTH_EVENT, type DepthTab, type OpenDepthDetail } from "./DepthPanel";
import { softNikud, colorTeamim, commentLang, glossify, markSages, markTalmudStructure, markTanakh, pickedGroups } from "@/lib/reading-tools";

export interface SourceProps {
  text: StudyText;
  selected: number;
  onSelect: (n: number) => void;
  disputeCounts: Record<number, number>;
  /** כמה שיטות יש במחלוקות של כל קטע */
  positionCounts?: Record<number, number>;
  settings: ReaderSettings;
  notes: Record<string, SegmentNote>;
  /** קטעים שתואמים לחיפוש (להבלטה) */
  matches?: Set<number>;
  /** הקטע שמוקרא כרגע */
  speaking?: number | null;
  commentaryLoading?: boolean;
  onSpeak?: (n: number) => void;
  /** קטעים שכבר נקראו (לנקודה ליד המספר) */
  seen?: Set<number>;
  /** מצב שינון: הקטעים שנחשפו */
  revealed?: Set<number>;
  /** בחירה מרובה של קטעים */
  multi?: Set<number> | null;
  /** הקטעים עם הכי הרבה פירושים */
  hot?: Set<number>;
}

/** ה-HTML של קטע לתצוגה: ניקוד, שם ה׳, סימני פרשה וקרי/כתיב, מבנה הגמרא וראשי תיבות */
export function displayHtml(text: StudyText, html: string, settings: ReaderSettings, first: boolean): string {
  let h = applyDivineName(applyNikud(html, settings.nikud), settings.godName);
  if (text.corpus === "TANAKH") h = markTanakh(h);
  if (text.isTalmud && settings.talmudMarks !== false) h = markTalmudStructure(h);
  if (settings.sages !== false && isChazal(text.corpus)) h = markSages(h);
  if (settings.gloss !== false) h = glossify(h, { aramaic: text.isTalmud });
  h = first ? withTevah(h) : h;
  if (settings.teamimColor && settings.nikud === "full") h = colorTeamim(h);
  return settings.softNikud && settings.nikud !== "none" ? softNikud(h) : h;
}

/** פרקי משנה שמתחילים בעמוד הזה, לפי הקטע שבו הם מתחילים */
function perekStarts(text: StudyText): Map<number, Perek> {
  const m = new Map<number, Perek>();
  if (text.corpus !== "BAVLI") return m;
  for (const p of perakimStartingIn(text.title, text.urlRef.split(".")[1] ?? "")) {
    const s = text.segments.find((x) => x.path[0] === p.segment);
    if (s) m.set(s.n, p);
  }
  return m;
}

function PerekHeading({ p }: { p?: Perek }) {
  if (!p) return null;
  return (
    <span className="mb-3 mt-1 block text-center font-serif text-xl font-bold" data-perek-start={p.n}>
      פרק {toHebrewNumeral(p.n)} — {p.he}
      
    </span>
  );
}

/** סינון גלובלי לפי תקופה (תרגומים תמיד מוצגים) */
export function eraAllowed(era: string, settings: Pick<ReaderSettings, "eraOnly">): boolean {
  return !settings.eraOnly || settings.eraOnly === "all" || era === settings.eraOnly || era === "TARGUM";
}

/** שורת תרגום (אונקלוס/יונתן) מתחת לפסוק */
function TargumLine({ text, n }: { text: StudyText; n: number }) {
  const groups = (text.commentary[n] ?? []).filter((g) => g.era === "TARGUM" && g.comments.length);
  const g = groups.find((x) => x.en === "Onkelos") ?? groups[0];
  if (!g) return null;
  return (
    <span className="targum-line mt-1.5 block text-[0.88em] text-ink/75" data-targum-line>
      <span className="me-1 rounded bg-surface-2 px-1.5 font-sans text-sm text-muted">{g.he}</span>
      <span className="sefaria-html" dangerouslySetInnerHTML={{ __html: g.comments.map((c) => c.bodyHtml).join(" ") }} />
    </span>
  );
}

function commentCount(text: StudyText, n: number): number {
  const loaded = (text.commentary[n] ?? []).reduce((s, g) => s + g.comments.length, 0);
  const pending = (text.pending[n] ?? []).reduce((t, g) => t + g.refs.length, 0);
  return loaded + pending;
}

const hlCss = (note?: SegmentNote) => HIGHLIGHT_COLORS.find((c) => c.id === note?.color)?.css;

/** מגלגל את הקטע הנבחר לתצוגה */
function useScrollToSelected(selected: number) {
  const refs = useRef<Record<number, HTMLElement | null>>({});
  const opened = useRef<number | null>(null);
  useEffect(() => {
    // פרק שנפתח בלי פסוק מסוים מתחיל מראשו, גם אם נבחר בו קטע עם מחלוקת
    if (opened.current === null) opened.current = Number(document.querySelector("[data-open-at]")?.getAttribute("data-open-at") ?? -1);
    if (opened.current === selected) return;
    opened.current = -1;
    const el = refs.current[selected];
    if (!el) return;
    const r = el.getBoundingClientRect();
    // קטע שמחוץ למסך — ממורכז; קטע שכבר נראה — תנועה מינימלית
    const outside = r.bottom < 80 || r.top > window.innerHeight - 40;
    el.scrollIntoView({ block: outside ? "center" : "nearest", behavior: "smooth" });
  }, [selected]);
  return refs;
}

function openDepth(n: number, tab: DepthTab) {
  window.dispatchEvent(new CustomEvent<OpenDepthDetail>(OPEN_DEPTH_EVENT, { detail: { n, tab } }));
}

function Badges({ text, n, positions, disputes, isSel, connections, hot }: { text: StudyText; n: number; positions?: number; disputes: number; isSel: boolean; connections: number; hot?: boolean }) {
  const comments = commentCount(text, n);
  if (!disputes && !comments && !connections) return null;
  const chip = "press inline-flex min-h-6 items-center gap-1 rounded underline-offset-4 hover:underline";
  return (
    <span className="seg-badges mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
      {hot && (
        <span className="font-medium text-gold" title="אחד הקטעים עם הכי הרבה פירושים בפרק" data-hot>
          קטע חם
        </span>
      )}
      {disputes > 0 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openDepth(n, "map");
          }}
          className={`${chip} font-semibold text-accent`}
        >
          <Icon name="scales" /> {disputes === 1 ? "מחלוקת אחת" : `${disputes} מחלוקות`}{positions ? `, ${positions} שיטות` : " ממופות"}
        </button>
      )}
      {comments > 0 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openDepth(n, "all");
          }}
          className={`${chip} text-muted hover:text-ink`}
        >
          <Icon name="chat" /> {comments} פירושים
        </button>
      )}
      {connections > 0 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openDepth(n, "links");
          }}
          className={`${chip} text-muted hover:text-ink`}
        >
          <Icon name="link" /> {connections} קשרים
        </button>
      )}
    </span>
  );
}

/** תצוגת לימוד נקייה: קטעים מופרדים עם תגיות מחלוקות, הדגשות והערות */
export const CleanView = memo(function CleanView({ text, selected, onSelect, disputeCounts, positionCounts, settings, notes, matches, speaking, onSpeak, seen, revealed, multi, hot }: SourceProps) {
  const refs = useScrollToSelected(selected);
  const starts = perekStarts(text);
  const talk = settings.talk && text.isTalmud ? talkMap(text.segments) : null;
  const living = !!settings.living;
  const [mr, ml] = living ? sidesOf(loadedNames(text).map((c) => c.en), settings.dafPick) : [null, null];
  return (
    <>
    {living && <MarginPick text={text} />}
    <div className={talk ? "tk-wrap" : undefined}>
    {talk && <SugyaFlow text={text} selected={selected} onSelect={onSelect} />}
    <ol className={`space-y-2 ${living ? "lm" : ""} ${talk ? "tk" : ""}`}>
      {text.segments.map((s) => {
        const isSel = s.n === selected;
        const note = notes[s.ref];
        const bg = hlCss(note);
        return (
          <li
            key={s.n}
            ref={(el) => void (refs.current[s.n] = el)}
            className="animate-fade-up print-break"
            style={{ ["--i" as string]: Math.min(s.n, 14) }}
            data-revealed={settings.memorize && (revealed?.has(s.n) || isSel) ? "" : undefined}
            data-multi={multi?.has(s.n) ? "" : undefined}
            data-talk={talk ? (ASKS.has(talk.get(s.n)?.node?.kind ?? "") ? "ask" : REPLIES.has(talk.get(s.n)?.node?.kind ?? "") ? "reply" : "say") : undefined}
          >
            {living && <MarginCell text={text} n={s.n} en={mr} open={isSel} />}
            <div className="min-w-0">
            {talk && (talk.get(s.n)?.who || talk.get(s.n)?.node) && <p className="tk-who">{talk.get(s.n)?.who && <b>{talk.get(s.n)!.who}</b>}{talk.get(s.n)?.node && <span>{SUGYA_LABELS[talk.get(s.n)!.node!.kind]}</span>}</p>}
            <PerekHeading p={starts.get(s.n)} />
            {settings.segHeadings && (
              <h2 className="sr-only" data-seg-heading>
                קטע {segNumLabel(s, settings)}: {stripHtml(s.html).split(/\s+/).slice(0, 6).join(" ")}
              </h2>
            )}
            <div
              onClick={() => onSelect(s.n)}
              data-match={matches?.has(s.n) ? "" : undefined}
              className={`group relative flex w-full cursor-pointer gap-4 rounded-lg border border-transparent px-4 py-3 text-start transition-colors ${
                isSel ? "bg-accent-soft/60" : "hover:bg-surface-2/70"
              } ${matches?.has(s.n) && !isSel ? "!border-sun" : ""} ${speaking === s.n ? "tts-active" : ""} ${multi?.has(s.n) ? "!border-accent !bg-accent-soft/60" : ""}`}
            >
              {isSel && <span aria-hidden className="absolute inset-y-0 start-0 w-[3px] bg-accent" />}
              {/* הפקד הנגיש של הקטע: מספר הקטע (מקלדת וקוראי מסך); לחיצה בכל מקום בקטע עושה את אותו הדבר */}
              <button
                type="button"
                onClick={(e) => (e.stopPropagation(), onSelect(s.n))}
                aria-pressed={isSel}
                data-n={s.n}
                aria-label={`קטע ${segNumLabel(s, settings)}${disputeCounts[s.n] ? ` — ${disputeCounts[s.n]} מחלוקות` : ""}`}
                className={`seg-num mt-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md font-serif text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
                  isSel ? "font-bold text-accent" : "text-muted group-hover:text-accent"
                } ${seen?.has(s.n) && !isSel ? "seg-read" : ""}`}
              >
                {segNumLabel(s, settings)}
              </button>
              <span className={`min-w-0 flex-1 ${settings.english && settings.englishSide && s.en ? "en-side" : ""}`}>
                <span
                  data-ref={s.ref}
                  data-seg={s.n}
                  className={`text-source sefaria-html reader-source block rounded-lg transition-colors ${settings.stam !== false && isStam(text.urlRef, s.n) ? "stam" : ""}`}
                  style={bg ? { background: bg, boxShadow: `0 0 0 4px ${bg}` } : undefined}
                  dangerouslySetInnerHTML={{ __html: displayHtml(text, s.html, settings, s.n === 1 || starts.has(s.n)) }}
                />
                {settings.targumLine && <TargumLine text={text} n={s.n} />}
                <SegmentLayers text={text} n={s.n} selected={isSel} steinsaltz={!!settings.steinsaltz} />
                {settings.english && s.en && <span lang="en" dir="ltr" className="en-text sefaria-html mt-2 block border-s-2 border-line ps-3 text-ink/80" dangerouslySetInnerHTML={{ __html: s.en }} />}
                {note?.note && (
                  <span className="mt-2 flex items-start gap-2 rounded-xl bg-accent-soft/70 px-3 py-2 text-sm">
                    <span aria-hidden><Icon name="note" /></span>
                    <span className="whitespace-pre-wrap"><NoteText>{note.note}</NoteText></span>
                  </span>
                )}
                <Badges text={text} n={s.n} positions={positionCounts?.[s.n]} disputes={disputeCounts[s.n] ?? 0} isSel={isSel} connections={text.connectionCounts[s.n] ?? 0} hot={hot?.has(s.n)} />
                {isSel && <SegmentActions text={text} segment={s} note={note} onSpeak={onSpeak} />}
              </span>
            </div>
            </div>
            {living && <MarginCell text={text} n={s.n} en={ml} open={isSel} />}
          </li>
        );
      })}
    </ol>
    </div>
    <MeasureArt urlRef={text.urlRef} onGo={onSelect} />
    {text.corpus === "BAVLI" && <PerekEnd title={text.title} section={text.urlRef.split(".")[1] ?? ""} next={text.next} />}
    </>
  );
});

/** קריאה רציפה: המקור והפירושים המרכזיים זה תחת זה, כמו ספר */
export const ContinuousView = memo(function ContinuousView({ text, selected, onSelect, settings, notes, speaking, commentaryLoading, onSpeak }: SourceProps) {
  const refs = useScrollToSelected(selected);
  const starts = perekStarts(text);
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const picked = settings.contPick ?? [];
  return (
    <>
      <ContChooser text={text} picked={picked} />
    <article className="space-y-7">
      {text.segments.map((s) => {
        const groups = pickedGroups((text.commentary[s.n] ?? []).filter((g) => eraAllowed(g.era, settings)), picked);
        const isSel = s.n === selected;
        const note = notes[s.ref];
        const bg = hlCss(note);
        return (
          <section
            key={s.n}
            ref={(el) => void (refs.current[s.n] = el)}
            onClick={() => onSelect(s.n)}
            className={`print-break rounded-3xl p-2 transition ${isSel ? "bg-accent-soft/60" : ""} ${speaking === s.n ? "tts-active" : ""}`}
          >
            <PerekHeading p={starts.get(s.n)} />
            <p className="text-source reader-source text-justify">
              <span className="seg-num me-2 rounded-lg bg-surface-2 px-2 py-0.5 align-middle font-sans text-xs text-muted">{segNumLabel(s, settings)}</span>
              <span data-ref={s.ref}
                  data-seg={s.n} className={`sefaria-html ${settings.stam !== false && isStam(text.urlRef, s.n) ? "stam" : ""}`} style={bg ? { background: bg } : undefined} dangerouslySetInnerHTML={{ __html: displayHtml(text, s.html, settings, s.n === 1 || starts.has(s.n)) }} />
            </p>
            {settings.targumLine && <TargumLine text={text} n={s.n} />}
            <SegmentLayers text={text} n={s.n} selected={isSel} steinsaltz={!!settings.steinsaltz} />
            {settings.english && s.en && <p lang="en" dir="ltr" className="en-text sefaria-html mt-2 text-ink/75" dangerouslySetInnerHTML={{ __html: s.en }} />}
            {note?.note && <p className="mt-2 rounded-xl bg-accent-soft/70 px-3 py-2 text-sm"><Icon name="note" /> <NoteText>{note.note}</NoteText></p>}
            {commentaryLoading && isSel && <div className="shimmer mt-3 h-16 rounded-2xl" />}
            {groups.length > 0 && (
              <div className="comment-body mt-3 space-y-2 border-s border-line ps-4 text-sm leading-relaxed">
                {groups.slice(0, isSel || expanded.has(s.n) ? groups.length : 3).map((g) => (
                  <InlineGroup key={g.en} g={g} />
                ))}
                {!isSel && groups.length > 3 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpanded((x) => {
                        const n = new Set(x);
                        if (n.has(s.n)) n.delete(s.n);
                        else n.add(s.n);
                        return n;
                      });
                    }}
                    className="press text-xs text-gold underline"
                    data-cont-more
                  >
                    {expanded.has(s.n) ? "הצג פחות" : `עוד ${groups.length - 3} מפרשים`}
                  </button>
                )}
              </div>
            )}
            {isSel && <SegmentActions text={text} segment={s} note={note} onSpeak={onSpeak} />}
          </section>
        );
      })}
    </article>
    </>
  );
});

/** בחירת המפרשים שמוצגים בתצוגה הרציפה */
function ContChooser({ text, picked }: { text: StudyText; picked: string[] }) {
  if (text.commentators.length < 2) return null;
  const toggle = (en: string) =>
    settingsStore.set((s) => {
      const cur = new Set(s.contPick ?? []);
      if (cur.has(en)) cur.delete(en);
      else cur.add(en);
      return { ...s, contPick: [...cur] };
    });
  return (
    <details className="no-print mb-3 rounded-2xl border border-line bg-surface px-3 py-2 text-sm" data-cont-chooser>
      <summary className="cursor-pointer select-none">מפרשים להצגה {picked.length ? `(${picked.length} נבחרו)` : "(כולם)"}</summary>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {text.commentators.map((c) => (
          <button key={c.en} type="button" onClick={() => toggle(c.en)} aria-pressed={picked.includes(c.en)} className={`press rounded-lg border px-2.5 py-0.5 text-xs ${picked.includes(c.en) ? "border-accent bg-accent-soft font-semibold" : "border-line"}`}>
            {c.he}
          </button>
        ))}
        {picked.length > 0 && (
          <button type="button" onClick={() => settingsStore.set((s) => ({ ...s, contPick: [] }))} className="press rounded-lg px-2.5 py-0.5 text-xs text-gold underline" data-cont-all>
            הצג את כולם
          </button>
        )}
      </div>
    </details>
  );
}

/** תג שפת הפירוש: ארמית / עברית */
export function LangBadge({ html }: { html: string }) {
  const lang = commentLang(html);
  return (
    <span className="me-1 rounded bg-surface-2 px-1 align-middle font-sans text-sm text-muted" data-lang={lang} title={lang === "aramaic" ? "הפירוש כתוב בארמית" : "הפירוש כתוב בעברית"}>
      {lang === "aramaic" ? "ארמית" : "עברית"}
    </span>
  );
}

function InlineGroup({ g }: { g: CommentatorGroup }) {
  return (
    <p>
      <b className="font-serif text-gold">{g.he}: </b>
      {g.comments.length > 0 && <LangBadge html={g.comments.map((c) => c.bodyHtml).join(" ")} />}
      {g.comments.map((c, i) => (
        <span key={c.id}>
          {i > 0 && " · "}
          {c.dibur && <b className="comment-dibur font-serif">{c.dibur}. </b>}
          <span className="sefaria-html" dangerouslySetInnerHTML={{ __html: c.bodyHtml }} />
        </span>
      ))}
    </p>
  );
}

/** כותרת רצה כמו בדפוס וילנא: שם הספר במרכז, מספר הדף בפינה החיצונית (ע״א — . , ע״ב — :) */
export function runningHead(urlRef: string, fallbackTitle: string): { title: string; folio: string; amudB: boolean; amudLabel: string } {
  const p = parseUrlRef(urlRef);
  const title = p?.book?.he ?? fallbackTitle;
  const amud = p ? parseAmud(p.section) : null;
  if (amud) {
    const daf = toHebrewNumeral(amud.daf, false);
    return { title, folio: `${daf}${amud.amud === "a" ? "." : ":"}`, amudB: amud.amud === "b", amudLabel: `דף ${daf} ${amud.amud === "a" ? "עמוד א" : "עמוד ב"}` };
  }
  const label = p ? sectionLabelHe(p.book, p.section) : "";
  return { title, folio: label, amudB: false, amudLabel: label };
}

/** עוטף את המילה הראשונה ב"תיבה" מוגדלת וממוסגרת (רק בתחילת פרק/דף) */
export function withTevah(html: string): string {
  return html.replace(/^((?:\s|<[^>]+>)*)([^\s<]+)/, '$1<span class="tevah">$2</span>');
}

function SideColumn({ bare, text, commentator, selected, onSelect, loading, hovered, onHover, className = "" }: { bare?: boolean; className?: string; text: StudyText; commentator: string | null; selected: number; onSelect: (n: number) => void; loading?: boolean; hovered: number | null; onHover: (n: number | null) => void }) {
  if (!commentator) return <div className={`daf-col ${className}`}>{loading && <div className="shimmer mx-3 h-40 rounded-lg" />}</div>;
  const he = text.commentators.find((c) => c.en === commentator)?.he ?? commentator;
  return (
    <section aria-label={he} className={bare ? "" : `daf-col min-w-0 px-3 sm:px-4 ${className}`}>
      <h2 className="daf-col-head mb-2 pb-1 text-center text-base sm:text-lg">{he}</h2>
      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="shimmer h-12 rounded" />
          ))}
        </div>
      ) : (
        <div className="daf-rashi space-y-1">
          {text.segments.map((s) => {
            const g = text.commentary[s.n]?.find((x) => x.en === commentator);
            if (!g) return null;
            return g.comments.map((c) => (
              <p
                key={c.id}
                data-cm={s.n}
                data-dib={c.dibur ?? undefined}
                onClick={() => onSelect(s.n)}
                onMouseEnter={() => onHover(s.n)}
                onMouseLeave={() => onHover(null)}
                className={`cursor-pointer px-1 transition-colors duration-300 ${s.n === selected ? "seg-selected" : s.n === hovered ? "seg-hover" : "hover:bg-surface-2"}`}
              >
                {c.dibur && <b>{c.dibur}. </b>}
                <span className="sefaria-html" dangerouslySetInnerHTML={{ __html: c.bodyHtml }} />
              </p>
            ));
          })}
        </div>
      )}
    </section>
  );
}

function DafPicks({ text, names, inner, outer, third }: { text: StudyText; names: string[]; inner: string | null; outer: string | null; third: string | null }) {
  return (
      <div className="daf-pick no-print flex flex-wrap items-center justify-center gap-2 px-3 pt-2 text-xs text-muted" data-daf-pick>
        {(
          [
            ["inner", "פירוש פנימי", inner],
            ["outer", "פירוש חיצוני", outer],
            ["third", "עמודה שלישית", third],
          ] as const
        ).map(([k, label, cur]) => (
          <label key={k} className="flex items-center gap-1">
            {label}
            <select
              value={cur ?? ""}
              onChange={(e) => settingsStore.set((s) => ({ ...s, dafPick: { ...s.dafPick, [k]: e.target.value || undefined } }))}
              className="rounded-md border border-line bg-bg px-1 py-0.5 text-ink"
              data-daf-pick-select={k}
            >
              {k === "third" && <option value="">ללא</option>}
              {names.map((n) => (
                <option key={n} value={n}>
                  {text.commentators.find((c) => c.en === n)?.he ?? n}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
  );
}

/** מסך רחב מספיק לדף שלם. בשרת: כן */
function useWide() {
  const [w, setW] = useState(true);
  useEffect(() => { const m = matchMedia("(min-width: 48rem)"), on = () => setW(m.matches); on(); m.addEventListener("change", on); return () => m.removeEventListener("change", on); }, []);
  return w;
}

/**
 * צורת הדף בסגנון וילנא: מסגרת דף, כותרת רצה, הגמרא במרכז, ורש״י תמיד בצד הכריכה —
 * מימין בעמוד א׳ ומשמאל בעמוד ב׳ (כמו בגמרא מודפסת), והמפרש השני בצד החיצוני.
 */
export const DafView = memo(function DafView({ text, selected, onSelect, settings, notes, commentaryLoading }: SourceProps) {
  const names = text.commentators.map((c) => c.en), ready = loadedNames(text).map((c) => c.en);
  // מפרש שעוד לא נטען אינו נבחר מעצמו, רק אם הלומד ביקש אותו
  const [inner, outer, more1, more2] = sidesOf(ready.length ? ready : names, settings.dafPick);
  const wide = useWide(), [whole, setWhole] = useState(false);
  const print = !settings.dafCols && (wide || whole);
  const center = settings.dafCenter ?? 1.7;
  const third = settings.dafPick?.third && names.includes(settings.dafPick.third) && settings.dafPick.third !== inner && settings.dafPick.third !== outer ? settings.dafPick.third : null;
  const starts = perekStarts(text);
  const margins = useMargins(text.urlRef, text.corpus === "BAVLI" && settings.margins !== false);
  // בטלפון: עמודה אחת, ולשוניות לטקסט ולכל מפרש
  const [phoneTab, setPhoneTab] = useState("main");
  const heOf = (en: string) => text.commentators.find((c) => c.en === en)?.he ?? en;
  const book = findBook(text.title), units = book ? bookUnits(book) : [], at = units.indexOf(text.urlRef);
  const perekHere = book?.corpus === "BAVLI" ? perekAt(text.title, text.urlRef.split(".")[1] ?? "", text.segments[0]?.path[0] ?? 1) : null;
  const phoneTabs: [string, string][] = [["main", text.isTalmud ? "גמרא" : "הטקסט"], ...[inner, outer, third].filter((x): x is string => !!x).map((x): [string, string] => [x, heOf(x)])];
  const activeTab = phoneTabs.some(([id]) => id === phoneTab) ? phoneTab : "main";
  const onPhone = (id: string | null) => (id === activeTab ? "" : "max-md:hidden print:block");
  // הדגשה הדדית: מעבר עכבר על פירוש מדגיש את הקטע שלו, ועל קטע — את הפירושים עליו
  const [hovered, setHovered] = useState<number | null>(null);
  const head = runningHead(text.urlRef, text.heTitle);
  // RTL: העמודה הראשונה ברשת היא הימנית
  const [right, left] = head.amudB ? [outer, inner] : [inner, outer];
  const folio = (
    <span className="font-serif text-lg font-black sm:text-xl" aria-label={head.amudLabel}>
      {head.folio}
    </span>
  );
  const mainText = (
    <>
      {settings.dafLines && <DafLineNumbers dep={`${text.urlRef}|${settings.nikud}|${print}`} />}
      {text.segments.map((s, i) => {
        const bg = hlCss(notes[s.ref]);
        const html = displayHtml(text, s.html, settings, false);
        const perek = starts.get(s.n);
        return (
          <Fragment key={s.n}>
            <PerekHeading p={perek} />
            <MarginMarks notes={margins.notes} n={s.n} />
            <span
              data-ref={s.ref}
              data-seg={s.n}
              onClick={() => onSelect(s.n)}
              onMouseEnter={() => setHovered(s.n)}
              onMouseLeave={() => setHovered(null)}
              className={`sefaria-html cursor-pointer transition-colors duration-300 ${s.n === selected ? "seg-selected" : s.n === hovered ? "seg-hover" : ""}`}
              style={bg && s.n !== selected ? { background: bg } : undefined}
              dangerouslySetInnerHTML={{ __html: (i === 0 || perek ? withTevah(html) : html) + " " }}
            />
          </Fragment>
        );
      })}
    </>
  );
  const share = async () => {
    const part = (en: string | null) => en ? { he: heOf(en), t: text.segments.flatMap((s) => (text.commentary[s.n] ?? []).filter((g) => g.en === en).flatMap((g) => g.comments.map((c) => `${c.dibur ? `${c.dibur}. ` : ""}${c.plain}`))).join(" ").slice(0, 2600) } : undefined;
    try {
      const b = await dafImage({ title: head.title, sub: [perekHere?.he, head.amudLabel].filter(Boolean).join(", "), main: text.segments.map((s) => stripHtml(displayHtml(text, s.html, settings, false))).join(" ").slice(0, 2600), right: part(right), left: part(left) });
      await shareOrDownload(b, `${text.urlRef.replace(/[^\w.-]+/g, "_")}.png`, `${head.title}, ${head.amudLabel}`);
    } catch { toast("יצירת התמונה נכשלה. נסו שוב.", "⚠️"); }
  };
  const shapeBar = (
    <p className="vs-shape no-print">
      {wide ? <button type="button" aria-pressed={!settings.dafCols} onClick={() => settingsStore.set((s) => ({ ...s, dafCols: !s.dafCols }))}>{settings.dafCols ? "לצורת הדפוס" : "לעמודות פשוטות"}</button> : <button type="button" aria-pressed={whole} onClick={() => setWhole((x) => !x)} data-whole-page>{whole ? "ללשוניות" : "הדף השלם, עם הגדלה"}</button>}
    </p>
  );
  if (print) {
    const col = (en: string | null) => en && <SideColumn bare text={text} commentator={en} selected={selected} onSelect={onSelect} loading={commentaryLoading} hovered={hovered} onHover={setHovered} />;
    return (
      <div className="animate-fade-up">
        {shapeBar}
        <DafPicks text={text} names={names} inner={inner} outer={outer} third={third} />
        <VilnaSheet
          key={text.urlRef}
          urlRef={text.urlRef} prev={text.prev} next={text.next} settings={settings} share={() => void share()}
          deps={`${ready.length}|${commentaryLoading}|${inner}|${outer}|${settings.scale}|${settings.leading}|${settings.commentScale}|${settings.nikud}|${settings.font}|${settings.gloss}|${settings.letterSpacing}|${settings.godName}|${!!margins.notes}|${Object.keys(text.commentary).length}`}
          head={<div className="vs-head"><span>{perekHere ? perekHere.he : head.amudLabel}</span><span>{perekHere ? ordinal(perekHere.n) : ""}</span><b>{head.title}</b><span className="vs-folio" aria-label={head.amudLabel}>{head.folio}</span>{at >= 0 && units.length > 1 && <i className="vs-gold" title={`${at + 1} מתוך ${units.length}`} style={{ width: `${((at + 1) / units.length) * 100}%` }} data-gold={at + 1} />}</div>}
          right={col(right)} left={col(left)} main={<div className="text-source reader-source-daf daf-main">{mainText}</div>}
          below={text.corpus !== "BAVLI" && (third || more1 || more2) ? <div className="vs-below">{[...new Set([third ?? more1, more2])].filter((x) => x && x !== inner && x !== outer).map((x) => <div key={x}>{col(x!)}</div>)}</div> : third ? <div className="vs-below"><div>{col(third)}</div></div> : null}
          foot={text.corpus === "BAVLI" ? <><MeasureArt urlRef={text.urlRef} onGo={onSelect} /><PerekEnd title={text.title} section={text.urlRef.split(".")[1] ?? ""} next={text.next} /></> : null}
        />
        <MarginNotes state={margins} selected={selected} onSelect={onSelect} />
      </div>
    );
  }
  return (
    <>
    {shapeBar}
    <div className="daf-page animate-fade-up overflow-hidden rounded-sm">
      <div className="daf-runninghead grid grid-cols-[5rem_1fr_5rem] items-center px-4 py-2 sm:px-6">
        <span className="justify-self-start">{!head.amudB ? null : folio}</span>
        <p className="text-center font-serif text-xl font-black tracking-wide sm:text-2xl">
          {head.title}
        </p>
        <span className="justify-self-end">{head.amudB ? null : folio}</span>
      </div>
      <DafPicks text={text} names={names} inner={inner} outer={outer} third={third} />
      {phoneTabs.length > 1 && (
        <div role="tablist" aria-label="הטקסט והמפרשים" className="no-print scrollbar-thin flex gap-1 overflow-x-auto px-3 pt-3 md:hidden" data-daf-tabs>
          {phoneTabs.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={activeTab === id} onClick={() => setPhoneTab(id)} className={`press shrink-0 rounded-lg border px-3 py-1 text-sm ${activeTab === id ? "border-accent bg-accent-soft font-bold" : "border-line"}`}>
              {label}
            </button>
          ))}
        </div>
      )}
      <div className="daf-grid grid py-4 sm:py-5" style={{ ["--daf-cols" as string]: `1fr ${center}fr 1fr${third ? " 1fr" : ""}` }} data-daf-grid>
        <SideColumn className={onPhone(right)} text={text} commentator={right} selected={selected} onSelect={onSelect} loading={commentaryLoading} hovered={hovered} onHover={setHovered} />
        <section aria-label={text.heRef} className={`daf-col min-w-0 px-3 sm:px-5 ${onPhone("main")}`}>
          <h2 className="daf-col-head mb-2 pb-1 text-center text-base sm:text-lg">{text.isTalmud ? "גמרא" : text.heTitle}</h2>
          <div className="text-source reader-source-daf daf-main relative">
            {mainText}
          </div>
        </section>
        <SideColumn className={onPhone(left)} text={text} commentator={left} selected={selected} onSelect={onSelect} loading={commentaryLoading} hovered={hovered} onHover={setHovered} />
        {third && <SideColumn className={onPhone(third)} text={text} commentator={third} selected={selected} onSelect={onSelect} loading={commentaryLoading} hovered={hovered} onHover={setHovered} />}
      </div>
      <MarginNotes state={margins} selected={selected} onSelect={onSelect} />
      {!inner && !outer && <p className="pb-4 text-center text-sm text-muted">אין מפרשים זמינים לפריסה הקלאסית בפרק זה.</p>}
      <MeasureArt urlRef={text.urlRef} onGo={onSelect} />
      {text.corpus === "BAVLI" && <PerekEnd title={text.title} section={text.urlRef.split(".")[1] ?? ""} next={text.next} />}
    </div>
    </>
  );
});

export function ScaleIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v18M5 21h14M7 7h10M7 7l-3 7a3 3 0 0 0 6 0L7 7Zm10 0-3 7a3 3 0 0 0 6 0l-3-7Z" />
    </svg>
  );
}
