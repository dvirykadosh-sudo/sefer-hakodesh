import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Gallery from "@/components/play/Gallery";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
const description = "כל הציורים של האתר בגודל מלא: סיפורי התורה, שבת וחג, ארץ ישראל ובית המדרש. להורדה כרקע למחשב ולטלפון.";
export const metadata: Metadata = { title: "גלריית הציורים", description, openGraph: { title: "גלריית הציורים", description, images: [ogPage("/gallery")] } };
export default function GalleryPage() {
  return <main className="mx-auto max-w-6xl px-4 py-8"><Breadcrumbs items={[{ label: "גלריית הציורים" }]} /><h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">גלריית הציורים</h1><p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">לוחצים על ציור כדי לראות אותו במסך מלא, להוריד אותו כרקע או לכתוב עליו פסוק. הציורים נוצרו בעזרת בינה מלאכותית.</p><Gallery /><p className="mt-14 text-lg"><Link href="/library/covers" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">קיר הכריכות</Link></p></main>;
}
