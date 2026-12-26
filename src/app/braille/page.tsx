import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Braille from "@/components/tools/Braille";
import TopHead from "@/components/ui/TopHead";
import { passage, psalm } from "@/lib/tanakh-sets";
import { softName } from "@/lib/puzzles";
const description = "ממיר לברייל עברי: מזמורים, קריאת שמע, או כל טקסט שתכתבו, עם קובץ למדפסת או לצג ברייל.";
export const metadata: Metadata = { title: "טקסטים בברייל", description, openGraph: { title: "טקסטים בברייל", description, images: [ogPage("/braille")] } };
const clean = (s: string) => softName(s.replace(/<[^>]+>/g, "").replace(/[\u0591-\u05af\u05bd\u05c0]/g, "")).replace(/\s+/g, " ").trim();
export default function BraillePage() {
  const P: [string, string, ReturnType<typeof passage>][] = [["ps23", "תהילים כ״ג: מזמור לדוד", psalm(23)], ["ps121", "תהילים קכ״א: שיר למעלות", psalm(121)], ["ps130", "תהילים ק״ל: ממעמקים", psalm(130)], ["ps145", "תהילים קמ״ה: תהילה לדוד", psalm(145)], ["ps150", "תהילים ק״נ: הללויה", psalm(150)], ["shema", "שמע ישראל, פרשה ראשונה", passage("Deuteronomy", 6, 4, 9)], ["kohanim", "ברכת כהנים", passage("Numbers", 6, 24, 26)], ["eshet", "אשת חיל", passage("Proverbs", 31, 10, 31)], ["bereshit", "בראשית א׳", passage("Genesis", 1, 1, 31)]];
  const texts = P.flatMap(([id, t, p]) => (p ? [{ id, t, x: p.verses.map((v) => clean(v.t)).join("\n") }] : []));
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="טקסטים בברייל" d={description} /><Braille texts={texts} /><p className="mt-10 max-w-2xl text-lg text-muted">ההמרה לפי הברייל העברי הבין־לאומי, תא לכל אות, ונקראת משמאל לימין. היא עוד לא נבדקה בידי קורא ברייל. מצאתם טעות? ספרו לנו בדף הנגישות.</p></main>;
}
