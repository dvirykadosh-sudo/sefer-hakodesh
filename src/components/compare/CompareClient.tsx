"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useTransition } from "react";
import BookStats from "./BookStats";
import { createLocalStore } from "@/lib/local-store";
import { studyHref } from "@/lib/refs";
import { downloadText } from "@/lib/browser-tools";
import { DIFF_MODES, diffReport, diffWords, type DiffMode, type DiffPart, type SegmentDiff, type VersionInfo, type VersionSegment } from "@/lib/versions";

type View = "inline" | "side";
const prefsStore = createLocalStore<{ mode: DiffMode; onlyChanged: boolean; view: View }>("sefer:compare", { mode: "letters", onlyChanged: false, view: "inline" });

interface Props {
  urlRef: string;
  heRef: string;
  versions: VersionInfo[];
  a: string;
  b: string;
  /** נוסח שלישי, לא חובה. גם הוא מושווה לנוסח א׳ */
  c?: string;
  segA: VersionSegment[];
  segB: VersionSegment[];
  segC?: VersionSegment[];
}

interface Row {
  key: string;
  n: number;
  label: string;
  a?: VersionSegment;
  b?: VersionSegment;
  diff: SegmentDiff | null;
}

const vName = (v: VersionInfo | undefined) => (v ? v.heTitle || v.title : "");

