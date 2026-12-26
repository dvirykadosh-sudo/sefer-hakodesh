import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Wall from "@/components/play/Wall";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene from "@/components/ui/PageScene";
import { booksByCorpus, bookUnits, bookUrlTitle } from "@/lib/catalog";
const description = "חומה של 929 אבנים, אבן לכל פרק בתנ״ך. כל פרק שמשלימים הופך לזהב.";
export const metadata: Metadata = { title: "חומת התנ״ך", description, openGraph: { title: "חומת התנ״ך", description, images: [ogPage("/wall")] } };
export default function WallPage() {
  const books = booksByCorpus("TANAKH").map((b) => ({ en: bookUrlTitle(b), he: b.he, n: bookUnits(b).length, part: b.group ?? "תנ״ך" }));
  return <main className="mx-auto max-w-6xl px-4 py-8"><PageScene name="kotel" y="60%" /><Breadcrumbs items={[{ href: "/me", label: "הלימוד שלי" }, { label: "חומת התנ״ך" }]} /><h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">חומת התנ״ך</h1><p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">אבן לכל פרק. קראתם את כל הפסוקים של פרק במסך הלימוד? האבן שלו הופכת לזהב. ההתקדמות נשמרת רק במכשיר שלכם.</p><Wall books={books} /></main>;
}
