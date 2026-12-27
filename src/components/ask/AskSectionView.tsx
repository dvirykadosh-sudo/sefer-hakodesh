import Link from "next/link";
import Icon from "@/components/ui/Icon";
import type { AskSection } from "@/lib/ask";
import { heRefFromUrl, studyHref, toHebrewNumeral } from "@/lib/refs";
import { sefariaSiteUrl } from "@/lib/text-utils";
import { posHe } from "@/lib/grammar";
import MiniCover from "@/components/ui/MiniCover";
import FullDispute from "./FullDispute";
import KnowView from "./KnowView";
import { HitWideContext } from "../search/HitContext";
import { SheetHandle } from "./AskPlus";

const studyLink = (urlRef: string, segment?: number | null) => studyHref(segment ? `${urlRef}.${segment}` : urlRef);

export default function AskSectionView({ s }: { s: AskSection }) {
  return (
    <div className="scroll-mt-24 outline-none" data-ask-section={s.kind} tabIndex={-1}>
      <Section s={s} />
      <p className="no-print mt-1 px-2 text-xs text-muted" data-ask-why>
        למה זה כאן: {whyShown(s)}
      </p>
    </div>
  );
}

/** הסבר קצר למה החלק הופיע בתשובה */
function whyShown(s: AskSection): string {
  switch (s.kind) {
    case "ref":
      return `זיהינו בשאלה מראה מקום (${s.heRef}).`;
    case "comments":
      return `זיהינו שם מפרש (${s.commentators.join(", ")}) יחד עם מראה מקום.`;
    case "disputes":
      return "המחלוקות קשורות למקום, לנושא או למפרשים שבשאלה.";
    case "commentator":
      return `זיהינו בשאלה את ${s.he}.`;
    case "topic":
      return "מילה בשאלה תואמת נושא באינדקס הנושאים של Sefaria.";
    case "search":
      return s.exact ? "שאלתם איפה כתוב — חיפשנו את הביטוי המדויק." : "חיפוש מילות התוכן שבשאלה בכל הספרייה.";
    case "sources":
      return "רשימת מקורות שמתאימה לנושא או למועד שבשאלה.";
    case "word":
      return "מילה בשאלה נמצאה במילונים.";
    case "daily":
      return "ביקשתם לימוד יומי.";
    case "know":
      return "השאלה מתאימה לערך במאגר המושגים והטעמים של האתר.";
    case "fact":
      return "השאלה מבקשת עובדה (תאריך, מחבר, מספר, הגדרה וכדומה).";
  }
}

function Card({ title, icon, children, more }: { title: string; icon: string; children: React.ReactNode; more?: React.ReactNode }) {
  return (
    <section className="aa-s flow-root">
      <h2 className="aa-h">
        <Icon name={icon} />
        <span className="min-w-0 flex-1">{title}</span>
        <SheetHandle title={title} />
      </h2>
      {children}
      {more && <div className="mt-3 text-sm font-semibold text-accent">{more}</div>}
    </section>
  );
}

