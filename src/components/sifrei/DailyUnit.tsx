import Link from "next/link";
import { getBook, getIndex, unitList } from "@/lib/sifrei";
import { itemOfDay } from "@/lib/extras";

/** ״פרק היום״ — יחידה אחת מספרי הקודש שמתחלפת בכל יום (יציבה לאורך היום) */
export default function DailyUnit() {
  const books = getIndex()?.sections.flatMap((s) => s.books) ?? [];
  const all = books.flatMap((b) => {
    const bk = getBook(b.code);
    return bk ? unitList(bk).map((u) => ({ code: b.code, he: b.he, ...u })) : [];
  });
  const u = itemOfDay(all);
  if (!u) return null;
  return (
    <Link href={`/sifrei/${u.code}/${u.id}`} className="press mt-5 block rounded-2xl border-2 border-line bg-surface px-5 py-4 transition hover:-translate-y-0.5 hover:border-accent" data-daily-unit>
      <span className="text-xs font-semibold text-muted">✦ פרק היום</span>
      <span className="block font-serif text-2xl font-bold text-gold">{u.he} — {u.title}</span>
    </Link>
  );
}
