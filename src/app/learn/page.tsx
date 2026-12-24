import type { Metadata } from "next";
import Link from "next/link";
import ByHeart from "@/components/school/ByHeart";
import Chidon, { type PoolVerse } from "@/components/school/Chidon";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { AGES, KID, parashot } from "@/lib/alon";
import { bookHe, hebNumeral } from "@/lib/story-labels";
import { STORIES } from "@/lib/stories";

const description = "לתלמידים ולמשפחות: חידון תנ״ך, לימוד פסוקים בעל פה, דפי צביעה וחידות לפי גיל, וסיפורים מהתנ״ך.";
export const metadata: Metadata = { title: "לתלמידים", description, openGraph: { title: "לתלמידים", description } };
const H2 = "font-serif text-3xl font-bold sm:text-4xl";

export default function LearnPage() {
  const list = parashot().map((p) => { const [b, c, v, x] = KID[p.id].v; return { he: p.he, ref: `${bookHe(b)} ${hebNumeral(c)}, ${hebNumeral(v)}`, x, book: bookHe(b) }; });
  const pool: PoolVerse[] = [
    ...list.map((v) => ({ x: v.x, book: v.book, ref: v.ref, par: v.he })),
    ...STORIES.flatMap((s) => { const v = [...s.vs].sort((a, b) => b[2].length - a[2].length).find((q) => q[2].length < 190) ?? s.vs[0]; return [{ x: v[2], book: bookHe(s.book), ref: `${bookHe(s.book)} ${hebNumeral(v[0])}, ${hebNumeral(v[1])}` }]; }),
  ];
  const facts = parashot().flatMap((p) => KID[p.id].q.map(([q, a]): [string, string, string] => [q, a, p.he]));
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ label: "לתלמידים" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">לתלמידים</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">לומדים, משחקים וזוכרים. בלי הרשמה, והתוצאות נשארות אצלכם במכשיר.</p>
      <section className="mt-14" aria-labelledby="l-q"><h2 id="l-q" className={`${H2} mb-5`}>חידון תנ״ך</h2><Chidon pool={pool} facts={facts} /></section>
      <section className="mt-16" aria-labelledby="l-h"><h2 id="l-h" className={`${H2} mb-5`}>פסוק בעל פה</h2><ByHeart list={list.map(({ he, ref, x }) => ({ he, ref, x }))} /></section>
      <section className="mt-16" aria-labelledby="l-a">
        <h2 id="l-a" className={H2}>דף לשבת לפי גיל</h2>
        <ul className="mt-4 grid gap-x-12 md:grid-cols-2">{AGES.map((a) => <li key={a.id} className="border-b border-line"><Link href={`/alon?g=${a.id}`} className="group block py-5"><b className="font-serif text-2xl group-hover:text-accent">{a.he}</b><span className="mt-1 block text-muted">{a.sub}</span></Link></li>)}</ul>
      </section>
      <p className="mt-10 text-lg"><Link href="/stories" className="text-accent underline underline-offset-4">סיפור והלכה: מה למדו חכמים מסיפורי התנ״ך</Link></p>
      <p className="mt-3 text-lg"><Link href="/gates" className="text-accent underline underline-offset-4">שערי לימוד: פסוק לכל מצב, מלכים ונביאים, נשות התנ״ך ועוד</Link></p>
    </main>
  );
}
