import Link from "next/link";
import { Suspense } from "react";
import AskSectionView from "./AskSectionView";
import type { AskFeed } from "@/lib/ask-stream";
import type { AskSection } from "@/lib/ask";
import { CORPORA, CORPUS_LABELS, CORPUS_STYLE, type Corpus } from "@/lib/catalog";
import { heRefFromUrl, parseUrlRef, studyHref } from "@/lib/refs";

/** חלק אחד בתשובה, ואחריו הבא בתור. הראשון גדול, והשאר מתחתיו */
export async function Part({ feed, i }: { feed: AskFeed; i: number }) {
  const s = await feed.at(i);
  if (!s) return null;
  return (
    <>
      {i === 1 && <p className="aa-more"><span>עוד מן המקורות</span></p>}
      <div data-main={i === 0 || undefined} className="aa-part"><AskSectionView s={s} /></div>
      <Suspense fallback={<div className="shimmer h-24 rounded-lg" aria-hidden />}>
        <Part feed={feed} i={i + 1} />
      </Suspense>
    </>
  );
}

function refsOf(s: AskSection): string[] {
  switch (s.kind) {
    case "ref": return [s.segment ? `${s.urlRef}.${s.segment}` : s.urlRef];
    case "comments": return [`${s.urlRef}.${s.segment}`];
    case "sources": return s.items.map((x) => x.ref);
    case "topic": return s.topic.sources.flatMap((x) => (x.studyRef ? [x.studyRef] : []));
    case "search": return s.hits.flatMap((x) => (x.studyRef ? [x.studyRef] : []));
    case "disputes": return s.items.map((x) => `${x.ref}.${x.segment}`);
    case "daily": return s.studyRef ? [s.studyRef] : [];
    default: return [];
  }
}

/** סולם המקורות: מן התורה ועד ההלכה, לפי מה שהופיע בתשובה */
export function SourceLadder({ sections }: { sections: AskSection[] }) {
  const by = new Map<string, string[]>();
  for (const r of new Set(sections.flatMap(refsOf))) {
    const b = parseUrlRef(r)?.book;
    if (!b) continue;
    const k = b.corpus === "TANAKH" ? (["Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy"].includes(b.en) ? "TORAH" : "NACH") : b.corpus;
    const l = by.get(k) ?? [];
    if (l.length < 4) by.set(k, [...l, r]);
  }
  const order = ["TORAH", "NACH", ...CORPORA.filter((c) => c !== "TANAKH")];
  const rungs = order.filter((k) => by.has(k));
  if (rungs.length < 2) return null;
  return (
    <section aria-labelledby="ladder-h" className="aa-ladder" data-source-ladder>
      <h2 id="ladder-h">סולם המקורות</h2>
      <ol>
        {rungs.map((k) => (
          <li key={k} style={{ ["--c" as string]: CORPUS_STYLE[(k === "TORAH" || k === "NACH" ? "TANAKH" : k) as Corpus].color }}>
            <b>{k === "TORAH" ? "תורה" : k === "NACH" ? "נביאים וכתובים" : CORPUS_LABELS[k as Corpus]}</b>
            <span>{by.get(k)!.map((r) => <Link key={r} href={studyHref(r)}>{heRefFromUrl(r)}</Link>)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
