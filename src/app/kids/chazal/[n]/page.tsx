import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Listen from "@/components/school/Listen";
import TopHead from "@/components/ui/TopHead";
import { ART } from "@/data/kid-art";
import { CHAZAL } from "@/lib/kid-stories";
type Props = { params: Promise<{ n: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => CHAZAL.map((_, i) => ({ n: String(i + 1) }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const s = CHAZAL[Number((await params).n) - 1]; return s ? { title: `${s.t}, סיפור לילדים`, description: s.x.slice(0, 150), openGraph: { title: s.t, description: s.x.slice(0, 150), images: [ogPage("/kids/chazal")] } } : {}; }
export default async function Page({ params }: Props) {
  const n = Number((await params).n), s = CHAZAL[n - 1];
  if (!s) notFound();
  return <main className="mx-auto max-w-3xl px-4 py-8"><TopHead t={s.t} d={s.ref} up={{ href: "/kids/chazal", label: "סיפורי חז״ל" }} />
    <svg viewBox="0 0 100 100" className="k-art mt-8 !h-44 !w-44" aria-hidden dangerouslySetInnerHTML={{ __html: ART[s.art] }} />
    <div className="mt-6"><Listen target="[data-tale]" /></div>
    <div data-tale className="mt-4 font-serif text-3xl leading-relaxed"><p>{s.x}</p></div>
    <p className="mt-8 border-t border-line pt-5 text-2xl font-bold">{s.q}</p>
    <p className="mt-4 text-lg text-muted">הסיפור מעובד לילדים במילים שלנו. <Link href={s.href} className="text-accent underline underline-offset-4">המקור: {s.ref}</Link></p>
    <nav aria-label="סיפורים נוספים" className="no-print mt-8 flex justify-between gap-4 text-lg">{n > 1 ? <Link href={`/kids/chazal/${n - 1}`} className="btn btn-2">הקודם</Link> : <span />}{n < CHAZAL.length && <Link href={`/kids/chazal/${n + 1}`} className="btn btn-1">הסיפור הבא</Link>}</nav></main>;
}
