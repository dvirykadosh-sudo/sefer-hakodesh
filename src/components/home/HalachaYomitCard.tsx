import Link from "next/link";
import { getDailyLearning } from "@/lib/sefaria";
import { readableHalachaRef } from "@/lib/ref-text";
import { within } from "@/lib/within";

/** "הלכה יומית" בדף הבית — ההלכה של היום + קישור לעמוד המלא (לוח, ימים אחרים) */
export default async function HalachaYomitCard() {
  let ref: string | null = null;
  try {
    ref = (await within(getDailyLearning(), 12_000)).items.find((i) => i.titleEn === "Halakhah Yomit")?.displayHe ?? null;
  } catch {
    ref = null;
  }
  return (
    <Link href="/halacha" className="group block" data-home-halacha>
      <span className="block text-sm text-muted">הלכה יומית</span>
      <span className="mt-2 block font-serif text-2xl font-bold group-hover:text-accent">{ref ? readableHalachaRef(ref) : "ההלכה של היום"}</span>
      <span className="mt-2 block leading-relaxed text-muted">לקריאת ההלכה של היום ולימים אחרים בלוח.</span>
    </Link>
  );
}