export default function CompareClient({ urlRef, heRef, versions, a, b, c, segA, segB, segC }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const prefs = prefsStore.use();
  const va = versions.find((v) => v.title === a);
  const vb = versions.find((v) => v.title === b);

  const vc = versions.find((v) => v.title === c);
  const diffC = useMemo(() => {
    const m = new Map<string, SegmentDiff>();
    if (!segC) return m;
    const byKey = new Map(segC.map((s) => [s.key, s]));
    for (const s of segA) {
      const o = byKey.get(s.key);
      if (o) m.set(s.key, diffWords(s.html, o.html, prefs.mode));
    }
    return m;
  }, [segA, segC, prefs.mode]);

  const go = (na: string, nb: string, nc: string | undefined = c) => {
    const q = new URLSearchParams({ a: na, b: nb });
    if (nc && nc !== na && nc !== nb) q.set("c", nc);
    start(() => router.push(`/compare/${urlRef}?${q}`, { scroll: false }));
  };

  const rows: Row[] = useMemo(() => {
    const byKey = new Map(segB.map((s) => [s.key, s]));
    const out: Row[] = segA.map((s) => {
      const other = byKey.get(s.key);
      byKey.delete(s.key);
      return { key: s.key, n: s.n, label: s.label, a: s, b: other, diff: other ? diffWords(s.html, other.html, prefs.mode) : null };
    });
    for (const s of byKey.values()) out.push({ key: s.key, n: s.n, label: s.label, b: s, diff: null });
    return out.sort((x, y) => x.n - y.n);
  }, [segA, segB, prefs.mode]);

  const stats = useMemo(() => {
    let changed = 0;
    let del = 0;
    let ins = 0;
    let simSum = 0;
    let simN = 0;
    for (const r of rows) {
      if (!r.diff) {
        changed++;
        continue;
      }
      if (r.diff.changed) changed++;
      simSum += r.diff.similarity;
      simN++;
      for (const p of r.diff.parts) {
        const words = p.text.split(" ").length;
        if (p.op === "del") del += words;
        else if (p.op === "ins") ins += words;
      }
    }
    return { changed, del, ins, similarity: simN ? simSum / simN : 0 };
  }, [rows]);

  const shown = prefs.onlyChanged ? rows.filter((r) => !r.diff || r.diff.changed || diffC.get(r.key)?.changed) : rows;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">השוואת נוסחים</p>
          <h1 className="font-serif text-5xl font-bold">{heRef}</h1>
        </div>
        <span className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              downloadText(
                diffReport(heRef, vName(va), vName(vb), rows.map((r) => ({ label: r.label, diff: r.diff, inA: !!r.a, inB: !!r.b }))),
                `compare-${urlRef}.md`,
              )
            }
            className="press rounded-lg border border-line px-4 py-1.5 text-sm hover:border-accent"
            data-diff-export
          >
            ייצוא ההבדלים
          </button>
          <Link href={studyHref(urlRef)} className="press rounded-lg border border-line px-4 py-1.5 text-sm font-semibold hover:border-accent hover:text-accent">
            חזרה ללימוד ←
          </Link>
        </span>
      </div>

      {/* בחירת מהדורות */}
      <section aria-label="בחירת מהדורות" className="mt-6 grid items-end gap-3 rounded-3xl border border-line bg-surface p-4 sm:grid-cols-[1fr_auto_1fr]">
        <VersionPicker label="נוסח א׳" tone="del" value={a} versions={versions} onChange={(t) => go(t, t === b ? a : b)} info={va} />
        <button
          onClick={() => go(b, a)}
          disabled={pending}
          aria-label="החלפת הנוסחים"
          title="החלפה"
          className="press mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-line text-lg transition hover:border-accent disabled:opacity-50"
        >
          ⇄
        </button>
        <VersionPicker label="נוסח ב׳" tone="ins" value={b} versions={versions} onChange={(t) => go(t === a ? b : a, t)} info={vb} />
      </section>

      {versions.length > 2 && (
        <div className="mt-3 text-sm" data-third-version>
          <label className="flex flex-wrap items-center gap-2">
            נוסח שלישי
            <select value={c ?? ""} onChange={(e) => go(a, b, e.target.value)} className="min-w-0 max-w-full flex-1 rounded-xl border border-line bg-surface px-3 py-2">
              <option value="">בלי</option>
              {versions.filter((v) => v.title !== a && v.title !== b).map((v) => (
                <option key={v.title} value={v.title}>{vName(v)}</option>
              ))}
            </select>
          </label>
        </div>
      )}

      {/* אפשרויות */}
      <section aria-label="אפשרויות השוואה" className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">רמת השוואה:</span>
        <div role="radiogroup" aria-label="רמת השוואה" className="flex flex-wrap gap-1 rounded-2xl bg-surface-2 p-1">
          {DIFF_MODES.map((m) => (
            <button
              key={m.id}
              role="radio"
              aria-checked={prefs.mode === m.id}
              title={m.hint}
              onClick={() => prefsStore.set((p) => ({ ...p, mode: m.id }))}
              className={`rounded-xl px-3 py-1 transition ${prefs.mode === m.id ? "bg-surface font-semibold shadow" : "text-muted hover:text-ink"}`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div role="radiogroup" aria-label="תצוגה" className="flex gap-1 rounded-2xl bg-surface-2 p-1">
          {(
            [
              ["inline", "משולב"],
              ["side", "זה מול זה"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              role="radio"
              aria-checked={prefs.view === id}
              onClick={() => prefsStore.set((p) => ({ ...p, view: id }))}
              className={`rounded-xl px-3 py-1 transition ${prefs.view === id ? "bg-surface font-semibold shadow" : "text-muted hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="flex cursor-pointer items-center gap-2 rounded-2xl px-2 py-1">
          <input type="checkbox" checked={prefs.onlyChanged} onChange={(e) => prefsStore.set((p) => ({ ...p, onlyChanged: e.target.checked }))} className="accent-[var(--accent)]" />
          רק קטעים עם הבדלים
        </label>
      </section>
      <p className="mt-1 text-xs text-muted">{DIFF_MODES.find((m) => m.id === prefs.mode)?.hint}</p>

      {/* סיכום + מפת קטעים */}
      <section aria-label="סיכום" className={`mt-5 rounded-3xl border border-line bg-surface p-4 transition-opacity ${pending ? "opacity-50" : ""}`}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Stat big={`${Math.round(stats.similarity * 100)}%`} small="דמיון ממוצע" />
          <Stat big={`${stats.changed}/${rows.length}`} small="קטעים עם הבדלים" />
          <Stat big={String(stats.del)} small="מילים רק בנוסח א׳" tone="del" />
          <Stat big={String(stats.ins)} small="מילים רק בנוסח ב׳" tone="ins" />
          {pending && (
            <span role="status" className="ms-auto text-sm text-muted">
              טוען מהדורה…
            </span>
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-1" aria-label="מפת הקטעים — לחצו כדי לקפוץ">
          {rows.map((r) => {
            const sim = r.diff ? r.diff.similarity : 0;
            const pct = Math.round(sim * 100);
            return (
              <a
                key={r.key}
                href={`#v-${r.n}`}
                aria-label={`קטע ${r.label} — ${r.diff ? `${pct}% דומה` : "חסר באחד הנוסחים"}`}
                title={`קטע ${r.label} · ${r.diff ? `${pct}%` : "חסר"}`}
                className="h-5 w-5 rounded-md border border-line transition"
                style={{
                  background: !r.diff ? "var(--c-bavli)" : !r.diff.changed ? "var(--surface-2)" : `color-mix(in oklab, var(--c-yerushalmi) ${Math.round(25 + (1 - sim) * 75)}%, var(--surface))`,
                }}
              />
            );
          })}
        </div>
        <p className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted">
          <span>
            מקרא: <del className="diff-del">רק בנוסח א׳</del> <ins className="diff-ins">רק בנוסח ב׳</ins>
          </span>
          <span>המילים המשותפות מוצגות כפי שהן בנוסח א׳.</span>
        </p>
      </section>

      {/* הקטעים */}
      <ol className={`mt-6 space-y-3 transition-opacity ${pending ? "opacity-50" : ""}`}>
        {shown.length === 0 && <li className="rounded-3xl border border-line p-8 text-center text-muted">אין הבדלים ברמת ההשוואה הזו — הנוסחים זהים.</li>}
        {!prefs.onlyChanged && stats.changed === 0 && rows.length > 0 && <li className="rounded-2xl border border-line bg-surface p-6 text-lg" data-identical><b>שני הנוסחים זהים ברמת ההשוואה הזו.</b> <span className="text-muted">כדי לראות הבדלי ניקוד, טעמים או כתיב, בחרו למעלה רמת השוואה מדויקת יותר.</span></li>}
        {shown.map((r) => (
          <li key={r.key} id={`v-${r.n}`} className="scroll-mt-20 rounded-3xl border border-line bg-surface p-4">
            <div className="mb-2 flex items-center justify-between gap-3 text-xs text-muted">
              <span className="flex items-center gap-2">
                <span className="flex h-7 min-w-7 items-center justify-center rounded-lg bg-surface-2 px-1.5 font-serif text-sm text-ink">{r.label}</span>
                {r.diff ? (r.diff.changed ? `${Math.round(r.diff.similarity * 100)}% דומה` : "✓ זהה") : !r.a ? "חסר בנוסח א׳" : "חסר בנוסח ב׳"}
              </span>
              <Link href={studyHref(r.n > 1 ? `${urlRef}.${r.n}` : urlRef)} className="hover:text-accent">
                ללימוד הקטע ←
              </Link>
            </div>
            {r.diff && prefs.view === "inline" && (
              <p className="text-source leading-[2.1]">
                <Parts parts={r.diff.parts} />
              </p>
            )}
            {(!r.diff || prefs.view === "side") && (
              <div className="grid gap-3 md:grid-cols-2">
                <Side title={vName(va)} tone="del" parts={r.diff?.parts.filter((p) => p.op !== "ins")} fallback={r.a?.html} />
                <Side title={vName(vb)} tone="ins" parts={r.diff ? sideB(r.diff.parts) : undefined} fallback={r.b?.html} />
              </div>
            )}
            {vc && (
              <div className="mt-3 border-t border-line pt-3" data-row-c>
                <p className="mb-1 text-xs text-muted">
                  נוסח ג׳, {vName(vc)}: {diffC.has(r.key) ? (diffC.get(r.key)!.changed ? `${Math.round(diffC.get(r.key)!.similarity * 100)}% דומה לנוסח א׳` : "זהה לנוסח א׳") : "הקטע חסר"}
                </p>
                {diffC.get(r.key)?.changed && (
                  <p className="text-source leading-[2.1]">
                    <Parts parts={diffC.get(r.key)!.parts} />
                  </p>
                )}
              </div>
            )}
          </li>
        ))}
      </ol>

      <BookStats key={`${a}|${b}`} urlRef={urlRef} a={a} b={b} mode={prefs.mode} />

      <p className="mt-8 text-center text-xs text-muted">
        הטקסטים נטענים חי מ-Sefaria. מהדורות בזכויות יוצרים אינן מוצגות. ההשוואה אוטומטית (מילה מול מילה) ואינה מחליפה עיון בחילופי הנוסח.
      </p>
    </main>
  );
}

/** בצד של נוסח ב׳ מציגים את המילים המשותפות + התוספות (בלי המחיקות) */
function sideB(parts: DiffPart[]): DiffPart[] {
  return parts.filter((p) => p.op !== "del").map((p) => (p.op === "same" ? { op: "same", text: p.textB ?? "" } : p));
}

function Parts({ parts }: { parts: DiffPart[] }) {
  return (
    <>
      {parts.map((p, i) =>
        !p.text ? null : p.op === "same" ? (
          <span key={i}>{p.text} </span>
        ) : p.op === "del" ? (
          <span key={i}>
            <del className="diff-del">{p.text}</del>{" "}
          </span>
        ) : (
          <span key={i}>
            <ins className="diff-ins">{p.text}</ins>{" "}
          </span>
        ),
      )}
    </>
  );
}

function Side({ title, tone, parts, fallback }: { title: string; tone: "del" | "ins"; parts?: DiffPart[]; fallback?: string }) {
  return (
    <div className={`rounded-e-lg border-s-4 bg-bg/60 p-3 ${tone === "del" ? "border-[var(--diff-del)]" : "border-[var(--diff-ins)]"}`}>
      <p className="mb-1 truncate text-xs text-muted">{title}</p>
      {parts ? (
        <p className="text-source leading-[2.1]">
          <Parts parts={parts} />
        </p>
      ) : fallback ? (
        <p className="text-source sefaria-html leading-[2.1]" dangerouslySetInnerHTML={{ __html: fallback }} />
      ) : (
        <p className="text-sm text-muted">— הקטע אינו קיים במהדורה זו —</p>
      )}
    </div>
  );
}

function Stat({ big, small, tone }: { big: string; small: string; tone?: "del" | "ins" }) {
  return (
    <div>
      <p className={`font-serif text-2xl font-bold ${tone === "del" ? "text-[var(--diff-del)]" : tone === "ins" ? "text-[var(--diff-ins)]" : ""}`}>{big}</p>
      <p className="text-xs text-muted">{small}</p>
    </div>
  );
}

function VersionPicker({
  label,
  tone,
  value,
  versions,
  onChange,
  info,
}: {
  label: string;
  tone: "del" | "ins";
  value: string;
  versions: VersionInfo[];
  onChange: (t: string) => void;
  info?: VersionInfo;
}) {
  return (
    <div className="min-w-0">
      <label className="block text-sm">
        <span className={`mb-1 inline-block rounded-lg px-2 text-xs font-semibold ${tone === "del" ? "diff-del-chip" : "diff-ins-chip"}`}>{label}</span>
        <select value={value} onChange={(e) => onChange(e.target.value)} className="block w-full rounded-xl border border-line bg-bg px-3 py-2">
          {versions.map((v) => (
            <option key={v.title} value={v.title}>
              {vName(v)}
            </option>
          ))}
        </select>
      </label>
      {info && (
        <p className="mt-1 truncate text-xs text-muted">
          {info.heTitle && (
            <>
              <bdi dir="ltr">{info.title}</bdi>
              {info.license && " · "}
            </>
          )}
          {info.license && <span>רישיון: <bdi>{info.license}</bdi></span>}
          {info.source && /^https?:\/\//.test(info.source) && (
            <>
              {" · "}
              <a href={info.source} target="_blank" rel="noopener noreferrer" className="underline hover:text-accent">
                מקור המהדורה
              </a>
            </>
          )}
        </p>
      )}
    </div>
  );
}
