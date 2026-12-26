import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MemorialSheet, TentCards } from "@/components/print/Forms";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { HOME_PRINTS } from "@/lib/prints";
import { softName } from "@/lib/puzzles";
import { getService } from "@/lib/siddur";
import { localBook, plainText, verseRef } from "@/lib/tanakh-local";
import { stripHtml } from "@/lib/text-utils";

type Props = { params: Promise<{ kind: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => HOME_PRINTS.map((p) => ({ kind: p.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const k = (await params).kind, p = HOME_PRINTS.find((x) => x.id === k);
  return p ? { title: p.t, description: p.x, openGraph: { title: p.t, description: p.x, images: [ogPage("/print")] } } : {};
}
const V = (ref: string) => { const [b, c, v] = ref.split("."); return { x: softName(plainText(localBook(b.replace(/_/g, " "))![Number(c) - 1][Number(v) - 1]).replace(/[\u0591-\u05af\u05bd\u05c0]/g, "")).replace(/\s+/g, " "), ref: verseRef(ref) }; };
/** ברכה מן הסידור: רק נוסח הברכה, בלי ההוראות */
const S = (g: string, p: string, i: number) => softName(stripHtml(getService(g)!.parts.find((x) => x.id === p)!.x[i].replace(/<small>[\s\S]*?<\/small>/g, ""))).replace(/\s+/g, " ").trim();
const FOOD: [string, number][] = [["עוגה ותבשיל דגן", 2], ["יין", 4], ["פרי העץ", 6], ["פרי האדמה", 8], ["כל השאר", 10]];

export default async function PrintPage({ params }: Props) {
  const { kind } = await params, d = HOME_PRINTS.find((x) => x.id === kind);
  if (!d) notFound();
  const nes = V("Proverbs.20.27"), cha = V("Isaiah.62.5");
  const sign = (title: string, lead: string | null, l: string[]) => <section className="tp tp-sign" aria-label={title}><div><h2>{title}</h2>{lead && <p className="sign-l">{lead}</p>}{l.map((r) => { const v = V(r); return <blockquote key={r}>{v.x}<cite>{v.ref}</cite></blockquote>; })}<p className="sign-n">{title === "ברכת העסק" ? "בית העסק" : "משפחת"} <u /></p></div></section>;
  return (
    <main id="tprint" className="mx-auto max-w-5xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/print", label: "להדפסה" }, { label: d.t }]} /><h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">{d.t}</h1><p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{d.x}</p><div className="mt-6 flex flex-wrap gap-3"><PrintButton label="הדפסה" primary /></div>{d.how && <p className="tch-note">{d.how}</p>}{kind === "neshama" && <p><Link href="/remembrance" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">סדר האזכרה, קדיש והשכבה</Link></p>}</div>
      <div className="tpw" data-print-kind={kind}>
        {kind === "bayit" && sign("ברכת הבית", "בזה השער לא יבוא צער, בזאת הדירה לא תבוא צרה, בזאת הדלת לא תבוא בהלה, בזאת המחלקה לא תבוא מחלוקת, בזה המקום תהי ברכה ושלום.", ["Psalms.122.7", "Deuteronomy.28.6", "Numbers.6.24", "Numbers.6.25", "Numbers.6.26"])}
        {kind === "esek" && sign("ברכת העסק", null, ["Deuteronomy.28.8", "Deuteronomy.28.12", "Psalms.90.17", "Proverbs.10.22", "Psalms.128.2"])}
        {kind === "chatan" && <TentCards verse={cha.x.split(" ").slice(-6).join(" ").replace(/׃$/, "")} src={cha.ref} />}
        {kind === "neshama" && <MemorialSheet verse={nes.x} src={nes.ref} />}
        {kind === "pocket" && <section className="tp pock" aria-label="פנקס תפילות">{[
          { n: 7, t: "קריאת שמע", x: [S("weekday-arvit", "the-shema", 4), S("weekday-arvit", "the-shema", 6)] },
          { n: 6, t: "תפילת הדרך", x: [S("assorted-blessings-and-prayers", "traveler-s-prayer", 2)] },
          { n: 5, t: "אחרי האוכל", x: ["בורא נפשות:", S("blessings-on-enjoyments", "text", 12)] },
          { n: 4, t: "לפני האוכל", x: FOOD.map(([w, i]) => `${w}: ${S("blessings-on-enjoyments", "text", i).replace(/^.*העולם, /, "")}`), lead: "ברוך אתה ה׳, אלהינו מלך העולם," },
          { n: 8, t: "לפני תרופה", x: [S("assorted-blessings-and-prayers", "prayer-for-taking-medicine", 2)], foot: "יש בפנקס דברי תפילה. נא לשמור על קדושתו." },
          { n: 1, t: "פנקס תפילות", cover: true, x: ["לכיס, לתיק ולדרך"] },
          { n: 2, t: "כשקמים", x: [S("preparatory-prayers", "modeh-ani", 3), "אישה אומרת: מודה."] },
          { n: 3, t: "אשר יצר", x: [S("preparatory-prayers", "morning-blessings", 4)] },
        ].map((p) => <div key={p.n} className={`pock-p${p.n >= 4 && p.n <= 7 ? " pock-up" : ""}${p.cover ? " pock-0" : ""}`}><h3>{p.t}</h3>{p.lead && <p>{p.lead}</p>}{p.x.map((x) => <p key={x}>{x}</p>)}{p.foot && <small>{p.foot}</small>}{!p.cover && <i>{p.n}</i>}</div>)}<span className="pock-cut" aria-hidden /></section>}
      </div>
    </main>
  );
}
