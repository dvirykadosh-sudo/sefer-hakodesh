import Link from "next/link";
import OfflineSaveButton from "@/components/pwa/OfflineSaveButton";
import { getDailyLearning, type DailyItem } from "@/lib/sefaria";
import { studyHref } from "@/lib/refs";
import { disputesOnDaf } from "@/lib/dispute-extras";
import { getAllDisputes } from "@/lib/disputes-server";
import { parseUrlRef } from "@/lib/refs";
import { hebrewDate, parseIso, todayIso } from "@/lib/halacha-days";
import MiniCover from "@/components/ui/MiniCover";
import { readableHalachaRef } from "@/lib/ref-text";
import { within } from "@/lib/within";

const DAILY_LABELS: Record<string, string> = {
  "Parashat Hashavua": "פרשת השבוע",
  "Daily Mishnah": "משנה יומית",
  "Daily Rambam": "רמב״ם יומי",
  "Daily Rambam (3 Chapters)": "רמב״ם — 3 פרקים",
  "Tanakh Yomi": "תנ״ך יומי",
  "Yerushalmi Yomi": "ירושלמי יומי",
  "Halakhah Yomit": "הלכה יומית",
  "Daf a Week": "דף שבועי",
};

function formatHebDate(): string {
  return hebrewDate(parseIso(todayIso())!);
}

export default async function DafYomiCard() {
  let daf: DailyItem | null = null;
  let others: DailyItem[] = [];
  let failed = false;
  let parasha: string | null = null;
  let dafDisputes = 0;
  try {
    const d = await within(getDailyLearning(), 12_000);
    daf = d.dafYomi;
    parasha = d.items.find((i) => i.titleEn === "Parashat Hashavua")?.displayHe ?? null;
    const base = daf?.studyRef ? parseUrlRef(daf.studyRef)?.base : null;
    if (base) dafDisputes = disputesOnDaf(await getAllDisputes().catch(() => []), base).length;
    others = d.items.filter((i) => i.titleEn !== "Daf Yomi" && i.studyRef && DAILY_LABELS[i.titleEn]);
  } catch {
    failed = true;
  }

  return (
    <section className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      <div>
        <p className="text-muted">
          הדף היומי · {formatHebDate()}
          {parasha ? ` · פרשת ${parasha.replace(/^פרשת\s+/, "")}` : ""}
        </p>
        {daf && daf.studyRef ? (
          <>
            <div className="mt-3 flex items-center gap-5">
              <MiniCover urlRef={daf.studyRef} className="!w-20 sm:!w-28" />
              <h2 className="font-serif text-5xl font-bold leading-tight sm:text-7xl">{daf.displayHe}</h2>
            </div>
            <p className="mt-4 max-w-md leading-relaxed text-muted">
              גמרא עם רש״י, תוספות והמפרשים.{" "}
              <span data-daf-time>כ-45 עד 60 דקות לימוד עם רש״י.</span>
              {dafDisputes > 0 && (
                <>
                  {" "}
                  <Link href={studyHref(daf.studyRef)} className="text-accent underline underline-offset-4" data-daf-disputes>
                    {dafDisputes === 1 ? "מחלוקת אחת ממופה" : `${dafDisputes} מחלוקות ממופות`} בדף
                  </Link>
                </>
              )}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={studyHref(daf.studyRef)} className="press rounded-lg bg-accent px-6 py-3 text-lg font-semibold text-bg">
                ללימוד הדף
              </Link>
              <Link href={`${studyHref(daf.studyRef)}?view=daf`} className="press rounded-lg border border-muted/50 bg-surface px-5 py-3 font-medium hover:border-accent hover:text-accent">
                בצורת הדף
              </Link>
              <span data-daf-offline>
                <OfflineSaveButton urlRef={daf.studyRef} />
              </span>
            </div>
          </>
        ) : (
          <>
            <h2 className="mt-3 font-serif text-4xl font-bold">{failed ? "לא הצלחנו לטעון את הדף היומי" : "הדף היומי אינו זמין כרגע"}</h2>
            <p className="mt-3 text-muted">ייתכן שאין חיבור ל-Sefaria. אפשר לרענן את הדף או להתחיל ממסכת ברכות.</p>
            <div className="mt-6 flex gap-3">
              <Link href="/" className="press rounded-lg border border-muted/50 bg-surface px-4 py-2 hover:border-accent">נסו שוב</Link>
              <Link href={studyHref("Berakhot.2a")} className="press rounded-lg bg-accent px-4 py-2 font-semibold text-bg">ברכות ב׳ ע״א</Link>
            </div>
          </>
        )}
      </div>

      {others.length > 0 && (
        <div>
          <h3 className="font-semibold">עוד לימוד יומי</h3>
          <ul className="mt-3 border-t border-line">
            {others.map((o) => (
              <li key={`${o.titleEn}-${o.studyRef}`} className="border-b border-line">
                <Link href={studyHref(o.studyRef!)} className="flex min-h-12 items-center gap-4 py-2 hover:text-accent">
                  <MiniCover urlRef={o.studyRef!} className="!w-8" />
                  <span className="shrink-0 text-muted">{DAILY_LABELS[o.titleEn]}</span>
                  <span className="ms-auto text-end font-serif text-lg">{readableHalachaRef(o.displayHe)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export function DafYomiSkeleton() {
  return (
    <section>
      <div className="shimmer h-5 w-56 rounded" />
      <div className="shimmer mt-5 h-16 w-72 rounded-lg" />
      <div className="shimmer mt-4 h-4 w-80 max-w-full rounded" />
      <div className="shimmer mt-8 h-12 w-40 rounded-lg" />
    </section>
  );
}
