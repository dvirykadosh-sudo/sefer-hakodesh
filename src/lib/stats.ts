"use client";

// סטטיסטיקה אישית: אילו פרקים/דפים נלמדו, כמה קטעים, דקות לימוד לפי יום, וסיומים — נשמר בדפדפן בלבד.

import type { Corpus } from "./catalog";
import { createLocalStore } from "./local-store";

export interface RefProgress {
  heRef: string;
  corpus: Corpus | null;
  /** קטעים שנצפו (מספרי קטע) */
  seen: number[];
  total: number;
  firstAt: number;
  lastAt: number;
  /** הגעה לכל הקטעים */
  completedAt?: number;
}

export interface StudyStats {
  refs: Record<string, RefProgress>;
  /** "YYYY-MM-DD" -> דקות לימוד פעילות */
  minutes: Record<string, number>;
  /** "YYYY-MM-DD" -> קטעים חדשים שנלמדו */
  segments: Record<string, number>;
  /** שעה ביום ("0".."23") -> דקות לימוד (מצטבר) */
  hours?: Record<string, number>;
  /** ספר (שם Sefaria) -> דקות לימוד (מצטבר) */
  books?: Record<string, number>;
}

const EMPTY: StudyStats = { refs: {}, minutes: {}, segments: {} };

export const statsStore = createLocalStore<StudyStats>("sefer:stats", EMPTY, (raw) => {
  const r = (raw ?? {}) as Partial<StudyStats>;
  return { refs: r.refs ?? {}, minutes: r.minutes ?? {}, segments: r.segments ?? {}, hours: r.hours ?? {}, books: r.books ?? {} };
});

export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** רישום קטע שנלמד. מחזיר true אם זה עתה הושלם הפרק/הדף */
export function recordStudy(p: { urlRef: string; heRef: string; corpus: Corpus | null; segment: number; total: number }): boolean {
  let completedNow = false;
  statsStore.set((s) => {
    const now = Date.now();
    const prev = s.refs[p.urlRef];
    if (prev?.seen.includes(p.segment)) {
      return { ...s, refs: { ...s.refs, [p.urlRef]: { ...prev, lastAt: now } } };
    }
    const seen = [...(prev?.seen ?? []), p.segment].sort((a, b) => a - b);
    const done = !prev?.completedAt && p.total > 0 && seen.length >= p.total;
    completedNow = done;
    const today = dayKey();
    return {
      ...s,
      refs: {
        ...s.refs,
        [p.urlRef]: {
          heRef: p.heRef,
          corpus: p.corpus,
          seen,
          total: p.total,
          firstAt: prev?.firstAt ?? now,
          lastAt: now,
          completedAt: prev?.completedAt ?? (done ? now : undefined),
        },
      },
      segments: { ...s.segments, [today]: (s.segments[today] ?? 0) + 1 },
    };
  });
  return completedNow;
}

export function tickStudyMinute(book?: string): void {
  const now = new Date();
  const today = dayKey(now);
  const h = String(now.getHours());
  statsStore.set((s) => ({
    ...s,
    minutes: { ...s.minutes, [today]: (s.minutes[today] ?? 0) + 1 },
    hours: { ...(s.hours ?? {}), [h]: (s.hours?.[h] ?? 0) + 1 },
    books: book ? { ...(s.books ?? {}), [book]: (s.books?.[book] ?? 0) + 1 } : (s.books ?? {}),
  }));
}

export interface StatsSummary {
  totalMinutes: number;
  totalSegments: number;
  refsStudied: number;
  refsCompleted: number;
  byCorpus: { corpus: Corpus | "OTHER"; refs: number; completed: number }[];
  /** 12 שבועות אחרונים, לפי יום: [dayKey, minutes, segments] */
  heatmap: { day: string; minutes: number; segments: number }[];
  bestDay: { day: string; segments: number } | null;
  completed: { urlRef: string; heRef: string; at: number }[];
}

export function summarize(s: StudyStats, weeks = 12): StatsSummary {
  const refs = Object.entries(s.refs);
  const corpusMap = new Map<Corpus | "OTHER", { refs: number; completed: number }>();
  for (const [, r] of refs) {
    const k = r.corpus ?? "OTHER";
    const e = corpusMap.get(k) ?? { refs: 0, completed: 0 };
    e.refs++;
    if (r.completedAt) e.completed++;
    corpusMap.set(k, e);
  }
  const heatmap: StatsSummary["heatmap"] = [];
  // מתחילים ביום ראשון, כדי שכל עמודה תהיה שבוע (א׳–ש׳)
  const d = new Date();
  const days = (weeks - 1) * 7 + d.getDay() + 1;
  d.setDate(d.getDate() - (days - 1));
  for (let i = 0; i < days; i++) {
    const k = dayKey(d);
    heatmap.push({ day: k, minutes: s.minutes[k] ?? 0, segments: s.segments[k] ?? 0 });
    d.setDate(d.getDate() + 1);
  }
  let bestDay: StatsSummary["bestDay"] = null;
  for (const [day, n] of Object.entries(s.segments)) if (!bestDay || n > bestDay.segments) bestDay = { day, segments: n };
  return {
    totalMinutes: Object.values(s.minutes).reduce((a, b) => a + b, 0),
    totalSegments: Object.values(s.segments).reduce((a, b) => a + b, 0),
    refsStudied: refs.length,
    refsCompleted: refs.filter(([, r]) => r.completedAt).length,
    byCorpus: [...corpusMap.entries()].map(([corpus, v]) => ({ corpus, ...v })).sort((a, b) => b.refs - a.refs),
    heatmap,
    bestDay,
    completed: refs
      .filter(([, r]) => r.completedAt)
      .map(([urlRef, r]) => ({ urlRef, heRef: r.heRef, at: r.completedAt! }))
      .sort((a, b) => b.at - a.at),
  };
}

