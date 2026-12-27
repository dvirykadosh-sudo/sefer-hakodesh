"use client";

import { mergeCommentary } from "@/lib/commentary-merge";
import { countOf } from "@/lib/count";
import Icon from "@/components/ui/Icon";
import { parashaOf } from "@/data/parashot";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { copyText, toast } from "@/lib/toast";
import { toggleBookmark, bookmarksStore, bookmarkKey } from "@/lib/bookmarks";
import { countWords, readingMinutes } from "@/lib/extras";
import { cycleTheme, themeLabel } from "@/components/ThemeSwitcher";
import { fromHebrewNumeral, toHebrewNumeral } from "@/lib/refs";
import ChavrutaLauncher from "./ChavrutaLauncher";
import OfflineSaveButton from "@/components/pwa/OfflineSaveButton";
import { chavrutaStore, ensureClientId } from "@/lib/chavruta";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CommentaryData, StudyBase, StudyText } from "@/lib/sefaria";
import type { DisputeDTO } from "@/lib/disputes";
import { findBook } from "@/lib/catalog";
import { heRefFromUrl, parseUrlRef, studyHref } from "@/lib/refs";
import { bookUnits, type Book } from "@/lib/catalog";
import dynamic from "next/dynamic";
import { saveLastPlace } from "@/lib/progress";
import { markCompleted, recordStudy, statsStore, tickStudyMinute, unmarkCompleted } from "@/lib/stats";
import { createPlan, planProgress, plansStore } from "@/lib/plans";
import { lastSegmentStore, scaleByViewStore } from "@/lib/study-extras";
import { chapterChime } from "@/lib/soft-sound";
import { applyNikud, buzz, haptic, notesStore, settingsStore, type ViewMode } from "@/lib/reader";
import { ashkenazi, highlightMatches, speakSequence, textIncludes } from "@/lib/browser-tools";
import { stripHtml } from "@/lib/text-utils";
import { addVisit, chapterNotesStore, starKey, starredStore, studyToolsStore, toggleStar, viewByCorpusStore, visitsStore } from "@/lib/study-extras";
import { dayKey } from "@/lib/stats";
import TtsBar from "./TtsBar";
import NavPanel from "./NavPanel";
import { SifreiChapterLink } from "./SifreiLinks";
import { CleanView, ContinuousView, DafView, type SourceProps } from "./SourceText";
import { burstConfetti } from "@/components/fun/confetti";
import StudyMore from "./StudyMore";
import ChapterTakeaway from "./ChapterTakeaway";
import ChapterEnd from "./ChapterEnd";
import ChapterOpen from "./ChapterOpen";
import { useQuietHeader } from "./useQuietHeader";
import ChapterBrief from "./ChapterBrief";
import ReadingModes, { modeClass, modeStyle } from "./ReadingModes";
import DepthPanel from "./DepthPanel";
import ReaderToolbar from "./ReaderToolbar";
import DepthSheet from "./DepthSheet";
import { OPEN_DEPTH_EVENT, type DepthTab, type OpenDepthDetail } from "./DepthPanel";
import GlossTap from "./GlossTap";
import WordPopover from "./WordPopover";
import type { VoiceCommand } from "@/lib/voice-commands";
import DiburLink from "./DiburLink";
import NotebookDrop from "./NotebookDrop";
import Radial from "./Radial";
import Ink from "@/components/desk/Ink";
import VerseMenu from "./VerseMenu";
import SyncWindow from "./SyncWindow";
import { ChapterWheel, OpenTabs, SplitPane } from "./StudyEdges";
import SageCard from "./SageCard";
import Marker from "./Marker";
import SideBySide from "./SideBySide";
import { AudioOnly, Captions, ChapterMap, GoalRing, MultiSelectBar, UnitSlider, WordMagnifier } from "./ReadingAids";
import { hotSegments, isLongSwipe, rangeBetween } from "@/lib/reading-tools";
import { FloatingCommentWindow } from "./CommentTools";
import { OpenBook, PairBar } from "./StudyMaps";
import { perekAt } from "@/lib/perakim";
import { resolveKey } from "@/lib/shortcuts";
import { qa } from "@/lib/pronounce";
import WordPaint, { paintSpoken } from "./WordPaint";
import { ttsRateByBookStore } from "@/lib/study-extras";

const BookMode = dynamic(() => import("@/components/sifrei/BookMode"), { ssr: false });
// חלונות שנפתחים רק לפי בקשה נטענים רק אז
const ChavrutaPanel = dynamic(() => import("./ChavrutaPanel"), { ssr: false });
const CardMode = dynamic(() => import("./CardMode"), { ssr: false });
const VoiceControl = dynamic(() => import("./VoiceControl"), { ssr: false });

type MobileTab = "nav" | "text" | "depth";

interface Props {
  base: StudyBase;
  /** טקסטי הפירושים — מגיעים בהזרמה אחרי שהטקסט כבר מוצג */
  commentary: Promise<CommentaryData>;
  /** פירושים שהתעכבו (null כשאין כאלה) */
  late: Promise<CommentaryData | null>;
  disputes: DisputeDTO[];
  initialSegment: number;
  /** תחילת הפרק הבא, להצצה בסוף */
  nextVerse?: string | null;
  /** תקציר ושאלת פתיחה לפרק בתנ״ך */
  brief?: { s: string; q: string } | null;
  initialView: ViewMode;
}

const EMPTY: CommentaryData = { commentary: {} };

/** עמודות זו לצד זו: מחשב, וגם טאבלט לרוחב */
const WIDE = "(min-width: 1024px), (min-width: 768px) and (orientation: landscape) and (min-height: 500px)";
function subscribeDesktop(cb: () => void) {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const useIsDesktop = () =>
  useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(WIDE).matches,
    () => true,
  );

