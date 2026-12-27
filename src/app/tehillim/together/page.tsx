import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import { PsalmRoom } from "@/components/teach/Live";
import TopHead from "@/components/ui/TopHead";
const description = "פותחים חלוקה, שולחים קישור, וכל אחד לוקח מזמור. כולם רואים מה כבר נקרא.";
export const metadata: Metadata = { title: "תהילים יחד, עכשיו", description, openGraph: { title: "תהילים יחד, עכשיו", description, images: [ogPage("/tehillim/together")] } };
export default async function Page({ searchParams }: { searchParams: Promise<{ c?: string }> }) { const c = String((await searchParams).c ?? ""); return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="תהילים יחד, עכשיו" d={description} up={{ href: "/tehillim", label: "תהילים" }} /><PsalmRoom code={/^\d{6}$/.test(c) ? c : ""} /></main>; }