/** סימון פרק/דף כגמור (הגעה לסוף, או לחיצה על "סיימתי") */
export function markCompleted(p: { urlRef: string; heRef: string; corpus: Corpus | null; total: number }): void {
  statsStore.set((s) => {
    const prev = s.refs[p.urlRef];
    if (prev?.completedAt) return s;
    const now = Date.now();
    return {
      ...s,
      refs: {
        ...s.refs,
        [p.urlRef]: { heRef: p.heRef, corpus: p.corpus, seen: prev?.seen ?? [], total: p.total, firstAt: prev?.firstAt ?? now, lastAt: now, completedAt: now },
      },
    };
  });
}

export function unmarkCompleted(urlRef: string): void {
  statsStore.set((s) => {
    const prev = s.refs[urlRef];
    if (!prev?.completedAt) return s;
    const { completedAt: _, ...rest } = prev;
    void _;
    return { ...s, refs: { ...s.refs, [urlRef]: rest } };
  });
}

/** CSV של הלימוד לפי יום (דקות וקטעים) — לגיליון אלקטרוני */
export function statsToCsv(s: StudyStats): string {
  const days = [...new Set([...Object.keys(s.minutes), ...Object.keys(s.segments)])].sort();
  const rows = ["date,minutes,segments", ...days.map((d) => `${d},${s.minutes[d] ?? 0},${s.segments[d] ?? 0}`)];
  return rows.join("\r\n") + "\r\n";
}

/** איפוס הסטטיסטיקה בלבד (הערות, סימניות, תוכניות ודף המקורות נשארים) */
export function resetStats(): void {
  statsStore.set({ refs: {}, minutes: {}, segments: {}, hours: {}, books: {} });
}

/** 24 עמודות: דקות לימוד לפי שעה ביום, והשעה הפורייה ביותר */
export function hourProfile(s: StudyStats): { hours: number[]; peak: number | null } {
  const hours = Array.from({ length: 24 }, (_, h) => s.hours?.[String(h)] ?? 0);
  const max = Math.max(...hours);
  return { hours, peak: max > 0 ? hours.indexOf(max) : null };
}

/** מה נלמד ביום מסוים: פרקים/דפים שהתחלתם, שחזרתם אליהם או שסיימתם באותו יום (לפי השעון המקומי) */
export function studiedOnDay(s: StudyStats, day: string): { urlRef: string; heRef: string; kind: "started" | "completed" | "visited" }[] {
  const out: { urlRef: string; heRef: string; kind: "started" | "completed" | "visited" }[] = [];
  for (const [urlRef, r] of Object.entries(s.refs)) {
    if (r.completedAt && dayKey(new Date(r.completedAt)) === day) out.push({ urlRef, heRef: r.heRef, kind: "completed" });
    else if (dayKey(new Date(r.firstAt)) === day) out.push({ urlRef, heRef: r.heRef, kind: "started" });
    else if (dayKey(new Date(r.lastAt)) === day) out.push({ urlRef, heRef: r.heRef, kind: "visited" });
  }
  return out;
}

/** דוח חודשי (Markdown) — "YYYY-MM" */
export function monthlyReport(s: StudyStats, month: string): string {
  const days = [...new Set([...Object.keys(s.minutes), ...Object.keys(s.segments)])].filter((d) => d.startsWith(month)).sort();
  const minutes = days.reduce((a, d) => a + (s.minutes[d] ?? 0), 0);
  const segments = days.reduce((a, d) => a + (s.segments[d] ?? 0), 0);
  const active = days.filter((d) => (s.minutes[d] ?? 0) + (s.segments[d] ?? 0) > 0);
  const done = Object.values(s.refs)
    .filter((r) => r.completedAt && dayKey(new Date(r.completedAt)).startsWith(month))
    .sort((a, b) => a.completedAt! - b.completedAt!);
  const best = active.reduce<string | null>((b, d) => (!b || (s.segments[d] ?? 0) > (s.segments[b] ?? 0) ? d : b), null);
  const lines = [
    `# דוח לימוד — ${month}`,
    "",
    `- ימי לימוד: ${active.length}`,
    `- דקות לימוד: ${minutes}`,
    `- קטעים שנלמדו: ${segments}`,
    `- פרקים/דפים שהושלמו: ${done.length}`,
    ...(best ? [`- היום הפורה ביותר: ${best} (${s.segments[best] ?? 0} קטעים)`] : []),
    "",
  ];
  if (done.length) lines.push("## הושלמו", "", ...done.map((r) => `- ${r.heRef} (${dayKey(new Date(r.completedAt!))})`), "");
  if (active.length) lines.push("## לפי יום", "", "| יום | דקות | קטעים |", "|---|---|---|", ...active.map((d) => `| ${d} | ${s.minutes[d] ?? 0} | ${s.segments[d] ?? 0} |`), "");
  return lines.join("\n");
}
