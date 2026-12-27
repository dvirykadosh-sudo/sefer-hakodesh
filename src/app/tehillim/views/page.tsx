import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import ALT from "@/data/scene-alt.json";
import { kitText } from "@/lib/kit-text";
const description = "המדבר, הים, הגפן והשלג: ציור נוף ליד הפסוק שמדבר עליו.";
export const metadata: Metadata = { title: "נופי תהילים", description, openGraph: { title: "נופי תהילים", description, images: [ogPage("/tehillim/views")] } };
export const dynamic = "force-static";

const V: [string, string][] = [["1.3","lilies"],["8.4","nightfall"],["18.3","red-cliffs"],["19.6","sunrise-scroll"],["23.2","pasture"],["29.3","storm"],["42.2","spring"],["48.13","walls"],["52.10","olive"],["63.2","p-masei"],["65.10","first-rain"],["72.16","p-kedoshim"],["80.9","vineyard"],["81.4","new-moon"],["91.1","path"],["98.7","rivers-sea"],["104.10","brook"],["107.29","timbrels"],["114.8","p-chukat"],["121.1","p-vaetchanan"],["122.2","jerusalem-day"],["125.2","kabbalat"],["126.5","harvest"],["128.3","vine-fig"],["133.3","carmel"],["137.1","babylon"],["147.16","asara"],["150.3","levites"]];
export default function Page() {
  return <main className="mx-auto max-w-6xl px-4 py-8"><TopHead t="נופי תהילים" d={description} scene="psalms" up={{ href: "/tehillim", label: "תהילים" }} />
    <ol className="tv" data-views={V.length}>{V.map(([r, s]) => { const k = kitText(`Psalms.${r}`)!; return <li key={r}><figure>
      <picture><source type="image/avif" srcSet={`/scenes/${s}-s.avif 800w, /scenes/${s}.avif 1600w`} sizes="(min-width: 900px) 900px, 100vw" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/scenes/${s}-s.webp`} srcSet={`/scenes/${s}-s.webp 800w, /scenes/${s}.webp 1600w`} sizes="(min-width: 900px) 900px, 100vw" alt={(ALT as Record<string, string>)[s]} width={1600} height={900} loading="lazy" /></picture>
      <figcaption><p>{k.v[0].t}</p><Link href={k.href} prefetch={false}>{k.he}</Link></figcaption></figure></li>; })}</ol>
    <p className="mt-10 max-w-2xl leading-relaxed text-muted">הציורים הם ציורי דמיון ולא צילום של מקום. ההתאמה בין הנוף לפסוק היא שלנו.</p></main>;
}
