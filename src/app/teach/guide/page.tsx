import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import PrintButton from "@/components/school/PrintButton";
import TopHead from "@/components/ui/TopHead";
import { TEACHER_GUIDE } from "@/data/debates";
const description = "איך מלמדים תורה בלי לאבד את הכיתה: עצות קצרות לכל שלב בשיעור.";
export const metadata: Metadata = { title: "למורה המתחיל", description, openGraph: { title: "למורה המתחיל", description, images: [ogPage("/teach/guide")] } };
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="למורה המתחיל" d={description} up={{ href: "/teach", label: "למורים" }} /><div className="mt-4"><PrintButton label="הדפסה" /></div>{TEACHER_GUIDE.map(([t, l]) => <section key={t} className="mt-8 grid break-inside-avoid gap-4 border-t border-line pt-6 md:grid-cols-[14rem_1fr]"><h2 className="font-serif text-3xl font-bold">{t}</h2><ul className="space-y-3 text-xl leading-relaxed">{l.map((x) => <li key={x}>{x}</li>)}</ul></section>)}</main>;
}
