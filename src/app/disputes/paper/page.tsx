import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PrintButton from "@/components/ui/PrintButton";
import { hebrewDateParts } from "@/lib/lashon";
import { getAllDisputes } from "@/lib/disputes-server";
import { disputeOfWeek } from "@/lib/dispute-extras";
import { disputeScenes } from "@/data/dispute-scenes";
import { guideFor } from "@/data/dispute-guides";
import { positionColor } from "@/lib/disputes";

export const metadata: Metadata = { openGraph: { images: [ogPage("/disputes/paper")] }, title: "מחלוקת השבוע", description: "מחלוקת אחת בכל שבוע, בעמוד שער של עיתון. אפשר להדפיס ולהביא לשולחן השבת." };
export const dynamic = "force-dynamic";

export default async function DisputePaper() {
  const all = await getAllDisputes(), d = disputeOfWeek(all);
  if (!d) notFound();
  const g = guideFor(d.topic), i = all.findIndex((x) => x.id === d.id), more = [1, 2, 3].map((k) => all[(i + k * 7) % all.length]).filter((x, k, l) => x && x.id !== d.id && l.findIndex((y) => y.id === x.id) === k);
  return (
    <main className="mx-auto max-w-5xl px-4 pb-16 pt-6">
      <div className="no-print flex items-center justify-between gap-3"><Breadcrumbs items={[{ href: "/disputes", label: "מפת המחלוקות" }, { label: "מחלוקת השבוע" }]} /><PrintButton /></div>
      <article className="np" data-newspaper>
        <div className="np-h"><span>דף אחד לשבוע</span><p className="np-t">מחלוקת לשם שמים</p><span>{hebrewDateParts(new Date())?.text}</span></div>
        <h1>{d.topic}</h1>
        <p className="np-d">{d.question}</p>
        <div className="np-g">
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/scenes/${disputeScenes(d.topic)[0]}.webp`} alt="" width={1600} height={900} />
            <figcaption>{d.heRef}{d.anchorText ? `: ״${d.anchorText}״` : ""}</figcaption>
          </figure>
          {d.positions.map((p, k) => <section key={p.id} style={{ borderColor: positionColor(k) }}><h2>{p.holders.map((h) => h.nameHe).join(", ")}</h2><p>{p.summary}</p></section>)}
        </div>
        <div className="np-b">
          {d.nafkaMina && <section><h2>ומה ההבדל?</h2><p>{d.nafkaMina}</p></section>}
          {g && <section><h2>שאלה לשולחן</h2><p>{g.ask}</p></section>}
          {d.halakha && <section><h2>להלכה</h2><p>{d.halakha}</p><p className="np-s">למעשה שואלים רב.</p></section>}
          <section className="no-print"><h2>עוד מן הגיליונות</h2><ul>{more.map((x) => <li key={x.id}><Link href={`/disputes/${encodeURIComponent(x.id)}`}>{x.topic}</Link></li>)}</ul></section>
        </div>
        <p className="np-f no-print"><Link href={`/disputes/${encodeURIComponent(d.id)}`}>לדף המלא של המחלוקת, עם הלשון והמקורות</Link></p>
      </article>
    </main>
  );
}
