import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import { Basket } from "@/components/play/KidGames";
import TopHead from "@/components/ui/TopHead";
import { ART } from "@/data/kid-art";
const description = "כל מצווה קטנה נכנסת לסל. מה תאספו היום?";
export const metadata: Metadata = { title: "סל המצוות", description, openGraph: { title: "סל המצוות", description, images: [ogPage("/kids/basket")] } };
const I: [string, string, string][] = [["bracha", "ברכה בכוונה", "bread"], ["modeh", "מודה אני", "sunrise"], ["horim", "עזרתי להורים", "house"], ["tzedaka", "צדקה", "coin"], ["torah", "למדתי תורה", "book"], ["shema", "שמע ישראל", "moon"], ["chesed", "עזרתי לחבר", "hands"], ["toda", "אמרתי תודה", "heart"], ["slicha", "ביקשתי סליחה", "dove"], ["chaya", "דאגתי לבעל חיים", "sheep"], ["seder", "סידרתי בלי שביקשו", "basket"], ["mila", "אמרתי מילה טובה", "flower"]];
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="סל המצוות" d={description} up={{ href: "/kids", label: "לילדים" }} /><Basket items={I.map(([id, t, a]) => ({ id, t, art: ART[a] }))} /></main>;
}
