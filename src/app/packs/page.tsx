import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Packs from "@/components/pwa/Packs";
import TopHead from "@/components/ui/TopHead";
import { packList } from "@/lib/packs";
const description = "התורה, הנביאים, הכתובים והמשנה במכשיר שלכם: קריאה וחיפוש גם בלי אינטרנט.";
export const metadata: Metadata = { title: "ספרים בלי רשת", description, openGraph: { title: "ספרים בלי רשת", description, images: [ogPage("/packs")] } };
export const dynamic = "force-static";
export default function PacksPage() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="ספרים בלי רשת" d={description} /><Packs list={packList()} /><p className="mt-12 max-w-2xl leading-relaxed text-muted">לכל קובץ יש חתימה דיגיטלית. הדפדפן מחשב אותה שוב אחרי ההורדה, וקובץ שהגיע חסר או שונה אינו נשמר. פעם ביום האתר בודק אם תוקן משהו, ומוריד רק את הספר שהשתנה.</p></main>;
}
