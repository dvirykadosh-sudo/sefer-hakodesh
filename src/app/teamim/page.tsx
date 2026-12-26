import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PickQuiz from "@/components/school/PickQuiz";
import PrintButton from "@/components/school/PrintButton";
import RecordBox from "@/components/school/RecordBox";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PARASHOT } from "@/data/parashot";
import VERSES from "@/data/teamim-verses.json";
import { todayIso } from "@/lib/halacha-days";
import { parashaOf, plus, utc } from "@/lib/hebrew-year";
import { softName } from "@/lib/puzzles";
import { heRefFromUrl, toHebrewNumeral } from "@/lib/refs";
import { ALL_TEAMIM, readVerse } from "@/lib/teamim";

const description = "לומדים את טעמי המקרא: שם הטעם, מה תפקידו, דוגמאות מהתורה ותרגול על פסוק מפרשת השבוע.";
export const metadata: Metadata = { title: "טעמי המקרא", description, openGraph: { title: "טעמי המקרא", description, images: [ogPage("/teamim")] } };
export const dynamic = "force-dynamic";
const refOf = (r: string) => { const [b, c, v] = r.split("."); return `${heRefFromUrl(`${b}.${c}`)}, ${toHebrewNumeral(Number(v))}`; };

export default function TeamimPage() {
  let sat = plus(utc(todayIso()), 6 - utc(todayIso()).getUTCDay());
  for (let i = 0; i < 5 && !parashaOf(sat).length; i++) sat = plus(sat, 7);
  const at = (parashaOf(sat)[0] ?? 1) - 1, p = PARASHOT[at], words = readVerse(softName(VERSES[at]));
  const H = "font-serif text-3xl font-bold sm:text-4xl";
  return (
    <main className="mx-auto max-w-4xl px-4 py-8" data-teamim>
      <div className="no-print"><Breadcrumbs items={[{ href: "/learn", label: "לתלמידים" }, { label: "טעמי המקרא" }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">טעמי המקרא</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{description}</p>
      <section className="mt-12" aria-labelledby="t-w"><h2 id="t-w" className={H}>הפסוק הראשון של פרשת {p.he}</h2>
        <p className="mt-2 text-lg text-muted">מתחת לכל מילה כתוב שם הטעם שלה. אחרי טעם מפסיק עוצרים מעט, ואחרי טעם מחבר ממשיכים.</p>
        <ol className="tm mt-5" data-verse>{words.map((x, i) => <li key={i} data-stop={x.t?.k === "מפסיק" || undefined}><span className="text-source text-3xl">{x.w}</span><small>{x.t?.a ?? "בלי טעם"}</small></li>)}</ol>
        <p className="no-print mt-3"><Link href={`/study/${p.book}.${p.start[0]}.${p.start[1]}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">להמשך הפרשה</Link></p></section>
      <RecordBox id={`teamim:${p.en}`} title="עכשיו תורך לקרוא" text="הקליטו את עצמכם קוראים את הפסוק, הקשיבו וקראו שוב." />
      {["מפסיק", "מחבר"].map((k) => (
        <section key={k} className="mt-14" aria-labelledby={`t-${k}`}><h2 id={`t-${k}`} className={H}>{k === "מפסיק" ? "הטעמים המפסיקים" : "הטעמים המחברים"}</h2>
          <ul>{ALL_TEAMIM.filter((t) => t.k === k).map((t) => (
            <li key={t.c} className="break-inside-avoid border-b border-line py-5"><h3 className="font-serif text-2xl font-bold">{t.a}</h3>
              {t.s !== t.a && <p className="text-muted">במסורת הספרדית: {t.s}</p>}
              <p className="mt-1 text-lg">{t.x}</p>
              <p className="mt-2 flex flex-wrap items-baseline gap-x-8">{t.e.map(([w, r]) => <Link key={w + r} href={`/study/${r}`} prefetch={false} className="inline-flex min-h-11 flex-col hover:text-accent"><span className="text-source text-3xl">{w}</span><small className="text-muted">{refOf(r)}</small></Link>)}</p></li>))}</ul></section>))}
      <PickQuiz title="איזה טעם זה?" ask="מה שם הטעם שבמילה?" pairs={ALL_TEAMIM.filter((t) => t.c !== "05C3" && t.e.length > 1).map((t) => ({ q: t.e[0][0], a: t.a }))} />
      <p className="mt-10 text-muted">הניגון שונה מעדה לעדה, ולכן לומדים אותו ממורה. שמות הטעמים במסורת הספרדית משתנים מעט בין הקהילות.</p>
      <div className="no-print mt-6"><PrintButton label="הדפסת הטבלה" /></div>
    </main>
  );
}
