import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import { Letters } from "@/components/play/KidGames";
import TopHead from "@/components/ui/TopHead";
import { KID, parashot } from "@/lib/alon";
const description = "מרכיבים מילים מפרשת השבוע אות אחר אות.";
export const metadata: Metadata = { title: "מילה מן הפרשה", description, openGraph: { title: "מילה מן הפרשה", description, images: [ogPage("/kids/letters")] } };
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="מילה מן הפרשה" d={description} up={{ href: "/kids", label: "לילדים" }} /><Letters sets={parashot().map((p) => ({ id: p.id, he: p.he, w: KID[p.id].w.filter((x) => /^[א-ת]{2,8}$/.test(x)) })).filter((x) => x.w.length)} /></main>;
}
