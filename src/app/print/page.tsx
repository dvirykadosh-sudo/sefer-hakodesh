import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { HOME_PRINTS } from "@/lib/prints";
import { PRINTS } from "@/lib/teach-prints";

const description = "כל מה שאפשר להדפיס מהאתר, במקום אחד: לבית, לשבת, לכיתה ולזיכרון.";
export const metadata: Metadata = { title: "בית הדפוס", description, openGraph: { title: "בית הדפוס", description, images: [ogPage("/print")] } };
const MORE: [string, string, string][] = [["/alon", "עלון שבת מאויר", "חמש גרסאות לפי גיל, שלוש ערכות עיצוב"], ["/alon/fold", "עלון מקופל לשלושה", "דף אחד משני צדדים"], ["/invite", "הזמנות ומודעות", "סיום, בר מצווה, שיעור וזמני תפילה"], ["/verse-cards", "פתקים וסימניות", "פסוק ומילה אישית"], ["/calendar/wall", "לוח שנה לקיר", "שנים עשר חודשים עם ציורים"], ["/disputes/paper", "עיתון מחלוקת השבוע", "עמוד אחד לשולחן"], ["/sheet", "דף מקורות", "אוספים מקורות ומדפיסים"], ["/booklet", "חוברת עבודה לחומש", "גם עם סימני חיתוך לבית דפוס"], ["/sifrei/pdf", "ספרי העיון להורדה", "קובצי PDF"]];
export default function PrintHub() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8"><TopHead t="בית הדפוס" d={description} scene="desk" />
      <h2 className="mt-12 font-serif text-3xl font-bold">לבית ולמשפחה</h2><ul className="tcards">{HOME_PRINTS.map((p) => <li key={p.id}><Link href={`/print/${p.id}`}><figure>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/teach/h-${p.id}.webp`} alt="" loading="lazy" width={283} height={400} /></figure><b>{p.t}</b><span>{p.x}</span></Link></li>)}</ul>
      <h2 className="mt-14 font-serif text-3xl font-bold">לכיתה ולילדים</h2><ul className="tcards">{PRINTS.map((p) => <li key={p.id}><Link href={`/teach/print/${p.id}`}><figure>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/teach/${p.id}.webp`} alt="" loading="lazy" width={283} height={400} /></figure><b>{p.t}</b><span>{p.x}</span></Link></li>)}</ul>
      <h2 className="mt-14 font-serif text-3xl font-bold">עוד מהאתר</h2><ul className="mt-4 grid gap-x-12 md:grid-cols-2">{MORE.map(([h, t, x]) => <li key={h} className="border-b border-line"><Link href={h} className="group block py-4"><b className="font-serif text-2xl group-hover:text-accent">{t}</b><span className="block text-muted">{x}</span></Link></li>)}</ul>
      <h2 className="mt-14 font-serif text-3xl font-bold">פרק באותיות גדולות או כמגילה</h2><form action="/print/text/Psalms.23" className="mt-4 flex flex-wrap items-end gap-3"><p className="w-full text-lg text-muted">בכל דף לימוד, בתפריט ״עוד״, יש הדפסה גדולה והדפסת מגילה. לדוגמה, תהילים פרק כ״ג:</p><button className="btn btn-2" name="k" value="large">באותיות גדולות</button><button className="btn btn-2" name="k" value="scroll">כמגילה</button></form>
    </main>
  );
}
