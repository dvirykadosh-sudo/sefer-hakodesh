import type { Metadata } from "next";
import DayStory, { type DayCard } from "@/components/mobile/DayStory";
import { hebrewDate, parseIso, todayIso } from "@/lib/halacha-days";
import { isoOf, plus, utc } from "@/lib/hebrew-year";
import { mitzvaOfDay } from "@/lib/mitzvot";
import { ogPage } from "@/lib/og";
import { GROWN, storyHref, storyOfDay, storyRef } from "@/lib/stories";
import { verseList } from "@/lib/verse-list";

export const dynamic = "force-dynamic";
const description = "כרטיסי לימוד במסך מלא: פסוק, מצווה, סיפור והלכה ליום אחד, בשלוש דקות.";
export const metadata: Metadata = { title: "הלימוד של היום", description, openGraph: { title: "הלימוד של היום", description, images: [ogPage("/daily/story")] } };
/** מחלק טקסט ארוך לכרטיסים, רק בסוף משפט */
const split = (t: string, max = 330) => { const out: string[] = []; for (const s of t.match(/[^.!?]+[.!?]+["״]?\s*|[^.!?]+$/g) ?? [t]) { if (out.length && out[out.length - 1].length + s.length <= max) out[out.length - 1] += s; else out.push(s); } return out.map((x) => x.trim()).filter(Boolean); };
export default function StoryPage() {
  const iso = todayIso(), day = Math.floor(Date.parse(`${iso}T12:00:00Z`) / 86_400_000), vs = verseList(), v = vs[day % vs.length], m = mitzvaOfDay(iso);
  let at = iso, s = storyOfDay(at); while (GROWN.has(s.id)) { at = isoOf(plus(utc(at), 1)); s = storyOfDay(at); }
  const cards: DayCard[] = [
    { k: hebrewDate(parseIso(iso)!), t: "הלימוד של היום", x: "כמה כרטיסים, שלוש דקות. נגיעה בצד שמאל מקדמת.", scene: "sunrise-scroll" },
    { k: "פסוק", x: v[0], ref: v[1], big: true, scene: "psalms" },
    { k: `מצווה, מספר ${m.n} ב${m.k === "p" ? "מצוות עשה" : "מצוות לא תעשה"}`, x: m.t, big: true, href: m.b ? `/study/${m.b}.${m.c}.${m.v}` : undefined, link: "למקור בתורה", scene: "path" },
    ...split(s.tale).map((x, i): DayCard => ({ k: "סיפור", t: i ? undefined : s.t, x, ref: storyRef(s), href: storyHref(s), link: "לפסוקים", scene: i % 2 ? "alley" : "olive" })),
    ...split(s.learn).map((x): DayCard => ({ k: "מה לומדים", x, scene: "vineyard" })),
    ...split(s.hal).map((x): DayCard => ({ k: "להלכה", x, ref: "הדברים ללימוד. למעשה שואלים רב", scene: "study-room" })),
    { k: "לשולחן", t: "שאלה לקחת לדרך", x: s.q[s.q.length - 1], big: true, href: `/stories/${s.id}`, link: "לסיפור המלא", scene: "shabbat-window", end: true },
  ];
  return <DayStory cards={cards} iso={iso} />;
}
