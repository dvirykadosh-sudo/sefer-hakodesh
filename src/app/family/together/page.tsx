import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import { FamilyGoal, ParentReport, VsQuiz } from "@/components/play/FamilyBoard";
import TopHead from "@/components/ui/TopHead";
import { PROPHETS } from "@/data/kid-prophets";
import { HOLIDAYS, KID, parashot } from "@/lib/alon";
import { bookHe } from "@/lib/story-labels";
const description = "יעד משותף לכל הבית, חידון הורים מול ילדים, ודוח קצר להורה. הכול במכשיר אחד.";
export const metadata: Metadata = { title: "לומדים בבית", description, openGraph: { title: "לומדים בבית", description, images: [ogPage("/family/together")] } };
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="לומדים בבית" d={description} up={{ href: "/kids", label: "לילדים" }} /><FamilyGoal /><VsQuiz kids={Object.values(KID).flatMap((k) => k.q.map(([q, a]) => ({ q, a })))} adults={PROPHETS.map(([t, b, , , x]) => ({ q: `באיזה ספר? ״${t}״: ${x.split(/(?<=[.!?])\s/)[0]}`, a: bookHe(b) }))} /><ParentReport names={Object.fromEntries([...parashot().map((p) => [p.id, p.he]), ...HOLIDAYS.map((h) => [h.id, h.he])])} /></main>;
}
