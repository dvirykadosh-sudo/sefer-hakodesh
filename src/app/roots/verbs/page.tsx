import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import PrintButton from "@/components/school/PrintButton";
import { VERBS_100 } from "@/data/verbs-100";
import { ROOTS } from "@/lib/roots";

const description = "מאה הפעלים שמי שמכיר אותם קורא את סיפורי התנ״ך כמעט בלי מילון: עבר, עתיד ומשמעות.";
export const metadata: Metadata = { title: "מאה פעלים בתנ״ך", description, openGraph: { title: "מאה פעלים בתנ״ך", description, images: [ogPage("/roots")] } };
/** צורות שאינן כתובות בתנ״ך בניקוד הזה בדיוק (נבדק מול הנוסח) */
const NOT = new Set("יֵלֵד כִּבֵּד כִּפֶּר יִכְרֹת יִלְכֹּד סִפֵּר יִקְבֹּר קָדַשׁ יִבְכֶּה גָּדַל יְהַלֵּל יִזְבַּח יַחֲנֶה".split(" ").map((x) => x.normalize("NFC")));
const W = ({ t }: { t: string }) => <>{t}{NOT.has(t.normalize("NFC")) && <span aria-label="צורה שאינה כתובה כך בתנ״ך" role="img" className="text-muted">*</span>}</>;
export default function VerbsPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="מאה פעלים בתנ״ך" d={description} up={{ href: "/roots", label: "מילון שורשים" }} />
      <div className="no-print mt-4"><PrintButton label="הדפסה" /></div>
      <FilterList label="פועל או משמעות" unit="פעלים" className="mt-4 grid gap-x-10 border-t border-line sm:grid-cols-2" items={VERBS_100.map(([a, b, m], i) => { const bare = (a + " " + b).replace(/[\u0591-\u05c7]/g, ""), r = ROOTS.find((x) => x.r === bare.split(" ")[0]); return { k: String(i), s: `${bare} ${m}`, el: (
        <div className="grid grid-cols-[1fr_1fr] items-baseline gap-x-4 border-b border-line py-3"><span className="font-serif text-2xl font-bold"><W t={a} /></span><span className="font-serif text-2xl"><W t={b} /></span><span className="col-span-2 text-lg text-muted">{m}{r && <> · <Link href={`/roots/${r.r}`} className="text-accent underline underline-offset-4">כל ההופעות</Link></>}</span></div>) }; })} />
      <p className="mt-8 max-w-2xl leading-relaxed text-muted">הצורה הראשונה היא עבר (הוא), השנייה עתיד (הוא). בתנ״ך וי״ו לפני עתיד הופכת אותו לרוב לעבר: וַיֹּאמֶר פירושו אמר. כוכבית: צורה שהתנ״ך אינו כותב בניקוד הזה בדיוק.</p>
    </main>
  );
}
