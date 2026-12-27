import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import { VoteJoin } from "@/components/teach/Live";
import TopHead from "@/components/ui/TopHead";
const description = "מקלידים את הקוד שעל הלוח ועונים.";
export const metadata: Metadata = { title: "כניסה להצבעה", description, openGraph: { title: "כניסה להצבעה", description, images: [ogPage("/teach/vote")] } };
export default async function Page({ searchParams }: { searchParams: Promise<{ c?: string }> }) { const c = String((await searchParams).c ?? ""); return <main className="mx-auto max-w-xl px-4 py-8"><TopHead t="כניסה להצבעה" d={description} /><VoteJoin code={/^\d{6}$/.test(c) ? c : ""} /></main>; }
