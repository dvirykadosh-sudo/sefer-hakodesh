import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import PrintButton from "@/components/school/PrintButton";
import RashiDrill from "@/components/teach/RashiDrill";
import TopHead from "@/components/ui/TopHead";
import { FIRST_RASHI } from "@/data/family";
import { localComment } from "@/lib/comment-store";
import { softName } from "@/lib/puzzles";
import { stripHtml } from "@/lib/text-utils";
const description = "מאותיות דומות ועד פירושי רש״י שלמים: חמישה שלבים, עם בדיקה עצמית.";
export const metadata: Metadata = { title: "תרגול כתב רש״י", description, openGraph: { title: "תרגול כתב רש״י", description, images: [ogPage("/teach/rashi-script")] } };
export default function Page() {
  const all = FIRST_RASHI.flatMap(([b, c, v]) => [localComment(`Rashi on ${b} ${c}:${v}`)].flat(2)).filter((x): x is string => typeof x === "string" && !!x).map((x) => softName(stripHtml(x)).replace(/[\u0591-\u05c7]/g, "").replace(/\([^)]*\)/g, "").replace(/\s+/g, " ").trim());
  const words = [...new Set(all.flatMap((x) => x.split(/[^א-ת]+/)).filter((w) => w.length > 2 && w.length < 7 && /[אגזנסעצשם]/.test(w)))].filter((_, i) => i % 9 === 0).slice(0, 24), len = (a: number, z: number) => all.filter((x) => x.length >= a && x.length <= z).slice(0, 10);
  const L = [{ t: "אותיות דומות", x: "זוגות שמתבלבלים בהם. אמרו את שתי האותיות.", l: ["ס ם", "א ח", "ז ו", "נ ג", "צ ע", "ש ט", "ה ת", "ב כ", "ד ר", "ך ף", "ל א", "י ו"] }, { t: "מילים", x: "מילים מתוך פירושי רש״י.", l: words }, { t: "משפט קצר", x: "פירושים קצרים.", l: len(15, 60) }, { t: "פירוש שלם", x: "פירושים באורך בינוני.", l: len(61, 170) }, { t: "קטע ארוך", x: "קוראים בלי לעצור.", l: len(171, 420) }];
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="תרגול כתב רש״י" d={description} up={{ href: "/teach", label: "למורים" }} /><div className="mt-4"><PrintButton label="הדפסת השלב הפתוח" /></div><RashiDrill levels={L} /></main>;
}
