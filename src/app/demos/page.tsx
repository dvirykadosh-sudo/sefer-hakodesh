import type { Metadata } from "next";
import Link from "next/link";
import Demo from "@/components/desk/Demo";
import { StartTour } from "@/components/desk/Tour";
import TopHead from "@/components/ui/TopHead";
import { DEMOS } from "@/data/demos";
import { ogPage } from "@/lib/og";

const description = "הדגמות קצרות ונעות לכלים של האתר: מה לוחצים ומה קורה.";
export const metadata: Metadata = { title: "איך זה עובד", description, openGraph: { title: "איך זה עובד", description, images: [ogPage("/demos")] } };
export default function DemosPage() {
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="איך זה עובד" d="עשר הדגמות קצרות. מסתכלים כמה שניות, ומנסים." up={{ href: "/help", label: "עזרה" }} /><div className="mt-6 flex flex-wrap gap-3"><StartTour to="/" label="סיור בדף הבית" /><StartTour to="/study/Genesis.1" label="סיור במסך הלימוד" /></div><ul className="dmo-g mt-10 grid gap-x-10 gap-y-12 md:grid-cols-2">{DEMOS.map((d) => <li key={d.id}><h2 className="font-serif text-3xl font-bold">{d.t}</h2><p className="mb-4 mt-2 text-lg leading-relaxed text-muted">{d.d}</p><Demo id={d.id} label={`הדגמה: ${d.t}. ${d.d}`} /><p><Link href={d.href} className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">{d.link}</Link></p></li>)}</ul></main>;
}
