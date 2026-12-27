import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import SugyaBoard, { type BoardStart } from "@/components/tools/SugyaBoard";
import SUG from "@/data/sugyot.json";
const description = "גוררים מקורות, קושיות ותירוצים לטורים, ורואים את הסוגיה פרושה.";
export const metadata: Metadata = { title: "לוח סוגיה", description, openGraph: { title: "לוח סוגיה", description, images: [ogPage("/sugyot/board")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  const starts = (SUG as unknown as { r: string; t: string; q: string; s: [string, string][] }[]).map((s): BoardStart => ({ t: s.t, href: `/study/${s.r}`, cards: [{ k: "", x: s.q }, ...s.s.map(([k, x]) => ({ k, x }))] }));
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="לוח סוגיה" d={description} scene="study-room" up={{ href: "/sugyot", label: "סוגיות" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">בוחרים סוגיה, או כותבים כרטיסים משלכם. גוררים בעזרת הנקודות שבצד הכרטיס, או בוחרים טור מן התפריט. הלוח נשמר במכשיר.</p><SugyaBoard starts={starts} /></main>;
}
