import type { Metadata } from "next";
import PrayNow from "@/components/siddur/PrayNow";
import { ogPage } from "@/lib/og";
import { getSiddur } from "@/lib/siddur";

const description = "קישור אחד לתפילה שזמנה עכשיו: שחרית, מנחה, ערבית או קריאת שמע שעל המיטה, לפי השעה והעיר.";
export const metadata: Metadata = { title: "התפילה עכשיו", description, openGraph: { title: "התפילה עכשיו", description, images: [ogPage("/siddur")] } };
export default function NowPage() {
  return <main className="mx-auto max-w-3xl px-4 py-16"><h1 className="font-serif text-5xl font-bold sm:text-7xl">התפילה עכשיו</h1><PrayNow names={Object.fromEntries(getSiddur().groups.map((g) => [g.id, g.he]))} /></main>;
}
