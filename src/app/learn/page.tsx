import { ogPage } from "@/lib/og";
import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import ByHeart from "@/components/school/ByHeart";
import Chidon from "@/components/school/Chidon";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { AGES } from "@/lib/alon";
import { quizData } from "@/lib/quiz-data";

const description = "לתלמידים ולמשפחות: חידון תנ״ך, לימוד פסוקים בעל פה, דפי צביעה וחידות לפי גיל, וסיפורים מהתנ״ך.";
export const metadata: Metadata = { title: "לתלמידים", description, openGraph: { title: "לתלמידים", description, images: [ogPage("/learn")] } };
const H2 = "font-serif text-3xl font-bold sm:text-4xl";

export default function LearnPage() {
  const { list, pool, facts } = quizData();
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <PageScene name="pasture" y="60%" />
      <Breadcrumbs items={[{ label: "לתלמידים" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">לתלמידים</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">לומדים, משחקים וזוכרים. בלי הרשמה, והתוצאות נשארות אצלכם במכשיר.</p>
      <section className="mt-14" aria-labelledby="l-q"><h2 id="l-q" className={`${H2} mb-5`}>חידון תנ״ך</h2><Chidon pool={pool} facts={facts} /></section>
      <section className="mt-16" aria-labelledby="l-h"><h2 id="l-h" className={`${H2} mb-5`}>פסוק בעל פה</h2><ByHeart list={list.map(({ he, ref, x }) => ({ he, ref, x }))} /></section>
      <section className="mt-16" aria-labelledby="l-a">
        <h2 id="l-a" className={H2}>דף לשבת לפי גיל</h2>
        <ul className="mt-4 grid gap-x-12 md:grid-cols-2">{AGES.map((a) => <li key={a.id} className="border-b border-line"><Link href={`/alon?g=${a.id}`} className="group block py-5"><b className="font-serif text-2xl group-hover:text-accent">{a.he}</b><span className="mt-1 block text-muted">{a.sub}</span></Link></li>)}</ul>
      </section>
      <p className="mt-10 text-lg"><Link href="/kids" className="text-accent underline underline-offset-4">סיפורי התורה: ספר מצויר לילדים</Link></p>
      <p className="mt-3 text-lg"><Link href="/teach/practice" className="text-accent underline underline-offset-4">הכנה למבחן</Link></p>
      <p className="mt-3 text-lg"><Link href="/words" className="text-accent underline underline-offset-4">מילון לתלמיד</Link></p>
      <p className="mt-3 text-lg"><Link href="/read" className="text-accent underline underline-offset-4">לומדים לקרוא</Link></p>
      <p className="mt-3 text-lg"><Link href="/teamim" className="text-accent underline underline-offset-4">טעמי המקרא והקלטה עצמית</Link></p>
      <p className="mt-3 text-lg"><Link href="/maps" className="text-accent underline underline-offset-4">מפות התנ״ך</Link></p>
      <p className="mt-3 text-lg"><Link href="/notebook" className="text-accent underline underline-offset-4">מחברת התלמיד</Link></p>
      <p className="mt-3 text-lg"><Link href="/shulchan-arukh" className="text-accent underline underline-offset-4">ארון ההלכה לפי נושא</Link></p>
      <p className="mt-3 text-lg"><Link href="/daily" className="text-accent underline underline-offset-4">לימוד לכל זמן ביום</Link></p>
      <p className="mt-3 text-lg"><Link href="/gates/faq" className="text-accent underline underline-offset-4">שאלות נפוצות בהלכה</Link></p>
      <p className="mt-3 text-lg"><Link href="/gates/gemara" className="text-accent underline underline-offset-4">איך לומדים דף גמרא</Link></p>
      <p className="mt-3 text-lg"><Link href="/bar-mitzvah" className="text-accent underline underline-offset-4">הכנה לבר ולבת מצווה</Link></p>
      <p className="mt-3 text-lg"><Link href="/stories" className="text-accent underline underline-offset-4">סיפור והלכה: מה למדו חכמים מסיפורי התנ״ך</Link></p>
      <p className="mt-3 text-lg"><Link href="/gates" className="text-accent underline underline-offset-4">שערי לימוד: פסוק לכל מצב, מלכים ונביאים, נשות התנ״ך ועוד</Link></p>
    </main>
  );
}
