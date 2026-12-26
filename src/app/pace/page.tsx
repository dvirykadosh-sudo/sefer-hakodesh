import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Pace from "@/components/tools/Pace";
import TopHead from "@/components/ui/TopHead";

const description = "בוחרים ספר ותאריך, ומגלים כמה ללמוד בכל יום. וגם: איך להשלים פיגור.";
export const metadata: Metadata = { title: "קצב לסיום", description, openGraph: { title: "קצב לסיום", description, images: [ogPage("/pace")] } };
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="קצב לסיום" d={description} scene="sunrise-scroll" /><Pace /></main>;
}
