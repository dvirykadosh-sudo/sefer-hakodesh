import { perRequest } from "@/lib/per-request";
import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import QuestionBox, { type Q } from "@/components/play/QuestionBox";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene from "@/components/ui/PageScene";
import { HOLIDAYS, KID, parashot } from "@/lib/alon";
import { weekParasha } from "@/lib/week-parasha";
const description = "תיבת שאלות לשולחן שבת: שאלות ותשובות מכל פרשה ומכל חג, קלף אחר קלף או להדפסה ולגזירה.";
export const metadata: Metadata = { title: "תיבת שאלות לשולחן", description, openGraph: { title: "תיבת שאלות לשולחן", description, images: [ogPage("/questions")] } };
export const revalidate = 3600;
export default async function QuestionsPage() {
  await perRequest();
  const all: Q[] = [...parashot().flatMap((p) => KID[p.id].q.map(([q, a]) => ({ q, a, g: p.he }))), ...HOLIDAYS.flatMap((h) => h.kid.q.map(([q, a]) => ({ q, a, g: h.he })))];
  const groups = [...new Set(all.map((x) => x.g))], w = (await weekParasha().catch(() => null))?.p.he;
  return <main className="mx-auto max-w-4xl px-4 py-8"><PageScene name="shabbat" y="70%" /><Breadcrumbs items={[{ href: "/shabbat", label: "מרכז השבת" }, { label: "תיבת שאלות" }]} /><h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">תיבת השאלות</h1><p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{all.length} שאלות לשולחן, מכל פרשה ומכל חג. לשבת מדפיסים מראש וגוזרים לקלפים.</p><QuestionBox all={all} groups={groups} start={w && groups.includes(w) ? w : ""} /><div className="no-print mt-10"><PrintButton label="הדפסת הקלפים לפני שבת" /></div></main>;
}
