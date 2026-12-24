import Link from "next/link";
import { getDailyLearning } from "@/lib/sefaria";
import { within } from "@/lib/within";

/** כרטיס "הלכה יומית" בדף הבית — ההלכה של היום + קישור לעמוד המלא (לוח, ימים אחרים) */
export default async function HalachaYomitCard() {
  let ref: string | null = null;
  try {
    ref = (await within(getDailyLearning(), 12_000)).items.find((i) => i.titleEn === "Halakhah Yomit")?.displayHe ?? null;
  } catch {
    ref = null;
  }
  return (
    <Link href="/halacha" className="press group mb-10 block rounded-3xl border-2 border-line bg-surface px-6 py-5 text-center transition hover:-translate-y-0.5 hover:border-accent hover:shadow-md" data-home-halacha>
      <span className="text-sm font-semibold text-muted">⚖️ הלכה יומית — לכל יום</span>
      <span className="mt-1 block font-serif text-2xl font-bold text-gold">{ref ?? "ההלכה של היום"}</span>
      <span className="mt-2 inline-block font-bold text-accent">לקריאה ולימים אחרים <span className="inline-block transition-transform group-hover:-translate-x-1">←</span></span>
    </Link>
  );
}