function Section({ s }: { s: AskSection }) {
  switch (s.kind) {
    case "ref":
      return (
        <Card title={s.segment ? `${s.heRef}, ${s.noun} ${toHebrewNumeral(s.segment, false)}` : s.heRef} icon="📜" more={<Link href={studyLink(s.urlRef, s.segment)}>ללימוד {s.heRef} עם המפרשים ←</Link>}>
          <MiniCover urlRef={s.urlRef} className="float-end mb-4 ms-5 hidden !w-20 sm:block" />
          <div className="aa-klaf space-y-2">
            {s.segments.map((x) => (
              <p key={x.n} className="text-source sefaria-html text-lg">
                <span className="me-2 rounded-lg bg-surface-2 px-2 py-0.5 align-middle font-sans text-xs text-muted">{x.label}</span>
                <span dangerouslySetInnerHTML={{ __html: x.html }} />
              </p>
            ))}
          </div>
          {!s.segment && s.total > s.segments.length && <p className="mt-2 text-xs text-muted">ועוד {s.total - s.segments.length} קטעים…</p>}
        </Card>
      );
    case "comments":
      return (
        <Card title={`${s.commentators.join(" ו")} על ${s.heRef}${s.segment ? `, ${s.noun} ${toHebrewNumeral(s.segment, false)}` : ""}`} icon="✒️" more={<Link href={studyLink(s.urlRef, s.segment)}>לכל המפרשים על הקטע ←</Link>}>
          {s.comments.length ? (
            <div className="space-y-3">
              {s.comments.map((c, i) => (
                <div key={i} className="border-s-2 border-gold/50 ps-3">
                  <p className="text-xs font-semibold text-gold">
                    {c.commentator}
                    {s.many && c.n && <Link href={studyLink(s.urlRef, c.n)} className="ms-2 font-normal text-muted hover:underline">{s.noun} {toHebrewNumeral(c.n, false)}</Link>}
                  </p>
                  {c.dibur && <p className="font-serif font-bold">{c.dibur}</p>}
                  <div className="aa-klaf aa-klaf-s font-rashi sefaria-html leading-relaxed" dangerouslySetInnerHTML={{ __html: c.html }} />
                  <a href={sefariaSiteUrl(c.sourceRef)} target="_blank" rel="noreferrer" className="text-[11px] text-muted hover:underline">
                    {c.sourceHeRef || c.sourceRef}
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted">ל{s.commentators.join(" ול")} אין פירוש כאן ב-Sefaria ({s.noun} {toHebrewNumeral(s.segment, false)}). נסו {s.noun} סמוך.</p>
          )}
        </Card>
      );
    case "disputes":
      return (
        <Card title={s.title} icon="⚖️" more={<Link href="/disputes">לכל מפת המחלוקות ←</Link>}>
          <ul className="space-y-4">
            {s.items.map((d) => (
              <li key={d.id}>
                <Link href={studyHref(`${d.ref}.${d.segment}`)} className="group block">
                  <p className="text-xs text-muted">{d.heRef}</p>
                  <p className="font-serif text-lg font-bold group-hover:">{d.topic}</p>
                  <p className="text-sm text-muted">{d.question}</p>
                </Link>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {d.positions.map((p, i) => (
                    <div key={i} className="rounded-e-lg border border-line bg-surface-2 p-3 text-sm" style={{ borderInlineStartWidth: 3, borderInlineStartColor: `var(--pos-${"abcd"[i % 4]})` }}>
                      <p className="font-semibold">{p.holders.join(", ")}</p>
                      <p className="mt-1 text-ink/85">{p.summary}</p>
                    </div>
                  ))}
                </div>
                {d.halakha && <p className="mt-2 text-sm"><b className="text-gold">להלכה:</b> {d.halakha}</p>}
                {d.full && <FullDispute dispute={d.full} />}
              </li>
            ))}
          </ul>
        </Card>
      );
    case "commentator":
      return (
        <Card title={s.he} icon="🕰️" more={s.href ? <Link href={s.href}>לדף המפרש ←</Link> : null}>
          <p className="text-sm text-muted">
            {s.era}
            {s.years ? ` · ${s.years}` : ""} · {s.disputes} מחלוקות ממופות
          </p>
          {s.bio && <p className={`mt-2 leading-relaxed ${s.bio.length > 160 ? "aa-cap" : ""}`}>{s.bio}</p>}
          <p className="mt-2 text-[11px] text-muted">הביוגרפיה מ-Sefaria</p>
        </Card>
      );
    case "topic":
      return (
        <Card
          title={s.topic.titleHe}
          icon="📚"
          more={
            <a href={`https://www.sefaria.org/topics/${encodeURIComponent(s.topic.slug)}`} target="_blank" rel="noreferrer">
              {s.topic.numSources} מקורות על הנושא ב-Sefaria ←
            </a>
          }
        >
          {s.topic.period && <p className="text-sm text-muted">{s.topic.period}</p>}
          {s.topic.description && <p className={`mt-1 leading-relaxed ${s.topic.description.length > 160 ? "aa-cap" : ""}`}>{s.topic.description}</p>}
          {s.topic.sources.length > 0 && (
            <>
              <p className="mt-4 text-sm font-semibold text-gold">מקורות מרכזיים</p>
              <ul className="mt-1 space-y-1.5 text-sm">
                {s.topic.sources.map((src) => (
                  <li key={src.ref}>
                    {src.studyRef ? (
                      <Link href={studyHref(src.studyRef)} className="font-semibold hover:text-gold">
                        {heRefFromUrl(src.studyRef)}
                      </Link>
                    ) : (
                      <a href={sefariaSiteUrl(src.ref)} target="_blank" rel="noreferrer" className="font-semibold hover:text-gold" dir="auto">
                        {src.ref}
                      </a>
                    )}
                    {src.title && <span className="text-muted"> — {src.title}</span>}
                    {src.html && <div className="aa-klaf aa-klaf-s text-source sefaria-html mt-1 line-clamp-4 text-base" dangerouslySetInnerHTML={{ __html: src.html }} />}
                  </li>
                ))}
              </ul>
            </>
          )}
          {s.topic.related?.length > 0 && (
            <p className="mt-4 flex flex-wrap items-center gap-2 text-sm" data-topic-related>
              <span className="text-muted">מושגים קשורים:</span>
              {s.topic.related.map((r) => (
                <Link key={r.slug} href={`/ask?q=${encodeURIComponent(r.he)}`} className="rounded-lg border border-line px-3 py-1 hover:border-accent">{r.he}</Link>
              ))}
            </p>
          )}
        </Card>
      );
    case "fact":
      return (
        <Card title={s.title} icon="bulb" more={s.href ? <Link href={s.href}>{s.hrefLabel ?? "עוד ←"}</Link> : undefined}>
          <dl className="space-y-1.5">
            {s.rows.map((r) => (
              <div key={r.label} className="flex flex-wrap items-baseline gap-x-3">
                <dt className="text-sm text-muted">{r.label}:</dt>
                <dd className="font-serif text-xl font-bold">{r.value}</dd>
              </div>
            ))}
          </dl>
          {s.note && <p className="mt-2 text-xs text-muted">{s.note}</p>}
        </Card>
      );
    case "daily":
      return (
        <Card title={s.label} icon="🗓️" more={s.studyRef ? <Link href={studyHref(s.studyRef)}>ללימוד {s.display} ←</Link> : <a href={s.url} target="_blank" rel="noreferrer">ב-Sefaria ←</a>}>
          <p className="font-serif text-2xl font-bold">{s.display}</p>
          <p className="mt-1 text-xs text-muted">לפי לוח הלימוד של Sefaria להיום</p>
        </Card>
      );
    case "word":
      return (
        <Card title={`המילה "${s.word}" במילונים`} icon="🔤">
          <ul className="space-y-3">
            {s.entries.map((e, i) => (
              <li key={i}>
                <p>
                  <b className="font-serif text-lg">{e.headword}</b> <span className="text-xs text-muted">{[posHe(e.morphology), e.lexicon].filter(Boolean).join(" · ")}</span>
                </p>
                <p className="text-sm leading-relaxed" dir="auto">{e.definitions.slice(0, 3).join(" · ")}</p>
              </li>
            ))}
          </ul>
        </Card>
      );
    case "sources":
      return (
        <Card title={s.title} icon="📚">
          <ol className="space-y-2">
            {s.items.map((it, i) => (
              <li key={i} className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-serif text-gold">{toHebrewNumeral(i + 1, false)}.</span>
                <Link href={studyHref(it.ref)} className="font-semibold hover:text-gold hover:underline">
                  {it.heRef}
                </Link>
                <span className="text-sm text-muted">— {it.label}</span>
              </li>
            ))}
          </ol>
          {s.note && <p className="mt-2 text-xs text-muted">{s.note}</p>}
        </Card>
      );
    case "know":
      return <Card title={s.know.t} icon="📖"><KnowView k={s.know} /></Card>;
    case "search":
      return (
        <Card title={s.exact ? `איפה כתוב "${s.query}"` : `"${s.query}" בספרייה`} icon="🔎" more={<Link href={`/search?q=${encodeURIComponent(s.query)}${s.exact ? "&exact=1" : ""}`}>לכל {s.total.toLocaleString("he-IL")} התוצאות ←</Link>}>
          <ul className="space-y-3">
            {s.hits.map((h) => (
              <li key={h.ref}>
                {h.studyRef ? (
                  <Link href={studyHref(h.studyRef)} className="text-sm font-semibold hover:text-gold">
                    {h.heRef}
                  </Link>
                ) : (
                  <a href={h.sefariaUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold hover:text-gold">
                    {h.heRef}
                  </a>
                )}
                {h.snippet && <p className="search-snippet mt-1 font-serif leading-relaxed" dangerouslySetInnerHTML={{ __html: h.snippet }} />}
                {h.studyRef && <div className="no-print mt-1 text-sm"><HitWideContext studyRef={h.studyRef} /></div>}
              </li>
            ))}
          </ul>
        </Card>
      );
  }
}
