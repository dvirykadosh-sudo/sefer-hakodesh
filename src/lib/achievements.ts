// הישגים, שיא רצף וסיכום שבועי — חישובים טהורים מתוך הנתונים המקומיים. נבדקים ב-selftest.

import type { StudyStats } from "./stats";

const DAY = 86_400_000;
const parse = (k: string) => {
  const [y, m, d] = k.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
const key = (t: number) => new Date(t).toISOString().slice(0, 10);

/** הרצף הארוך ביותר של ימי לימוד רצופים */
export function bestStreak(days: string[]): number {
  const ts = [...new Set(days)].map(parse).filter((x) => !Number.isNaN(x)).sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  for (let i = 0; i < ts.length; i++) {
    run = i > 0 && ts[i] - ts[i - 1] === DAY ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}

export interface WeekSummary {
  minutes: number;
  segments: number;
  days: number;
  prevMinutes: number;
  prevSegments: number;
  /** שינוי בקטעים לעומת השבוע הקודם, באחוזים (null כשאין שבוע קודם) */
  change: number | null;
}

/** השבוע (7 הימים האחרונים כולל היום) מול 7 הימים שלפניהם */
export function weekSummary(s: StudyStats, today: string): WeekSummary {
  const t = parse(today);
  let minutes = 0, segments = 0, days = 0, prevMinutes = 0, prevSegments = 0;
  for (let i = 0; i < 14; i++) {
    const k = key(t - i * DAY);
    const m = s.minutes[k] ?? 0;
    const g = s.segments[k] ?? 0;
    if (i < 7) {
      minutes += m;
      segments += g;
      if (m || g) days++;
    } else {
      prevMinutes += m;
      prevSegments += g;
    }
  }
  return { minutes, segments, days, prevMinutes, prevSegments, change: prevSegments ? Math.round(((segments - prevSegments) / prevSegments) * 100) : null };
}

export interface Achievement {
  id: string;
  icon: string;
  title: string;
  desc: string;
  /** 0..1 */
  progress: number;
  done: boolean;
}

export interface AchievementInput {
  stats: StudyStats;
  days: string[];
  bookmarks: number;
  notes: number;
}

/** רשימת ההישגים עם התקדמות לכל אחד */
export function achievements(inp: AchievementInput): Achievement[] {
  const refs = Object.values(inp.stats.refs);
  const completed = refs.filter((r) => r.completedAt);
  const segs = Object.values(inp.stats.segments).reduce((a, b) => a + b, 0);
  const mins = Object.values(inp.stats.minutes).reduce((a, b) => a + b, 0);
  const streak = bestStreak(inp.days);
  const corpora = new Set(refs.map((r) => r.corpus).filter(Boolean));
  const bavliDone = completed.filter((r) => r.corpus === "BAVLI").length;
  const tanakhDone = completed.filter((r) => r.corpus === "TANAKH").length;
  const defs: [string, string, string, string, number, number][] = [
    ["first", "🌱", "צעד ראשון", "ללמוד קטע ראשון", segs, 1],
    ["seg100", "📜", "מאה קטעים", "ללמוד 100 קטעים", segs, 100],
    ["seg1000", "🏛️", "אלף קטעים", "ללמוד 1,000 קטעים", segs, 1000],
    ["ch1", "✅", "סיום ראשון", "לסיים פרק או עמוד", completed.length, 1],
    ["ch10", "🔟", "עשרה סיומים", "לסיים 10 פרקים/עמודים", completed.length, 10],
    ["ch50", "🎖️", "חמישים סיומים", "לסיים 50 פרקים/עמודים", completed.length, 50],
    ["streak3", "🔥", "שלושה ימים", "רצף של 3 ימי לימוד", streak, 3],
    ["streak7", "🗓️", "שבוע שלם", "רצף של 7 ימי לימוד", streak, 7],
    ["streak30", "🌙", "חודש של לימוד", "רצף של 30 ימי לימוד", streak, 30],
    ["hour", "⏳", "שעה ראשונה", "60 דקות לימוד פעיל", mins, 60],
    ["tenhours", "⌛", "עשר שעות", "600 דקות לימוד פעיל", mins, 600],
    ["explorer", "🧭", "בכל המדפים", "ללמוד בארבעה תחומים שונים (תנ״ך, משנה, בבלי…)", corpora.size, 4],
    ["daf", "📚", "דף גמרא", "לסיים שני עמודים בבבלי", bavliDone, 2],
    ["perek", "📖", "חמישה פרקי תנ״ך", "לסיים 5 פרקים בתנ״ך", tanakhDone, 5],
    ["bookmark", "🏷️", "סימנייה", "לשמור 5 סימניות", inp.bookmarks, 5],
    ["notes", "✍️", "לומד עם עט", "לכתוב 5 הערות", inp.notes, 5],
  ];
  return defs.map(([id, icon, title, desc, value, goal]) => ({ id, icon, title, desc, progress: Math.min(1, value / goal), done: value >= goal }));
}
