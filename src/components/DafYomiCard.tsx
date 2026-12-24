import Link from "next/link";
import OfflineSaveButton from "@/components/pwa/OfflineSaveButton";
import { getDailyLearning, type DailyItem } from "@/lib/sefaria";
import { studyHref } from "@/lib/refs";
import ConfettiLink from "@/components/fun/ConfettiLink";
import { disputesOnDaf } from "@/lib/dispute-extras";
import { getAllDisputes } from "@/lib/disputes-server";
import { parseUrlRef } from "@/lib/refs";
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
  try {
    return new Intl.DateTimeFormat("he-IL-u-ca-hebrew", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Jerusalem" }).format(new Date());
  } catch {
    return "";
  }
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
    <section className="candy lift relative overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="animate-drift absolute -end-16 -top-16 h-56 w-56 rounded-full bg-sun opacity-40 blur-3xl" />
        <div className="animate-drift absolute -bottom-20 end-1/3 h-48 w-48 rounded-full bg-pink opacity-30 blur-3xl" style={{ ["--dur" as string]: "24s" }} />
        {[
          ["12%", "18%", "0s"],
          ["24%", "70%", "0.6s"],
          ["60%", "12%", "1.2s"],
          ["78%", "40%", "1.8s"],
        ].map(([top, left, delay], i) => (
          <span key={i} className="absolute text-gold" style={{ top, insetInlineEnd: left, animation: `sparkle 2.4s ease-in-out ${delay} infinite` }}>
            ✦
          </span>
        ))}
        <div className="absolute -bottom-10 end-6 select-none font-serif text-[10rem] leading-none text-accent-soft opacity-60">ד״י</div>
      </div>
      <div className="relative">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-sm text-accent">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold" />
          </span>
          <span className="font-medium">הדף היומי</span>
          <span className="opacity-70">
            · {formatHebDate()}
            {parasha ? ` · פרשת ${parasha.replace(/^פרשת\s+/, "")}` : ""}
          </span>
        </div>

        {daf && daf.studyRef ? (
          <>
            <h2 className="text-gradient mt-4 font-serif text-6xl font-bold leading-tight sm:text-7xl">{daf.displayHe}</h2>
            <p className="mt-2 text-muted">
              גמרא עם רש״י, תוספות, המפרשים ומפת המחלוקות של הדף 🕯️
              <span className="ms-1 whitespace-nowrap text-sm" data-daf-time>
                · ⏱ כ-45–60 דקות לימוד (עם רש״י)
              </span>
              {dafDisputes > 0 && (
                <>
                  {" "}
                  ·{" "}
                  <Link href={studyHref(daf.studyRef)} className="font-semibold text-accent underline decoration-dotted underline-offset-4" data-daf-disputes>
                    ⚖️ {dafDisputes === 1 ? "מחלוקת אחת" : `${dafDisputes} מחלוקות`} בדף
                  </Link>
                </>
              )}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ConfettiLink
                href={studyHref(daf.studyRef)}
                className="animate-ring press group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-l from-bavli to-yerushalmi px-7 py-3.5 text-lg font-bold text-white shadow-lg transition hover:scale-[1.03]"
              >
                בואו נלמד את הדף
                <span className="transition-transform group-hover:-translate-x-1">←</span>
              </ConfettiLink>
              <Link href={`${studyHref(daf.studyRef)}?view=daf`} className="press lift inline-flex items-center gap-2 rounded-2xl border-2 border-line bg-surface px-5 py-3 font-medium">
                📜 בצורת הדף
              </Link>
              <span className="self-center" data-daf-offline>
                <OfflineSaveButton urlRef={daf.studyRef} />
              </span>
            </div>
          </>
        ) : (
          <>
            <p className="mt-5 text-5xl">😴</p>
            <h2 className="mt-2 font-serif text-3xl font-bold">{failed ? "לא הצלחנו לטעון את הדף היומי" : "הדף היומי אינו זמין כרגע"}</h2>
            <p className="mt-2 text-muted">ייתכן שאין חיבור ל-Sefaria. אפשר לרענן את הדף או להתחיל ממסכת ברכות.</p>
            <div className="mt-5 flex gap-3">
              <Link href="/" className="press rounded-2xl border-2 border-line px-4 py-2 hover:border-accent">🔄 נסו שוב</Link>
              <Link href={studyHref("Berakhot.2a")} className="press rounded-2xl bg-accent px-4 py-2 font-semibold text-bg">ברכות ב׳ ע״א</Link>
            </div>
          </>
        )}

        {others.length > 0 && (
          <div className="mt-8 border-t border-dashed border-line pt-4">
            <p className="mb-2 text-xs font-medium text-muted">עוד לימוד יומי ✨</p>
            <div className="flex flex-wrap gap-2">
              {others.map((o, i) => (
                <Link
                  key={`${o.titleEn}-${o.studyRef}`}
                  href={studyHref(o.studyRef!)}
                  className="animate-pop press rounded-xl px-3 py-1.5 text-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  style={{ ["--i" as string]: i, background: `color-mix(in oklab, ${["var(--c-tanakh)", "var(--c-mishnah)", "var(--c-yerushalmi)", "var(--c-bavli)"][i % 4]} 14%, var(--surface))` }}
                >
                  <span className="text-muted">{DAILY_LABELS[o.titleEn]}: </span>
                  <span className="font-semibold">{o.displayHe}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function DafYomiSkeleton() {
  return (
    <section className="rounded-3xl border border-line bg-surface p-8">
      <div className="shimmer h-6 w-40 rounded-full" />
      <div className="shimmer mt-5 h-16 w-64 rounded-xl" />
      <div className="shimmer mt-3 h-4 w-80 rounded" />
      <div className="shimmer mt-7 h-14 w-52 rounded-2xl" />
    </section>
  );
}
