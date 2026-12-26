import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { BrachaGame } from "@/components/play/BrachaMore";
import TopHead from "@/components/ui/TopHead";
const description = "מופיע מאכל, ובוחרים את הברכה שלפניו.";
export const metadata: Metadata = { title: "משחק הברכות", description, openGraph: { title: "משחק הברכות", description, images: [ogPage("/bracha/game")] } };
export default function BrachaGamePage() {
  return <main className="mx-auto max-w-6xl px-4 py-8"><TopHead t="משחק הברכות" d={description} up={{ href: "/bracha", label: "מה מברכים?" }} /><BrachaGame /><p className="mt-10 text-lg"><Link href="/bracha" className="text-accent underline underline-offset-4">כל המאכלים</Link></p></main>;
}
