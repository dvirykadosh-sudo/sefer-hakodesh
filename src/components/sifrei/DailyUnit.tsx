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
    <Link href={`/sifrei/${u.code}/${u.id}`} className="group block" data-daily-unit>
      <span className="text-sm text-muted">פרק היום</span>
      <span className="mt-1 block font-serif text-3xl font-bold group-hover:text-accent">{u.he}</span>
      <span className="text-lg text-muted">{u.title}</span>
    </Link>
  );
}