export default function StudyClient({ base, commentary: commentaryPromise, late, disputes, initialSegment, initialView, nextVerse, brief }: Props) {
  const [loaded, setLoaded] = useState<CommentaryData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    commentaryPromise.then(
      (d) => alive && setLoaded(d),
      (e: unknown) => alive && (setLoaded(EMPTY), setLoadError(e instanceof Error && e.message ? e.message : "טעינת הפירושים נכשלה")),
    );
    late.then(
      (d) => alive && d && setLoaded((cur) => ({ links: cur?.links, commentary: mergeCommentary(cur?.commentary ?? {}, d.commentary), warning: d.warning, failedRefs: d.failedRefs })),
      () => alive && setLoaded((cur) => (cur?.partial ? { ...cur, partial: false, warning: "חלק מהפירושים לא נטענו כרגע. נסו לרענן את הדף בעוד רגע." } : cur)),
    );
    return () => {
      alive = false;
    };
  }, [commentaryPromise, late]);
  const commentaryLoading = loaded === null;
  const moreComing = commentaryLoading || !!loaded?.partial;
  const text: StudyText = useMemo(() => ({ ...base, ...loaded?.links, ...(loaded ?? EMPTY) }), [base, loaded]);
  const warning = loadError ? `הפירושים לא נטענו (${loadError}). הטקסט זמין במלואו — נסו לרענן.` : text.warning;
  // טעינה חוזרת של הפירושים בלבד, בלי לרענן את הדף. פירושים שכבר נטענו שמורים במטמון השרת,
  // כך שבפועל רק החסרים נשלפים שוב מ-Sefaria
  const [retrying, setRetrying] = useState(false);
  const retryCommentary = useCallback(async () => {
    setRetrying(true);
    try {
      const res = await fetch(`/api/text/${encodeURIComponent(base.urlRef)}?retry=${Date.now()}`, { cache: "no-store" });
      const j = (await res.json().catch(() => null)) as (CommentaryData & { error?: string }) | null;
      if (!res.ok || !j?.commentary) throw new Error(j?.error || `שגיאה ${res.status}`);
      setLoaded((cur) => ({ links: cur?.links, commentary: j.commentary, warning: j.warning, failedRefs: j.failedRefs }));
      setLoadError(null);
      toast(j.failedRefs?.length ? `${j.failedRefs.length === 1 ? "פירוש אחד עדיין חסר" : `${j.failedRefs.length} פירושים עדיין חסרים`} — אפשר לנסות שוב בעוד רגע` : "כל הפירושים נטענו", j.failedRefs?.length ? "⏳" : "✅");
    } catch (e) {
      toast(`הטעינה החוזרת נכשלה: ${e instanceof Error ? e.message : "שגיאת רשת"}`, "⚠️");
    } finally {
      setRetrying(false);
    }
  }, [base.urlRef]);

  const [segment, setSegment] = useState(initialSegment);
  const [view, setView] = useState<ViewMode>(initialView);
  const [navOpen, setNavOpen] = useState(true);
  const [focusMode, setFocusMode] = useState(false);
  // גובה הגלילה נשמר לכל פרק, וחוזר כשחוזרים אליו באותה לשונית
  useEffect(() => {
    const el = document.querySelector<HTMLElement>("[data-study-scroll]");
    if (!el) return;
    const key = `sefer-scroll:${text.urlRef}`;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const save = () => {
      clearTimeout(timer);
      timer = setTimeout(() => { try { sessionStorage.setItem(key, String(Math.round(el.scrollTop))); } catch { /* אחסון חסום */ } }, 150);
    };
    try {
      const y = Number(sessionStorage.getItem(key));
      if (y > 0 && !/\.\d+[ab]?\.\d+$/.test(decodeURIComponent(window.location.pathname))) requestAnimationFrame(() => { el.scrollTop = y; });
    } catch { /* אחסון חסום */ }
    el.addEventListener("scroll", save, { passive: true });
    return () => { clearTimeout(timer); el.removeEventListener("scroll", save); };
  }, [text.urlRef]);
  const toolsOpen = studyToolsStore.use().open;
  const headRef = useQuietHeader();
  const inRoom = !!chavrutaStore.use().roomId;
  const [bookMode, setBookMode] = useState(false);
  const [ink, setInk] = useState(false), inkRoot = useCallback(() => document.querySelector<HTMLElement>("[data-ink-host]"), []);
  const [split, setSplit] = useState(false);
  const [voice, setVoice] = useState(false);
  // טאבלט: שתי עמודות (הניווט מקופל). מסך גדול מאוד: שלוש עמודות רחבות
  const [screen, setScreen] = useState<"tablet" | "normal" | "huge">("normal");
  useEffect(() => {
    const on = () => setScreen(window.innerWidth < 1280 ? "tablet" : window.innerWidth >= 1800 ? "huge" : "normal");
    on();
    if (window.innerWidth < 1500) setNavOpen(false);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  // מצב ריכוז מסתיר גם את כותרת האתר העליונה
  useEffect(() => {
    document.documentElement.classList.toggle("study-focus", focusMode);
    return () => document.documentElement.classList.remove("study-focus");
  }, [focusMode]);
  const router = useRouter();
  const [mobileTab, setMobileTab] = useState<MobileTab>("text");
  const [sheetOpen, setSheetOpen] = useState(false);
  // שמירת מיקום הגלילה בכל לשונית בטלפון (טקסט / מפרשים / ניווט)
  const tabScroll = useRef<Record<string, number>>({});
  const tabFirst = useRef(true);
  const switchTab = useCallback(
    (t: MobileTab) => {
      tabScroll.current[mobileTab] = window.scrollY;
      setMobileTab(t);
    },
    [mobileTab],
  );
  useEffect(() => {
    if (tabFirst.current) {
      tabFirst.current = false;
      return;
    }
    window.scrollTo(0, tabScroll.current[mobileTab] ?? 0);
  }, [mobileTab]);
  const [depthTab, setDepthTab] = useState<DepthTab>("map");
  const isDesktop = useIsDesktop();
  const settings = settingsStore.use();
  /** קישור לפרק אחר ששומר על התצוגה הנוכחית */
  const navHref = useCallback((r: string) => studyHref(r) + (view !== "clean" ? `?view=${view}` : ""), [view]);

  // התצוגה האחרונה לכל קורפוס: בלי ?view בכתובת — חוזרים לתצוגה שבחרתם בפעם הקודמת בקורפוס הזה
  const viewRestored = useRef(false);
  useEffect(() => {
    if (viewRestored.current) return;
    viewRestored.current = true;
    if (new URL(window.location.href).searchParams.has("view") || !base.corpus) return;
    const v = viewByCorpusStore.get()[base.corpus];
    if (v && v !== view) setView(v);
  }, [base.corpus, view]);
  useEffect(() => {
    if (viewRestored.current && base.corpus) viewByCorpusStore.set((m) => (m[base.corpus!] === view ? m : { ...m, [base.corpus!]: view }));
  }, [view, base.corpus]);

  // מונה חזרות: כל יום שבו פתחתם את הפרק
  const visits = visitsStore.use();
  useEffect(() => {
    visitsStore.set((all) => addVisit(all, base.urlRef, dayKey()));
  }, [base.urlRef]);
  const timesLearned = visits[base.urlRef]?.length ?? 0;
  const notes = notesStore.use();

  const book = findBook(text.title);
  const heRef = heRefFromUrl(text.urlRef);
  // בתורה: שם הפרשה של הפסוק הנוכחי
  const chapterNum = Number(text.urlRef.split(".")[1]);
  const parasha = book && chapterNum ? parashaOf(book.en, chapterNum, segment) : null;
  const perek = book?.corpus === "BAVLI" ? perekAt(book.en, text.urlRef.split(".")[1] ?? "", text.segments.find((s) => s.n === segment)?.path[0] ?? 1) : null;
  const minutes = useMemo(() => readingMinutes(countWords(text.segments.map((s) => s.html))), [text.segments]);
  const segLabel = text.segments.find((s) => s.n === segment)?.label ?? String(segment);
  const bookmarks = bookmarksStore.use();
  const isBookmarked = bookmarks.some((b) => b.key === bookmarkKey(text.urlRef, segment));

  // טעינה מוקדמת של הפרק הבא והקודם — מעבר מיידי
  useEffect(() => {
    if (text.next) router.prefetch(navHref(text.next));
    if (text.prev) router.prefetch(navHref(text.prev));
  }, [router, text.next, text.prev, navHref]);

  const disputeCounts = useMemo(() => {
    const m: Record<number, number> = {};
    for (const d of disputes) m[d.segment] = (m[d.segment] ?? 0) + 1;
    return m;
  }, [disputes]);
  const positionCounts = useMemo(() => {
    const m: Record<number, number> = {};
    for (const d of disputes) m[d.segment] = (m[d.segment] ?? 0) + d.positions.length;
    return m;
  }, [disputes]);

  useEffect(() => {
    saveLastPlace({ urlRef: text.urlRef, heRef, segment, excerpt: stripHtml(text.segments.find((x) => x.n === segment)?.html ?? "").slice(0, 110) });
    recordStudy({ urlRef: text.urlRef, heRef, corpus: text.corpus, segment, total: text.segments.length });
  }, [text.urlRef, heRef, segment, text.corpus, text.segments]);

  // דקות לימוד פעילות (רק כשהלשונית גלויה) — לסטטיסטיקה האישית
  useEffect(() => {
    const bookEn = parseUrlRef(text.urlRef)?.book?.en;
    const id = setInterval(() => document.visibilityState === "visible" && tickStudyMinute(bookEn), 60_000);
    return () => clearInterval(id);
  }, [text.urlRef]);

  // סנכרון הכתובת (ללא ניווט) כדי שאפשר יהיה לשתף קישור לקטע
  useEffect(() => {
    const url = new URL(window.location.href);
    url.pathname = studyHref(segment > 1 ? `${text.urlRef}.${segment}` : text.urlRef);
    if (view !== "clean") url.searchParams.set("view", view);
    else url.searchParams.delete("view");
    window.history.replaceState(null, "", url);
  }, [segment, view, text.urlRef]);

  // מצב שינון: קטעים שנחשפו; בחירה מרובה: Shift+לחיצה בוחר טווח, ובמצב בחירה כל לחיצה מוסיפה/מסירה
  const [revealed, setRevealed] = useState<Set<number>>(() => new Set());
  const [multi, setMulti] = useState<Set<number> | null>(null);
  const shiftRef = useRef(false);
  const anchorRef = useRef(initialSegment);
  useEffect(() => {
    const on = (e: PointerEvent | KeyboardEvent) => void (shiftRef.current = e.shiftKey);
    window.addEventListener("pointerdown", on, true);
    window.addEventListener("keydown", on, true);
    return () => (window.removeEventListener("pointerdown", on, true), window.removeEventListener("keydown", on, true));
  }, []);
  const select = useCallback((n: number) => {
    if (shiftRef.current) {
      const r = rangeBetween(anchorRef.current, n);
      setMulti((m) => new Set([...(m ?? []), ...r]));
      return;
    }
    setMulti((m) => {
      if (!m) return m;
      const next = new Set(m);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });
    anchorRef.current = n;
    setRevealed((r) => (r.has(n) ? r : new Set(r).add(n)));
    setSegment(n);
  }, []);
  const [cardMode, setCardMode] = useState(false);

  // תגית בקטע (מחלוקות/פירושים/קשרים) → בוחרת את הקטע ופותחת את החלונית בלשונית המתאימה
  useEffect(() => {
    const on = (e: Event) => {
      const { n, tab } = (e as CustomEvent<OpenDepthDetail>).detail;
      setSegment(n);
      setDepthTab(tab);
      if (!isDesktop) setSheetOpen(true);
    };
    window.addEventListener(OPEN_DEPTH_EVENT, on);
    return () => window.removeEventListener(OPEN_DEPTH_EVENT, on);
  }, [isDesktop]);

  // ---------------- חברותא ----------------
  const [joining, setJoining] = useState(false);
  useEffect(() => {
    const room = new URL(window.location.href).searchParams.get("room");
    if (room && /^[a-z0-9]{8}$/.test(room)) {
      ensureClientId();
      chavrutaStore.set((s) => ({ ...s, roomId: room }));
      setJoining(true);
    }
  }, []);
  const segmentLabel = useCallback((n: number) => text.segments.find((s) => s.n === n)?.label ?? String(n), [text.segments]);

  // ---------------- חיפוש בדף ----------------
  const [query, setQuery] = useState("");
  const [matchIndex, setMatchIndex] = useState(0);
  const [onlyMatches, setOnlyMatches] = useState(false);
  const [searchComments, setSearchComments] = useState(false);
  const matchList = useMemo(
    () =>
      query.trim().length < 2
        ? []
        : text.segments
            .filter(
              (s) =>
                textIncludes(s.html, query) ||
                (settings.english && s.en && textIncludes(s.en, query)) ||
                (searchComments && (text.commentary[s.n] ?? []).some((g) => g.comments.some((c) => textIncludes(`${c.dibur ?? ""} ${c.plain}`, query)))),
            )
            .map((s) => s.n),
    [query, text.segments, settings.english, searchComments, text.commentary],
  );
  const matchSet = useMemo(() => new Set(matchList), [matchList]);
  const rootRef = useRef<HTMLDivElement>(null);
  // הגעה מחיפוש: ‎?hl=מילה מדגישה את המילה, והקטע שבכתובת נשאר הקטע הנבחר
  const fromSearch = useRef(false);
  useEffect(() => {
    const w = new URLSearchParams(location.search).get("hl")?.trim().slice(0, 60) ?? "";
    if (w.length < 2) return;
    const words = w.split(/\s+/).filter((x) => x.length > 1).sort((a, b) => b.length - a.length);
    const hit = [w, ...words].find((x) => text.segments.some((s) => textIncludes(s.html, x)));
    if (hit) { fromSearch.current = true; setQuery(hit); }
    // פעם אחת, בכניסה לדף
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!matchList.length) return setMatchIndex(0);
    const keep = fromSearch.current ? matchList.indexOf(initialSegment) : -1;
    fromSearch.current = false;
    setMatchIndex(Math.max(0, keep));
    if (keep < 0) setSegment(matchList[0]);
  }, [matchList, initialSegment]);
  useEffect(() => {
    // אחרי כל רינדור רלוונטי — מסמנים מחדש (גם אחרי שהפירושים הגיעו)
    const id = requestAnimationFrame(() => highlightMatches(rootRef.current, query));
    return () => cancelAnimationFrame(id);
  }, [query, view, settings, loaded, isDesktop, mobileTab, notes]);
  // שם הלשונית כולל את הקטע הנוכחי, ומספר התוצאות כשמחפשים בדף
  useEffect(() => {
    const m = query.trim().length >= 2 ? `(${matchList.length}) ` : "";
    document.title = `${m}${heRef}${text.segments.length > 1 ? ` · ${segLabel}` : ""} · ספר הקודש`;
  }, [heRef, segLabel, text.segments.length, query, matchList.length]);

  const stepMatch = (dir: 1 | -1) => {
    if (!matchList.length) return;
    const i = (matchIndex + dir + matchList.length) % matchList.length;
    setMatchIndex(i);
    setSegment(matchList[i]);
  };

  // ---------------- הקראה ----------------
  const [speaking, setSpeaking] = useState<number | null>(null);
  const [ttsLoop, setTtsLoop] = useState(false);
  const [ttsStart, setTtsStart] = useState<number | null>(null);
  const [sleepAt, setSleepAt] = useState<number | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const bookEnForTts = parseUrlRef(base.urlRef)?.book?.en ?? "";
  const rateByBook = ttsRateByBookStore.use();
  const ttsRate = rateByBook[bookEnForTts] ?? settings.ttsRate;
  const [audioOnly, setAudioOnly] = useState(false);
  const speakFrom = useCallback(
    (from: number, loop = ttsLoop, slow = false) => {
      stopRef.current?.();
      // בלולאה — חוזרים על הקטע הנוכחי בלבד; "לאט" — הקטע הנוכחי פעם אחת במהירות מופחתת
      const segs = text.segments.filter((s) => (loop || slow ? s.n === from : s.n >= from));
      const tc = settings.ttsCommentator;
      const items = segs.flatMap((s) => {
        const g = tc ? text.commentary[s.n]?.find((x) => x.en === tc) : undefined;
        const own = stripHtml(s.html);
        const said = settings.ttsAshkenazi ? ashkenazi(own) : own;
        return [...(settings.ttsTwo && said.includes("?") ? qa(said).map((x) => ({ id: s.n, text: x.t, full: said, off: x.at, pitch: x.q ? 1.35 : 0.8 })) : [{ id: s.n, text: said }]), ...(g && !slow ? [{ id: s.n, text: `${g.he}: ${g.comments.map((c) => `${c.dibur ?? ""} ${c.plain}`).join(" ")}` }] : [])];
      });
      setTtsStart((t) => t ?? Date.now());
      stopRef.current = speakSequence(
        items,
        slow ? ttsRate * 0.65 : ttsRate,
        (id) => {
          setSpeaking(id);
          paintSpoken(null);
          if (id !== null) setSegment(id);
        },
        {
          voice: settings.ttsVoice || undefined,
          onWord: (id, t, at) => { if (!t.startsWith(`${text.commentary[id]?.find((x) => x.en === tc)?.he}: `)) paintSpoken(id, t, at); },
          pauseMs: (settings.ttsPause ?? 0) * 1000,
          loop,
          onDone: () => {
            stopRef.current = null;
            setTtsStart(null);
            // מעבר אוטומטי לפרק הבא והמשך הקראה
            if (settings.ttsAutoNext && text.next && !loop && !slow) {
              const href = navHref(text.next);
              router.push(`${href}${href.includes("?") ? "&" : "?"}speak=1`);
            }
          },
        },
      );
    },
    [text.segments, text.commentary, text.next, ttsRate, settings.ttsCommentator, settings.ttsVoice, settings.ttsPause, settings.ttsAutoNext, settings.ttsAshkenazi, settings.ttsTwo, ttsLoop, navHref, router],
  );
  const stopSpeak = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
    setTtsStart(null);
    setSleepAt(null);
  }, []);
  const toggleSpeak = () => {
    if (speaking !== null) stopSpeak();
    else speakFrom(segment);
  };
  useEffect(() => () => stopRef.current?.(), []);
  // מקשי המדיה במקלדת, באוזניות ובמסך הנעילה
  useEffect(() => {
    const ms = navigator.mediaSession;
    if (!ms) return;
    const set = (a: MediaSessionAction, f: (() => void) | null) => { try { ms.setActionHandler(a, f); } catch { /* פעולה לא נתמכת */ } };
    const on = speaking !== null;
    ms.metadata = on ? new MediaMetadata({ title: `${heRef}, קטע ${segmentLabel(speaking)}`, artist: "ספר הקודש" }) : null;
    ms.playbackState = on ? "playing" : "none";
    set("pause", on ? stopSpeak : null);
    set("stop", on ? stopSpeak : null);
    set("play", on ? null : () => speakFrom(segment));
    set("nexttrack", on && speaking < text.segments.length ? () => speakFrom(speaking + 1) : null);
    set("previoustrack", on && speaking > 1 ? () => speakFrom(speaking - 1) : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speaking, segment]);
  // שינוי מהירות באמצע הקראה — ממשיכים מהקטע הנוכחי במהירות החדשה
  const rateRef = useRef(ttsRate);
  useEffect(() => {
    if (rateRef.current === ttsRate) return;
    rateRef.current = ttsRate;
    if (speaking !== null) speakFrom(speaking);
    // רק כשהמהירות משתנה
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ttsRate]);
  // הגעה עם ?speak=1 (מעבר אוטומטי מהפרק הקודם) — ממשיכים להקריא
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("speak") !== "1") return;
    url.searchParams.delete("speak");
    window.history.replaceState(null, "", url);
    speakFrom(1);
    // רק בכניסה לדף
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // טיימר שינה
  useEffect(() => {
    if (!sleepAt || speaking === null) return;
    const t = setTimeout(() => {
      stopSpeak();
      toast("ההקראה נעצרה (טיימר שינה)", "🌙");
    }, Math.max(0, sleepAt - Date.now()));
    return () => clearTimeout(t);
  }, [sleepAt, speaking, stopSpeak]);

  // ---------------- חגיגה קטנה כשמגיעים לקטע האחרון 🎉 ----------------
  const [celebrate, setCelebrate] = useState(false);
  const [celebrated, setCelebrated] = useState(false);
  useEffect(() => {
    if (!celebrated && text.segments.length > 1 && segment === text.segments.length) {
      setCelebrated(true);
      markCompleted({ urlRef: text.urlRef, heRef, corpus: text.corpus, total: text.segments.length });
      setCelebrate(true);
      burstConfetti(window.innerWidth / 2, window.innerHeight / 3, 60);
      buzz("done");
      if (settingsStore.get().softSounds) chapterChime();
      const t = setTimeout(() => setCelebrate(false), 4200);
      return () => clearTimeout(t);
    }
  }, [segment, celebrated, text.segments.length, text.urlRef, heRef, text.corpus]);
  const stats = statsStore.use();
  const plans = plansStore.use();
  const completedAt = stats.refs[text.urlRef]?.completedAt;
  const seenList = stats.refs[text.urlRef]?.seen;
  const seenSet = useMemo(() => new Set(seenList ?? []), [seenList]);
  // "המשך מאיפה שעצרת": נכנסתם לפרק מההתחלה, ובפעם הקודמת הגעתם רחוק יותר
  const [resumeShown, setResumeShown] = useState<number | null>(null);
  useEffect(() => {
    if (initialSegment !== 1 || new URL(window.location.href).searchParams.has("speak")) return;
    const r = statsStore.get().refs[base.urlRef];
    if (!r || r.completedAt) return;
    // הקטע שבחרתם לאחרונה בפרק הזה; אם אין — הכי רחוק שהגעתם
    const last = lastSegmentStore.get()[base.urlRef];
    const far = last && last > 1 ? last : Math.max(...r.seen, 0);
    if (far > 2) setResumeShown(far);
  }, [base.urlRef, initialSegment]);
  useEffect(() => {
    if (segment > 1) lastSegmentStore.set((m) => (m[text.urlRef] === segment ? m : { ...Object.fromEntries(Object.entries(m).slice(-300)), [text.urlRef]: segment }));
  }, [segment, text.urlRef]);
  // גודל הטקסט נשמר לכל תצוגה בנפרד
  const viewRef = useRef(view);
  useEffect(() => {
    viewRef.current = view;
    const saved = scaleByViewStore.get()[view];
    if (saved && saved !== settingsStore.get().scale) settingsStore.set((x) => ({ ...x, scale: saved }));
  }, [view]);
  useEffect(() => {
    scaleByViewStore.set((m) => (m[viewRef.current] === settings.scale ? m : { ...m, [viewRef.current]: settings.scale }));
  }, [settings.scale]);
  const inPlans = plans.filter((p) => p.units.includes(text.urlRef));
  const progress = Math.round((segment / Math.max(1, text.segments.length)) * 100);

  // ---------------- פעולות על הקטע ----------------
  const currentSeg = text.segments.find((s) => s.n === segment);
  const segmentUrl = () => `${window.location.origin}${studyHref(segment > 1 ? `${text.urlRef}.${segment}` : text.urlRef)}`;
  const copySegment = () => currentSeg && copyText(`${stripHtml(currentSeg.html)}\n(${heRef}, ${currentSeg.label})`, `הקטע הועתק (${heRef}, ${currentSeg.label})`);
  const copySegmentLink = () => copyText(segmentUrl(), "הקישור לקטע הועתק");
  const bookmarkSegment = () => {
    if (!currentSeg) return;
    const added = toggleBookmark({ urlRef: text.urlRef, segment, heRef, label: currentSeg.label, excerpt: stripHtml(currentSeg.html).slice(0, 90) });
    toast(added ? `נוספה סימנייה: ${heRef}, ${currentSeg.label}` : "הסימנייה הוסרה", added ? "🔖" : "🗑️", () => toggleBookmark({ urlRef: text.urlRef, segment, heRef, label: currentSeg.label, excerpt: stripHtml(currentSeg.html).slice(0, 90) }));
  };
  const starred = starredStore.use();
  const isStarred = !!starred[starKey(text.urlRef, segment)];
  const starSegment = () => {
    if (!currentSeg) return;
    const added = toggleStar({ urlRef: text.urlRef, segment, heRef, label: currentSeg.label, excerpt: stripHtml(currentSeg.html).slice(0, 90) });
    toast(added ? `סומן כחשוב: ${heRef}, ${currentSeg.label} — יופיע לחזרה ב״הלימוד שלי״` : "הכוכב הוסר", added ? "⭐" : "☆");
  };
  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.().catch(() => toast("מסך מלא לא זמין בדפדפן זה", "⚠️"));
  };
  const goToSegment = () => {
    const raw = window.prompt(`לאיזה קטע לעבור? (1–${text.segments.length}, אפשר גם באותיות)`);
    if (!raw) return;
    const n = fromHebrewNumeral(raw.trim());
    const bySeg = text.segments.find((s) => s.label === raw.trim())?.n;
    const target = bySeg ?? n;
    if (target && target >= 1 && target <= text.segments.length) setSegment(target);
    else toast("אין קטע כזה בפרק", "⚠️");
  };
  const toggleSpeakRef = useRef<() => void>(() => {});
  useEffect(() => {
    toggleSpeakRef.current = toggleSpeak;
  });

  // החלקה בטלפון: ימינה = הקטע הבא, שמאלה = הקודם (תנועה אופקית ברורה בלבד)
  useEffect(() => {
    if (isDesktop) return;
    const el = rootRef.current;
    if (!el) return;
    let x0 = 0;
    let y0 = 0;
    let t0 = 0;
    const start = (e: TouchEvent) => {
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
      t0 = Date.now();
    };
    const end = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - x0;
      const dy = e.changedTouches[0].clientY - y0;
      if ((e.target as Element).closest?.(".scrollbar-thin, input, [data-no-swipe], .sheet-in")) return;
      if (Date.now() - t0 > 600 || Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.5) return;
      if (window.getSelection()?.toString()) return;
      // החלקה ארוכה במיוחד = פרק/עמוד הבא או הקודם
      if (isLongSwipe(dx, window.innerWidth)) {
        const target = dx > 0 ? text.next : text.prev;
        if (target) {
          haptic();
          router.push(navHref(target));
          return;
        }
      }
      // שמאלה: המפרשים של הקטע נפתחים (אפשר להחליף בהגדרות)
      if (dx < 0 && (settingsStore.get().swipe ?? "comments") === "comments") {
        const n = Number((e.target as Element).closest?.<HTMLElement>("[data-seg]")?.dataset.seg);
        if (n) setSegment(n);
        haptic(12);
        setDepthTab("all");
        setSheetOpen(true);
        return;
      }
      setSegment((s) => (dx > 0 ? Math.min(text.segments.length, s + 1) : Math.max(1, s - 1)));
    };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchend", end, { passive: true });
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchend", end);
    };
  }, [isDesktop, text.segments.length, mobileTab, router, navHref, text.next, text.prev]);

  // ---------------- מקלדת ----------------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = resolveKey(e.key, settings.keys);
      if (e.key === "ArrowDown" || key === "j") (e.preventDefault(), setSegment((s) => Math.min(text.segments.length, s + 1)));
      else if (e.key === "ArrowUp" || key === "k") (e.preventDefault(), setSegment((s) => Math.max(1, s - 1)));
      else if (e.key === "Home") setSegment(1);
      else if (e.key === "End") setSegment(text.segments.length);
      else if (e.key === "1") setView("clean");
      else if (e.key === "2") setView("continuous");
      else if (e.key === "3") setView("daf");
      else if (e.key === "+" || e.key === "=") settingsStore.set((s) => ({ ...s, scale: Math.min(1.8, +(s.scale + 0.05).toFixed(2)) }));
      else if (e.key === "-") settingsStore.set((s) => ({ ...s, scale: Math.max(0.8, +(s.scale - 0.05).toFixed(2)) }));
      else if (key === "n" && text.next) router.push(navHref(text.next));
      else if (key === "p" && text.prev) router.push(navHref(text.prev));
      else if (key === "i") window.dispatchEvent(new Event("sefer:share-segment"));
      else if (key === "s") starSegment();
      else if (key === "r") toggleSpeakRef.current();
      else if (key === "z") setFocusMode((f) => !f);
      else if (e.key === "Escape" && focusMode) setFocusMode(false);
      else if (key === "f") toggleFullscreen();
      else if (key === "c") copySegment();
      else if (key === "l") copySegmentLink();
      else if (key === "b") bookmarkSegment();
      else if (key === "t") toast(`ערכת נושא: ${themeLabel(cycleTheme())}`, "🎨");
      else if (key === "e" && text.hasEnglish) settingsStore.set((s) => ({ ...s, english: !s.english }));
      else if (key === "[") setNavOpen((o) => !o);
      else if (key === "g") goToSegment();
      else if (key === "d") { const a = document.querySelector<HTMLElement>('aside[aria-label="מפרשים ומחלוקות"]'); if (a) { a.tabIndex = -1; a.focus(); } }
      else if (key === "v") setCardMode((c) => !c);
      else if (e.key === "Escape" && multi) setMulti(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const hot = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const s of text.segments) counts[s.n] = (text.commentary[s.n] ?? []).reduce((t, g) => t + g.comments.length, 0) + (text.pending[s.n] ?? []).reduce((t, g) => t + g.refs.length, 0);
    return new Set(hotSegments(counts));
  }, [text.segments, text.commentary, text.pending]);
  const [depthPick, setDepthWState] = useState(settings.depthWidth ?? 440);
  useEffect(() => setDepthWState(screen === "huge" && (settings.depthWidth ?? 440) === 440 ? 600 : (settings.depthWidth ?? 440)), [settings.depthWidth, screen]);
  const depthW = screen === "tablet" ? Math.min(depthPick, 380) : depthPick;
  const navW = screen === "huge" ? "360px" : "280px";
  const three = split && screen === "huge" && !focusMode;
  const setDepthW = (w: number, save = false) => {
    setDepthWState(w);
    if (save) settingsStore.set((x) => ({ ...x, depthWidth: w }));
  };
  const segDisputes = disputeCounts[segment] ?? 0;
  const segComments =
    (text.commentary[segment] ?? []).reduce((s, g) => s + g.comments.length, 0) + (text.pending[segment] ?? []).reduce((s, g) => s + g.refs.length, 0);

  const runVoice = (c: VoiceCommand) => {
    if (c.do === "next") setSegment(Math.min(text.segments.length, segment + 1));
    else if (c.do === "prev") setSegment(Math.max(1, segment - 1));
    else if (c.do === "segment") setSegment(Math.min(text.segments.length, Math.max(1, c.n)));
    else if (c.do === "nextChapter") text.next && router.push(navHref(text.next));
    else if (c.do === "prevChapter") text.prev && router.push(navHref(text.prev));
    else if (c.do === "read") speaking === null && toggleSpeak();
    else if (c.do === "stop") stopSpeak();
    else if (c.do === "bookmark") bookmarkSegment();
    else if (c.do === "comments") window.dispatchEvent(new CustomEvent<OpenDepthDetail>(OPEN_DEPTH_EVENT, { detail: { n: segment, tab: "all" } }));
    else if (c.do === "bigger" || c.do === "smaller") settingsStore.set((s) => ({ ...s, scale: Math.min(1.8, Math.max(0.8, +(s.scale + (c.do === "bigger" ? 0.1 : -0.1)).toFixed(2))) }));
    else if (c.do === "goto") router.push(studyHref(c.urlRef));
    else if (c.do === "ask") router.push(`/ask?q=${encodeURIComponent(c.q)}`);
  };

  const header = (
    <>
    {book && !settings.simple && <OpenTabs book={book.en} refUrl={text.urlRef} he={heRef} />}
    <div ref={headRef} className={`study-head no-print border-b border-line bg-bg ${isDesktop ? "sticky top-0 z-10" : "relative z-10"}`} data-study-head>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <div className="flex min-w-0 flex-wrap items-center gap-1">
          {text.prev ? (
            <Link href={navHref(text.prev)} className="press flex h-9 w-9 items-center justify-center rounded-lg text-lg text-muted hover:bg-surface-2 hover:text-ink" title={`הקודם: ${heRefFromUrl(text.prev)} (p)`}>
              →
            </Link>
          ) : (
            <span className="flex h-9 w-9 items-center justify-center text-lg text-muted opacity-30">→</span>
          )}
          <h1 className="whitespace-nowrap font-serif text-2xl font-bold sm:text-3xl">{heRef}</h1>
          {text.next ? (
            <Link href={navHref(text.next)} className="press flex h-9 w-9 items-center justify-center rounded-lg text-lg text-muted hover:bg-surface-2 hover:text-ink" title={`הבא: ${heRefFromUrl(text.next)} (n)`}>
              ←
            </Link>
          ) : (
            <span className="flex h-9 w-9 items-center justify-center text-lg text-muted opacity-30">←</span>
          )}
          <span className="hidden whitespace-nowrap px-2 text-xs text-muted md:inline" title={`זמן קריאה משוער: כ-${minutes} דקות`}>
            {perek && <span data-perek>פרק {toHebrewNumeral(perek.n)}, {perek.he} · </span>}
            {parasha && <span data-parasha>פרשת {parasha.he} · </span>}
            {text.segments.length > 1 && <>קטע {segLabel} מתוך {text.segments.length} · </>}<Icon name="clock" /> {minutes} ד׳
            {text.segments.length > 1 && segment > 1 && minutes > 1 && <span data-remaining> · נשארו כ-{Math.max(1, Math.round(minutes * (1 - (segment - 1) / text.segments.length)))} ד׳</span>}
            {timesLearned > 1 && <span data-times-learned> · למדתם {timesLearned} פעמים</span>}
          </span>
          <button
            type="button"
            onClick={starSegment}
            aria-pressed={isStarred}
            aria-label={isStarred ? "הסרת הכוכב מהקטע" : "סימון הקטע כחשוב (לחזרה)"}
            title="קטע חשוב — לחזרה מרווחת (s)"
            className={`press flex h-9 w-9 items-center justify-center rounded-lg text-base ${isStarred ? "text-gold" : "text-muted hover:bg-surface-2 hover:text-ink"}`}
            data-star
          >
            <Icon name="star" filled={isStarred} />
          </button>
          <button
            type="button"
            onClick={bookmarkSegment}
            aria-pressed={isBookmarked}
            aria-label={isBookmarked ? "הסרת הסימנייה מהקטע" : "סימנייה לקטע"}
            title="סימנייה לקטע (b)"
            className={`press flex h-9 w-9 items-center justify-center rounded-lg text-base ${isBookmarked ? "text-accent" : "text-muted hover:bg-surface-2 hover:text-ink"}`}
          >
            <Icon name="bookmark" filled={isBookmarked} />
          </button>
          {text.corpus === "TANAKH" && <SifreiChapterLink urlRef={text.urlRef} />}
          <GoalRing />
          <ReadingModes segments={text.segments} segment={segment} onSegment={setSegment} seen={seenSet} nextHref={text.next ? navHref(text.next) : undefined} heRef={heRef} />
          {!settings.simple && (
            <button type="button" onClick={() => studyToolsStore.set((s) => ({ open: !s.open }))} aria-expanded={toolsOpen} aria-controls="study-tools" className={`press min-h-9 rounded-lg px-3 text-sm font-semibold ${toolsOpen ? "bg-accent-soft text-accent" : "text-muted hover:bg-surface-2 hover:text-ink"}`} data-tools-toggle>
              כלים
            </button>
          )}
          <StudyMore text={text} segments={text.segments} urlRef={text.urlRef} heRef={heRef} segment={segment} segLabel={segLabel} onSegment={setSegment} onSplit={() => setSplit((x) => !x)} onBook={() => setBookMode(true)} onVoice={() => setVoice(true)} onInk={() => setInk((x) => !x)} />
          <div id="study-tools" className={toolsOpen && !settings.simple ? "order-last flex basis-full flex-wrap items-center gap-1" : "hidden"} data-study-tools>
          {!settings.simple && (
            <>
              <button type="button" onClick={() => setCardMode(true)} className="press hidden h-9 w-9 items-center justify-center rounded-lg text-base text-muted hover:bg-surface-2 hover:text-ink sm:flex" title="כרטיסיות — קטע אחד בכל פעם (v)" aria-label="מצב כרטיסיות" data-card-btn>
                <Icon name="cards" />
              </button>
              <button
                type="button"
                onClick={() => setMulti((m) => (m ? null : new Set([segment])))}
                aria-pressed={!!multi}
                className={`press hidden h-9 w-9 items-center justify-center rounded-lg text-base sm:flex ${multi ? "bg-accent-soft text-accent" : "text-muted hover:bg-surface-2 hover:text-ink"}`}
                title="בחירה מרובה של קטעים (גם Shift+לחיצה)"
                aria-label="בחירה מרובה של קטעים"
                data-multi-btn
              >
                <Icon name="checkCircle" />
              </button>
            </>
          )}
          {!settings.simple && <ChavrutaLauncher urlRef={text.urlRef} segment={segment} />}
          {!settings.simple && <OfflineSaveButton urlRef={text.urlRef} />}
          {!settings.simple && <Link
            href={`/compare/${text.urlRef}`}
            aria-label="השוואת נוסחים ומהדורות"
            title="השוואת נוסחים ומהדורות"
            className="press no-print inline-flex items-center gap-1 min-h-9 rounded-lg px-2 text-sm text-muted hover:bg-surface-2 hover:text-ink"
          >
            <span aria-hidden><Icon name="shuffle" /></span>
            <span>נוסחים</span>
          </Link>}
          </div>
          {moreComing && (
            <span className="ms-1 inline-flex items-center gap-1 rounded-lg bg-surface-2 px-2 py-0.5 text-[11px] text-muted" role="status">
              <span className="h-2 w-2 animate-ping rounded-full bg-accent" /> {commentaryLoading ? "טוען פירושים" : "עוד פירושים בדרך"}
            </span>
          )}
        </div>
        <ReaderToolbar
          view={view}
          onView={setView}
          settings={settings}
          hasEnglish={text.hasEnglish}
          query={query}
          onQuery={setQuery}
          matchCount={matchList.length}
          matchIndex={matchIndex}
          onMatchStep={stepMatch}
          speaking={speaking !== null}
          onToggleSpeak={toggleSpeak}
          tools={toolsOpen}
          focus={focusMode}
          onToggleFocus={() => setFocusMode((f) => !f)}
        />
      </div>
      <div
        className="h-1 w-full cursor-pointer bg-surface-2"
        title={`קטע ${segment} מתוך ${text.segments.length} — לחיצה קופצת למקום`}
        role="progressbar"
        aria-label="ההתקדמות בפרק"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        data-progress-jump
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          // RTL: ההתחלה בצד ימין
          const frac = (r.right - e.clientX) / r.width;
          setSegment(Math.min(text.segments.length, Math.max(1, Math.ceil(frac * text.segments.length))));
        }}
      >
        <div className="progress-fill h-full rounded-e-full transition-all duration-500 ease-out" style={{ width: `${progress}%` }} />
      </div>
      {!settings.simple && <ChapterMap text={text} segment={segment} disputeCounts={disputeCounts} onSelect={select} />}
    </div>
    </>
  );

  const sourceProps: SourceProps = {
    text,
    selected: segment,
    onSelect: select,
    disputeCounts,
    positionCounts,
    settings,
    notes,
    matches: matchSet,
    speaking,
    commentaryLoading,
    onSpeak: speakFrom,
    seen: settings.readDots === false ? undefined : seenSet,
    revealed,
    multi,
    hot,
  };
  const body = view === "clean" ? <CleanView {...sourceProps} settings={isDesktop ? settings : { ...settings, living: false }} /> : view === "continuous" ? <ContinuousView {...sourceProps} /> : <DafView {...sourceProps} />;

  const livingOn = !!settings.living && isDesktop && view === "clean" && !focusMode;
  const readerStyle = { ["--reader-scale" as string]: settings.scale, ["--reader-leading" as string]: settings.leading, ["--comment-scale" as string]: isDesktop ? settings.commentScale : +(settings.commentScale * (settings.mobileCommentScale ?? 1)).toFixed(3) };
  const readerClass = [
    modeClass(settings),
    settings.font === "sans" && "reader-sans",
    settings.font === "noto" && "reader-noto",
    settings.font === "david" && "reader-david",
    settings.publicReading && "reader-public",
    settings.compact && "reader-compact",
    onlyMatches && matchList.length > 0 && "only-matches",
    settings.rashi && "rashi-comments",
    settings.rashiSource && "reader-rashi-source",
    settings.width !== "normal" && `reader-${settings.width}`,
    !settings.justify && "reader-ragged",
    !settings.numbers && "reader-no-numbers",
    !settings.badges && "reader-no-badges",
    settings.contrast && "reader-contrast",
    settings.memorize && "reader-memorize",
    settings.dyslexia && "reader-dyslexia",
    settings.frame && "reader-frame",
    settings.dropCap && "reader-dropcap",
  ]
    .filter(Boolean)
    .join(" ");

  const segAt = (n: number) => text.segments.find((s) => s.n === n);
  const evt = (name: string, n: number) => { setSegment(n); setTimeout(() => window.dispatchEvent(new CustomEvent(name, { detail: n })), 60); };
  const radial = [
    { t: "פירוש", icon: "chat", go: (n: number) => evt("sefer:interline", n) },
    { t: "מחלוקות", icon: "scales", go: (n: number) => window.dispatchEvent(new CustomEvent<OpenDepthDetail>(OPEN_DEPTH_EVENT, { detail: { n, tab: "map" } })) },
    { t: "העתקה", icon: "clipboard", go: (n: number) => void copyText(`${stripHtml(segAt(n)?.html ?? "")}\n(${heRef}, ${segAt(n)?.label})`, "הקטע הועתק") },
    { t: "הקראה", icon: "sound", go: (n: number) => speakFrom(n) },
    { t: "סימנייה", icon: "bookmark", go: (n: number) => { const on = toggleBookmark({ urlRef: text.urlRef, segment: n, heRef, label: segAt(n)?.label ?? String(n), excerpt: stripHtml(segAt(n)?.html ?? "").slice(0, 140) }); toast(on ? "נוספה סימנייה" : "הסימנייה הוסרה"); } },
    { t: "תמונה", icon: "share", go: (n: number) => evt("sefer:share-segment", n) },
  ];

  const verseItems = [
    { t: "כל המפרשים", icon: "books", go: (n: number) => window.dispatchEvent(new CustomEvent<OpenDepthDetail>(OPEN_DEPTH_EVENT, { detail: { n, tab: "all" } })) },
    { t: "העתקת קישור", icon: "link", go: (n: number) => void copyText(`${location.origin}${studyHref(`${text.urlRef}.${n}`)}`, "הקישור הועתק") },
    { t: "לשולחן הסוגיה", icon: "columns", go: (n: number) => router.push(`/desk?add=${encodeURIComponent(`${text.urlRef}.${n}`)}`) },
    { t: "למסך גדול", icon: "eye", go: (n: number) => router.push(`/screen/${encodeURIComponent(`${text.urlRef}.${n}`)}`) },
  ];

  const footerNav = (
    <>
    <ChapterEnd
      title={heRef}
      stats={[countOf(text.segments.length, "קטעים"), `${countWords(text.segments.map((x) => x.html)).toLocaleString("he-IL")} מילים`, timesLearned > 1 ? `פעם ${timesLearned} שאתם לומדים את הפרק` : ""].filter(Boolean).join(" · ")}
      done={!!completedAt}
      onDone={(el) => {
        markCompleted({ urlRef: text.urlRef, heRef, corpus: text.corpus, total: text.segments.length });
        const r = el.getBoundingClientRect();
        burstConfetti(r.left + r.width / 2, r.top, 40);
      }}
      onUndo={() => unmarkCompleted(text.urlRef)}
      book={book}
      next={text.next ? { href: navHref(text.next), he: heRefFromUrl(text.next), chapter: Number(text.next.split(".")[1]) || null, verse: nextVerse } : undefined}
      prev={text.prev ? { href: navHref(text.prev), he: heRefFromUrl(text.prev) } : undefined}
      extra={<>{!settings.simple && <ChapterTakeaway urlRef={text.urlRef} he={heRef} />}{inPlans.length > 0 && <p className="mt-4 flex flex-wrap justify-center gap-3">{inPlans.map((p) => {
        const pr = planProgress(p, stats);
        return <Link key={p.id} href="/plans" className="inline-flex min-h-11 items-center rounded-lg bg-surface-2 px-4 hover:text-accent">{p.title}: {pr.doneCount}/{pr.total}</Link>;
      })}</p>}</>}
    />
    {book && !settings.simple && <UnitSlider units={bookUnits(book)} current={text.urlRef} navHref={navHref} />}
    <ChapterNotebook urlRef={text.urlRef} heRef={heRef} />
    </>
  );

  const warningBox = warning && (
    <div role="alert" className="no-print animate-pop mb-4 flex items-center justify-between gap-3 rounded-2xl border border-sun bg-surface px-4 py-3 text-sm">
      <span><Icon name="hourglass" /> {warning}</span>
      <span className="flex shrink-0 gap-2">
        {(loadError || text.failedRefs?.length) && (
          <button onClick={retryCommentary} disabled={retrying} className="press rounded-lg border border-accent px-3 py-1 text-xs font-semibold disabled:opacity-60" data-retry-commentary>
            {retrying ? "טוען…" : "טעינת החסרים"}
          </button>
        )}
        <button onClick={() => window.location.reload()} className="press rounded-lg bg-accent px-3 py-1 text-xs font-semibold text-bg">
          רענון
        </button>
      </span>
    </div>
  );

  const celebrateToast = celebrate && (
    <div role="status" className="animate-pop fixed bottom-24 left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 rounded-3xl border border-gold bg-surface px-6 py-4 text-center shadow-2xl lg:bottom-8">
      <p className="text-3xl"><Icon name="award" /></p>
      <p className="mt-1 font-serif text-lg font-bold">כל הכבוד! הגעת לסוף {heRef}</p>
      <p className="text-xs text-muted" data-finish-stats>
        {countOf(text.segments.length, "קטעים")} · {countWords(text.segments.map((x) => x.html)).toLocaleString("he-IL")} מילים
        {timesLearned > 1 ? ` · פעם ${timesLearned} שאתם לומדים את הפרק` : ""}
      </p>
      {text.next && (
        <Link href={navHref(text.next)} className="mt-2 inline-block text-sm font-semibold text-accent hover:underline">
          ממשיכים ל{heRefFromUrl(text.next)} ←
        </Link>
      )}
      {book && <AddRestToPlan book={book} urlRef={text.urlRef} />}
    </div>
  );

  const reader = (
    <div ref={rootRef} style={{ ...readerStyle, ...modeStyle(settings) }} className={readerClass}>
      {!settings.simple && view !== "daf" && (
        <ChapterOpen book={book} chapter={chapterNum} title={heRef} sub={[parasha && `פרשת ${parasha.he}`, `כ-${minutes} דקות קריאה`].filter(Boolean).join(" · ")} n={text.segments.length} />
      )}
      {brief && !settings.simple && !settings.hideBrief && view !== "daf" && <ChapterBrief b={brief} />}
      {warningBox}
      {resumeShown && segment === 1 && (
        <div role="status" className="no-print animate-pop mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-gold/50 bg-accent-soft px-4 py-3 text-sm" data-resume>
          <span>
            בפעם הקודמת הגעתם לקטע {segmentLabel(resumeShown)}
            <span className="block truncate font-serif text-muted">{stripHtml(text.segments.find((x) => x.n === resumeShown)?.html ?? "").slice(0, 80)}…</span>
          </span>
          <button type="button" onClick={() => (setSegment(resumeShown), setResumeShown(null))} className="press rounded-lg bg-accent px-4 py-1 font-semibold text-bg">
            המשך משם ←
          </button>
          <button type="button" onClick={() => setResumeShown(null)} className="text-xs text-muted underline">
            להתחיל מההתחלה
          </button>
        </div>
      )}
      {query.trim().length >= 2 && !commentaryLoading && (
        <label className="no-print mb-2 flex items-center gap-2 text-sm" data-search-comments>
          <input type="checkbox" checked={searchComments} onChange={(e) => setSearchComments(e.target.checked)} className="h-4 w-4 accent-[var(--color-accent)]" />
          לחפש גם בפירושים שנטענו
        </label>
      )}
      {settings.memorize && (
        <p className="no-print mb-3 rounded-2xl bg-accent-soft px-4 py-2 text-sm" data-memorize-hint>
          מצב שינון: הקטעים מוסתרים — נסו לומר בעל פה, ולחצו על קטע כדי לחשוף.{" "}
          <button type="button" onClick={() => setRevealed(new Set(text.segments.map((x) => x.n)))} className="font-semibold underline">
            חשיפת הכול
          </button>{" "}
          ·{" "}
          <button type="button" onClick={() => setRevealed(new Set())} className="font-semibold underline">
            הסתרה מחדש
          </button>
        </p>
      )}
      {query.trim().length >= 2 && matchList.length > 0 && view !== "daf" && (
        <label className="no-print mb-3 flex items-center gap-2 text-sm" data-only-matches>
          <input type="checkbox" checked={onlyMatches} onChange={(e) => setOnlyMatches(e.target.checked)} className="h-4 w-4 accent-[var(--color-accent)]" />
          רק קטעים עם תוצאה ({matchList.length})
        </label>
      )}
      <PairBar urlRef={text.urlRef} segment={segment} />
      <div className="ink-host" data-ink-host>{ink && <Ink root={inkRoot} id={text.urlRef} keep onClose={() => setInk(false)} />}
      <SideBySide text={text}>{settings.openBook && isDesktop && view !== "daf" ? <OpenBook next={text.next} settings={settings}>{body}</OpenBook> : body}</SideBySide></div>
      {footerNav}
    </div>
  );

  const depth = (
    <div className={readerClass} style={readerStyle}>
      <DepthPanel text={text} segment={segment} disputes={disputes} onSelectSegment={select} commentaryLoading={commentaryLoading} initialTab={depthTab} />
    </div>
  );

  return (
    <>
      {celebrateToast}
      <SageCard />
      <DiburLink />
      <NotebookDrop urlRef={text.urlRef} />
      <Radial items={radial} />
      <VerseMenu items={[...radial, ...verseItems]} verse={(n) => { const x = segAt(n); return x ? { text: stripHtml(x.html), ref: `${heRef}, ${x.label}`, href: studyHref(`${text.urlRef}.${n}`) } : null; }} />
      <SyncWindow urlRef={text.urlRef} segment={segment} onSegment={setSegment} />
      {!isDesktop && split && <div className="sp-m"><SplitPane onClose={() => setSplit(false)} /></div>}
      <Marker />
      <WordPaint names={!!settings.names && text.corpus === "TANAKH"} rare={!!settings.rare && text.corpus === "TANAKH"} deps={`${text.urlRef}|${view}|${settings.nikud}|${settings.godName}|${text.segments.length}`} />
      <FloatingCommentWindow />
      {voice && <VoiceControl onCommand={runVoice} onClose={() => setVoice(false)} />}
      {bookMode && (
        <>
          <div data-unit-article aria-hidden inert className="invisible fixed inset-x-0 top-0 -z-10 h-0 overflow-hidden">
            {text.segments.map((s) => (
              <p key={s.n} data-b={s.n - 1} dangerouslySetInnerHTML={{ __html: `<b>${s.label}</b> ${applyNikud(s.html, settings.nikud)}` }} />
            ))}
          </div>
          <BookMode track={false} code={text.urlRef} unit={text.urlRef} bookHe={text.heTitle} title={heRef} cover={null} toc={text.segments.map((s) => ({ i: s.n - 1, t: `${s.label}. ${stripHtml(s.html).slice(0, 40)}` }))} startAt={segment - 1} onClose={() => setBookMode(false)} />
        </>
      )}
      {cardMode && <CardMode text={text} segment={segment} settings={settings} onSelect={select} onClose={() => setCardMode(false)} />}
      {multi && <MultiSelectBar text={text} heRef={heRef} picked={multi} onClear={() => setMulti(null)} />}
      {speaking !== null && settings.captions && <Captions html={text.segments.find((x) => x.n === speaking)?.html ?? ""} />}
      {speaking !== null && audioOnly && <AudioOnly label={`${heRef} · קטע ${segmentLabel(speaking)}`} onStop={() => (stopSpeak(), setAudioOnly(false))} onExit={() => setAudioOnly(false)} />}
      {speaking !== null && (
        <TtsBar
          rate={ttsRate}
          onRate={(r) => ttsRateByBookStore.set((m) => ({ ...m, [bookEnForTts]: r }))}
          onSlow={() => speakFrom(speaking, false, true)}
          captions={!!settings.captions}
          onCaptions={() => settingsStore.set((x) => ({ ...x, captions: !x.captions }))}
          onAudioOnly={() => setAudioOnly(true)}
          label={`קטע ${segmentLabel(speaking)}`}
          startedAt={ttsStart}
          loop={ttsLoop}
          sleepAt={sleepAt}
          onPrev={() => speakFrom(Math.max(1, speaking - 1))}
          onNext={() => speaking < text.segments.length && speakFrom(speaking + 1)}
          onStop={stopSpeak}
          onLoop={() => {
            const l = !ttsLoop;
            setTtsLoop(l);
            speakFrom(speaking, l);
          }}
          onSleep={(m) => setSleepAt(m ? Date.now() + m * 60_000 : null)}
        />
      )}
      {inRoom && <ChavrutaPanel
        urlRef={text.urlRef}
        segment={segment}
        segmentLabel={segmentLabel}
        joining={joining}
        onRemoteSegment={select}
        className={isDesktop ? "bottom-20 end-[456px]" : "bottom-20 start-3"}
      />}
      <GlossTap />
      <WordPopover key={`${isDesktop}-${mobileTab}`} rootRef={rootRef} dictionaryMode={settings.dictionary} text={text} />
      {settings.magnify && isDesktop && <WordMagnifier rootRef={rootRef} />}
      {isDesktop ? (
        <div
          className={`st-desk grid ${focusMode ? "h-screen" : "h-[calc(100vh-3.5rem)]"} print:block print:h-auto`}
          style={{
            gridTemplateColumns: focusMode
              ? "0 minmax(0,1fr) 0"
              : livingOn && !split
                ? `${navOpen ? navW : "44px"} minmax(0,1fr) 0`
              : (settings.lefty ? "start" : settings.depthSide) === "start"
                ? `${depthW}px minmax(0,1fr) ${three ? "minmax(0,.8fr) 44px" : navOpen ? navW : "44px"}`
                : `${three ? "44px" : navOpen ? navW : "44px"} minmax(0,1fr) ${three ? "minmax(0,.8fr) " : ""}${depthW}px`,
          }}
          data-depth-side={(settings.lefty ? "start" : settings.depthSide ?? "end")}
        >
          <aside aria-label="ניווט בספרייה" inert={focusMode} className="no-print relative overflow-hidden border-e border-line bg-bg" style={{ order: (settings.lefty ? "start" : settings.depthSide) === "start" ? 3 : 1 }}>
            <button
              onClick={() => setNavOpen((o) => !o)}
              aria-label={navOpen ? "קיפול הניווט" : "פתיחת הניווט"}
              className="absolute end-2 top-2 z-10 rounded-md border border-line bg-surface px-1.5 py-0.5 text-xs text-muted hover:text-ink"
            >
              {navOpen ? "⟩" : "⟨"}
            </button>
            {navOpen && !three ? (
              <div className="h-full pt-8">
                <NavPanel currentBook={book} />
              </div>
            ) : (
              <button onClick={() => setNavOpen(true)} className="mt-12 w-full text-xs text-muted [writing-mode:vertical-rl] hover:text-ink">
                ניווט וחיפוש
              </button>
            )}
          </aside>
          <main data-study-scroll className={`scrollbar-thin overflow-y-auto print:overflow-visible ${settings.beitMidrash ? "beit-midrash" : ""}`} style={{ order: 2 }}>
            {header}
            {book && !settings.simple && <ChapterWheel book={book} current={text.urlRef} href={navHref} />}
            <div className={`mx-auto px-4 py-6 sm:px-6 ${view === "daf" ? "max-w-6xl" : ""}`} style={view === "daf" ? undefined : { maxWidth: livingOn || settings.openBook ? "100rem" : settings.width === "narrow" ? "34rem" : settings.width === "wide" ? (screen === "huge" ? "76rem" : "60rem") : screen === "huge" ? "58rem" : "48rem" }}>
              {reader}
            </div>
          </main>
          {three && <section aria-label="טור שלישי" className="no-print overflow-hidden border-s border-line bg-bg" style={{ order: 2 }} data-third-column><SplitPane onClose={() => setSplit(false)} /></section>}
          <aside aria-label="מפרשים ומחלוקות" inert={focusMode || (livingOn && !split)} className="no-print relative overflow-hidden border-s border-line bg-bg" style={{ order: (settings.lefty ? "start" : settings.depthSide) === "start" ? 1 : 3 }}>
            <DepthResizer side={(settings.lefty ? "start" : settings.depthSide ?? "end")} width={depthW} onWidth={setDepthW} />
            {split && !three ? <SplitPane onClose={() => setSplit(false)} /> : depth}
          </aside>
        </div>
      ) : (
        <main>
          <div className="st-tabs no-print sticky z-20 border-b border-line bg-bg transition-[top] duration-300" style={{ top: "var(--hdr, 3.5rem)" }}>
          <div role="tablist" aria-label="מסך הלימוד" className="grid grid-cols-3 text-sm">
            {(
              [
                ["nav", "ניווט"],
                ["text", "טקסט"],
                ["depth", `עומק${segDisputes ? ` · ${segDisputes}` : ""}`],
              ] as const
            ).map(([t, label]) => (
              <button
                key={t}
                role="tab"
                aria-selected={mobileTab === t}
                onClick={() => switchTab(t)}
                className={`border-b-[3px] py-3 transition ${mobileTab === t ? "border-accent font-semibold text-accent" : "border-transparent text-muted"}`}
              >
                {label}
              </button>
            ))}
          </div>
          {mobileTab === "text" && (
            <div className="h-0.5 w-full bg-surface-2" aria-hidden>
              <div className="progress-fill h-full transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          )}
          </div>
          {mobileTab === "nav" && (
            <div className="h-[calc(100vh-6.5rem)]">
              <NavPanel currentBook={book} onNavigate={() => setMobileTab("text")} />
            </div>
          )}
          {mobileTab === "text" && (
            <div>
              {header}
              {book && !settings.simple && <ChapterWheel book={book} current={text.urlRef} href={navHref} />}
              <div className="px-3 py-4 pb-28" data-study-text>{reader}</div>
              {!bookMode && <button type="button" className="lay btn btn-1 no-print" onClick={() => setBookMode(true)} data-landscape-book><Icon name="book" /> ספר פתוח</button>}
              {focusMode && <p className="sr-only" role="status">מצב ריכוז פעיל</p>}
              <button
                onClick={() => {
                  setDepthTab(segDisputes ? "map" : "all");
                  setSheetOpen(true);
                }}
                aria-haspopup="dialog"
                aria-expanded={sheetOpen}
                className={`st-fab no-print press animate-pop fixed inset-x-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 ${focusMode ? "!hidden" : ""} flex items-center justify-between rounded-3xl bg-accent px-4 py-3 text-bg shadow-xl`}
              >
                <span className="text-sm">קטע {text.segments.find((s) => s.n === segment)?.label ?? segment}</span>
                <span className="flex items-center gap-3 text-sm font-semibold">
                  <span><Icon name="scales" /> {segDisputes}</span>
                  <span>{commentaryLoading ? <Icon name="hourglass" /> : segComments} פירושים</span>
                  <span>←</span>
                </span>
              </button>
            </div>
          )}
          {mobileTab === "text" && sheetOpen && <DepthSheet onClose={() => setSheetOpen(false)} title="מפרשים ומחלוקות">{depth}</DepthSheet>}
          {mobileTab === "depth" && <div className="h-[calc(100dvh-6.5rem)]">{depth}</div>}
        </main>
      )}
    </>
  );
}

/** מחברת: סיכום אישי לפרק (נשמר בדפדפן) */
function ChapterNotebook({ urlRef, heRef }: { urlRef: string; heRef: string }) {
  const notes = chapterNotesStore.use();
  const saved = notes[urlRef]?.text ?? "";
  const [draft, setDraft] = useState(saved);
  useEffect(() => setDraft(saved), [saved]);
  return (
    <details className="no-print mt-6 rounded-3xl border border-line bg-surface p-4" open={!!saved} data-notebook>
      <summary className="cursor-pointer font-semibold">המחברת שלי על {heRef}{saved ? " ✓" : ""}</summary>
      <label htmlFor={`nb-${urlRef}`} className="sr-only">
        סיכום אישי לפרק
      </label>
      <textarea
        id={`nb-${urlRef}`}
        value={draft}
        onChange={(e) => setDraft(e.target.value.slice(0, 4000))}
        onBlur={() =>
          draft !== saved &&
          chapterNotesStore.set((m) => {
            const next = { ...m };
            if (draft.trim()) next[urlRef] = { text: draft, at: Date.now() };
            else delete next[urlRef];
            return next;
          })
        }
        rows={4}
        placeholder="מה למדתי בפרק? שאלות, חידושים, מה לזכור…"
        className="mt-2 w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
      />
      <p className="text-xs text-muted">נשמר אוטומטית כשיוצאים מהתיבה · כל הסיכומים ב״הלימוד שלי״.</p>
    </details>
  );
}

/** "סיימתי" → להמשיך את הספר כתוכנית: שאר הפרקים/העמודים, יחידה ביום */
function AddRestToPlan({ book, urlRef }: { book: Book; urlRef: string }) {
  const plans = plansStore.use();
  const units = bookUnits(book);
  const rest = units.slice(units.indexOf(urlRef) + 1);
  const title = `${book.he} — עד הסוף`;
  if (!rest.length || units.indexOf(urlRef) < 0) return null;
  const exists = plans.some((p) => p.title === title);
  return (
    <button
      type="button"
      disabled={exists}
      onClick={() => {
        createPlan({ title, emoji: "📌", books: [], perDay: 1, units: rest });
        toast(`נוצרה תוכנית: ${rest.length} יחידות, אחת ביום`, "📌");
      }}
      className="press mt-2 ms-3 inline-block text-sm text-muted underline hover:text-ink disabled:no-underline disabled:opacity-60"
      data-rest-plan
    >
      {exists ? "✓ בתוכנית" : `להמשיך כתוכנית (${rest.length} נותרו)`}
    </button>
  );
}

/** ידית גרירה לשינוי רוחב חלונית העומק (נשמר בהגדרות); מקלדת: חיצים */
function DepthResizer({ side, width, onWidth }: { side: "end" | "start"; width: number; onWidth: (w: number, save?: boolean) => void }) {
  const clamp = (w: number) => Math.round(Math.min(760, Math.max(320, w)));
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="רוחב חלונית המפרשים"
      aria-valuemin={320}
      aria-valuemax={760}
      aria-valuenow={width}
      tabIndex={0}
      title="גרירה לשינוי הרוחב · לחיצה כפולה לאיפוס"
      onDoubleClick={() => onWidth(440, true)}
      onKeyDown={(e) => {
        const step = e.key === "ArrowLeft" ? 20 : e.key === "ArrowRight" ? -20 : 0;
        if (!step) return;
        e.preventDefault();
        // ב-RTL החלונית בצד שמאל (end) והידית בקצה הימני שלה: חץ ימינה מרחיב; בצד ימין (start) — ההפך
        onWidth(clamp(width + (side === "end" ? -step : step)), true);
      }}
      onPointerDown={(e) => {
        e.preventDefault();
        const x0 = e.clientX;
        const w0 = width;
        let last = w0;
        const move = (ev: PointerEvent) => {
          last = clamp(w0 + (side === "end" ? ev.clientX - x0 : x0 - ev.clientX));
          onWidth(last);
        };
        const up = () => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
          onWidth(last, true);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
      }}
      className={`absolute inset-y-0 ${side === "end" ? "end-auto start-0" : "start-auto end-0"} z-20 w-1.5 cursor-col-resize bg-transparent transition hover:bg-accent/40 focus-visible:bg-accent/60 focus-visible:outline-none`}
      data-depth-resizer
    />
  );
}
