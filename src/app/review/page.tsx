import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import OneDeck, { type OneCard } from "@/components/play/OneDeck";
import { knowSource } from "@/lib/know";
import { dailySayings, sets } from "@/lib/know-sets";
import { kitText } from "@/lib/kit-text";
import { softName } from "@/lib/puzzles";
import { KID, parashot } from "@/lib/alon";
const description = "פסוקים, הלכות, פתגמים ומילים בערמה אחת. מה שיודעים חוזר רחוק יותר, ומה שלא חוזר מחר.";
export const metadata: Metadata = { title: "חפיסת חזרה אחת", description, openGraph: { title: "חפיסת חזרה אחת", description, images: [ogPage("/review")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  const cards: OneCard[] = [
    ...parashot().map((p): OneCard | null => { const v = KID[p.id].v, s = kitText(`${v[0]}.${v[1]}.${v[2]}`), t = softName(s?.v[0].t ?? "").split(" "), k = Math.max(2, Math.ceil(t.length / 2)); return s && t.length > 4 ? { id: `v:${p.id}`, k: "פסוק", q: `${t.slice(0, k).join(" ")}…`, a: t.join(" "), href: s.href, he: s.he } : null; }).filter((x) => x !== null),
    ...sets("hundred-halachot").map(({ f: [t, x, r] }): OneCard => ({ id: `h:${t}`, k: "הלכה", q: `${t}: מה ההלכה?`, a: x, href: knowSource(r)?.href, he: knowSource(r)?.he })),
    ...dailySayings().map((s): OneCard => ({ id: `s:${s.t.replace(/[^א-ת ]/g, "").slice(0, 40)}`, k: "פתגם", q: `${s.t}. מה הרעיון?`, a: s.x, href: s.href, he: s.he })),
    ...sets("abbr").slice(0, 200).map(({ f: [w, m] }): OneCard => ({ id: `w:${w}`, k: "מילה", q: w, a: m })),
  ];
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="חפיסת חזרה אחת" d={description} scene="desk" up={{ href: "/me", label: "הלימוד שלי" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">בכל סבב עד עשרים קלפים: קודם מה שמחכה לחזרה, ואחר כך כמה חדשים. ההתקדמות נשמרת במכשיר.</p><OneDeck cards={cards} /></main>;
}
