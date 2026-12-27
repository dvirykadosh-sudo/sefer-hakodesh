import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import Drawing from "@/components/play/Drawing";
import { HALLS, MIDDOT24, PLANTS } from "@/data/atlas-art";
import { MICRO } from "@/data/micro";
import { countOf } from "@/lib/count";
const description = "חיות, צמחים, כלי נגינה, מטבעות, בית הכנסת וכתיבת ספר תורה: ציור, שם ופסוק לכל דבר.";
export const metadata: Metadata = { title: "אטלס הציורים", description, openGraph: { title: "אטלס הציורים", description, images: [ogPage("/drawings")] } };
export const dynamic = "force-static";

const hills = (y: number, h: number) => `M0 ${y}${Array.from({ length: 9 }, (_, i) => `Q${i * 100 + 50} ${y - h * (1 + (i % 3) * 0.5)} ${i * 100 + 100} ${y - (i % 2) * h * 0.4}`).join("")}V400H0Z`;
export default function Page() {
  const cards: [string, string, number, { a: string; img?: string; n: string }][] = [...HALLS.map((h): [string, string, number, { a: string; n: string }] => [h.id, h.t, h.l.length, h.l[({ animals: 9, shabbat: 2, synagogue: 0, sofer: 5, instruments: 1, midrash: 3 } as Record<string, number>)[h.id] ?? 0]]), ["plants", "צמחי המקרא", PLANTS.length, PLANTS[4]], ["middot", "עשרים וארבע מידות", MIDDOT24.length, MIDDOT24[3]]];
  return <main className="mx-auto max-w-6xl px-4 py-8">
    <div className="dl no-print" aria-hidden data-layers>
      <svg viewBox="0 0 900 400" preserveAspectRatio="xMidYMax slice" className="dl-1"><defs><linearGradient id="dl-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#16243f" /><stop offset=".6" stopColor="#8a5a52" /><stop offset="1" stopColor="#e2a65c" /></linearGradient></defs><rect width="900" height="400" fill="url(#dl-s)" />{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 197) % 900} cy={(i * 71) % 170} r={i % 4 ? 1.1 : 2} fill="#fff3d0" />)}<circle cx="640" cy="230" r="46" fill="#f7d58b" /></svg>
      <svg viewBox="0 0 900 400" preserveAspectRatio="xMidYMax slice" className="dl-2"><path d={hills(270, 34)} fill="#6d5563" /><path d={hills(300, 26)} fill="#54485a" /></svg>
      <svg viewBox="0 0 900 400" preserveAspectRatio="xMidYMax slice" className="dl-3"><path d="M0 330H60V296H92V330H150V312H210V276H222V262H258V276H270V312H330V296H352V280H398V296H420V318H500V290H512V270H560V290H572V318H650V300H700V330H780V306H820V330H900V400H0Z" fill="#b48a55" />{Array.from({ length: 30 }, (_, i) => <rect key={i} x={14 + i * 30} y={342 + (i % 3) * 14} width="5" height="8" fill="#f9dc92" />)}</svg>
      <svg viewBox="0 0 900 400" preserveAspectRatio="xMidYMax slice" className="dl-4"><path d="M0 372H900V400H0Z" fill="#3d2616" /><path d="M330 372Q390 340 450 366Q510 340 570 372Z" fill="#f4ead2" stroke="#3a2b1d" strokeWidth="2" /><path d="M450 366V350" stroke="#3a2b1d" strokeWidth="2" /><path d="M690 372V316H704V372Z" fill="#fffdf6" /><path d="M697 276Q714 300 697 312Q680 300 697 276Z" fill="#f3b04a" /><path d="M210 372Q190 330 224 318V300H252V318Q286 330 266 372Z" fill="#a05b36" stroke="#3a2b1d" strokeWidth="2" /></svg>
    </div>
    <TopHead t="אטלס הציורים" d={description} />
    <ul className="dr-g mt-8" data-atlas>{cards.map(([id, t, n, x]) => <li key={id}><Link href={`/drawings/${id}`} className="dr-c group block"><Drawing a={x.a} img={x.img} n={x.n} /><h2 className="group-hover:text-accent">{t}</h2><p>{countOf(n, "ציורים")}</p></Link></li>)}</ul>
    <h2 className="mt-14 font-serif text-4xl font-bold">ציורים מיוחדים</h2>
    <ul className="mt-4 grid gap-x-12 border-t border-line sm:grid-cols-2">{[["/drawings/micro", "מיקרוגרפיה", `${countOf(MICRO.length, "ציורים")} שעשויים מאותיות הפסוק`], ["/drawings/tractates", "שערי המסכתות", "שער בסגנון תחריט לכל אחת מן המסכתות"], ["/drawings/frames", "מסגרות פרחים", "כותבים פסוק או ברכה, ומדפיסים"], ["/tehillim/views", "נופי תהילים", "ציור ופסוק זה ליד זה"], ["/gallery", "גלריית הציורים", "כל ציורי הנוף, עם תיאור במילים"], ["/halacha/tefillin", "תפילין וציצית", "צעד אחר צעד"]].map(([h, t, x]) => <li key={h} className="border-b border-line"><Link href={h} className="block py-5 hover:text-accent"><b className="font-serif text-2xl">{t}</b><span className="mt-1 block text-lg text-muted">{x}</span></Link></li>)}</ul>
    <p className="mt-10 max-w-2xl leading-relaxed text-muted">את כל הציורים בדף הזה ציירנו לאתר בקוד. מותר להדפיס אותם לבית ולכיתה.</p>
  </main>;
}
