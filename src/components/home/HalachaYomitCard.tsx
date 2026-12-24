import Link from "next/link";
import { getDailyLearning } from "@/lib/sefaria";
import { readableHalachaRef } from "@/lib/ref-text";
import MiniCover from "@/components/ui/MiniCover";
import { within } from "@/lib/within";

/** "הלכה יומית" בדף הבית — ההלכה של היום + קישור לעמוד המלא (לוח, ימים אחרים) */
export default async function HalachaYomitCard() {
  let item: Awaited<ReturnType<typeof getDailyLearning>>["items"][number] | undefined;
  try {
    item = (await within(getDailyLearning(), 12_000)).items.find((i) => i.titleEn === "Halakhah Yomit");
  } catch {
    item = undefined;
  }
  return (
    <Link href="/halacha" className="group flex gap-4" data-home-halacha>
      {item?.studyRef && <MiniCover urlRef={item.studyRef} />}
      <span className="min-w-0">
      <span className="block text-sm text-muted">הלכה יומית</span>
      <span className="mt-2 block font-serif text-2xl font-bold group-hover:text-accent">{item ? readableHalachaRef(item.displayHe) : "ההלכה של היום"}</span>
      <span className="mt-2 block leading-relaxed text-muted">לקריאת ההלכה של היום ולימים אחרים בלוח.</span>
      </span>
    </Link>
  );
}
