import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { PARTS } from "@/lib/tefila";
const description = "התפילה מבפנים: מה אומרים, מה פירוש המילים, מי כתב, ואיך מתחילים.";
export const metadata: Metadata = { title: "להבין את התפילה", description, openGraph: { title: "להבין את התפילה", description, images: [ogPage("/tefila")] } };
export default function TefilaPage() {
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="להבין את התפילה" d={description} scene="dawn-window" up={{ href: "/siddur", label: "סידור" }} />
    <ul className="mt-10 grid gap-x-14 border-t border-line md:grid-cols-2">{PARTS.map((p) => <li key={p.id} className="border-b border-line"><Link href={`/tefila/${p.id}`} className="group block py-6"><span className="block font-serif text-3xl font-bold group-hover:text-accent">{p.t}</span><span className="mt-1 block text-lg leading-relaxed text-muted">{p.d}</span></Link></li>)}<li className="border-b border-line"><Link href="/shema" className="group block py-6"><span className="block font-serif text-3xl font-bold group-hover:text-accent">קריאת שמע על קלף</span><span className="mt-1 block text-lg leading-relaxed text-muted">שלוש הפרשות בכתב סת״ם, עם הטעמים.</span></Link></li></ul></main>;
}
