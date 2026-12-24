import { diffWords } from "@/lib/versions";
import type { DisputeDTO } from "@/lib/disputes";
import type { SeedDispute } from "@/data/disputes-seed";

const posText = (p: { summary: string; holders: { quote: string }[] }[]) => p.map((x) => [x.summary, ...x.holders.map((h) => h.quote)].join(" "));

/** הצעת תיקון: מה השתנה לעומת המחלוקת שבאתר */
export default function SuggestionDiff({ before, after }: { before: DisputeDTO; after: SeedDispute }) {
  const [a, b] = [posText(before.positions), posText(after.positions)];
  const rows: [string, string, string][] = [
    ["נושא", before.topic, after.topic],
    ["השאלה", before.question, after.question],
    ["נפקא מינה", before.nafkaMina, after.nafkaMina],
    ["להלכה", before.halakha ?? "", after.halakha ?? ""],
    ...Array.from({ length: Math.max(a.length, b.length) }, (_, i): [string, string, string] => [`שיטה ${i + 1}`, a[i] ?? "", b[i] ?? ""]),
  ];
  const changed = rows.filter(([, x, y]) => x.trim() !== y.trim());
  return (
    <section className="mb-6 rounded-xl border border-line bg-surface p-5" data-suggestion-diff>
      <h2 className="font-serif text-2xl font-bold">לפני ואחרי</h2>
      {!changed.length && <p className="mt-1 text-muted">אין שינוי בטקסט. ייתכן שהשתנו רק מראי המקום.</p>}
      <dl className="mt-3 space-y-4">
        {changed.map(([label, x, y]) => (
          <div key={label}>
            <dt className="text-sm font-semibold text-muted">{label}</dt>
            <dd className="mt-1 leading-relaxed">
              {diffWords(x, y, "exact").parts.map((p, i) => p.op === "same" ? <span key={i}>{p.text} </span> : p.op === "del" ? <del key={i} className="bg-[color-mix(in_oklab,var(--c-bavli)_18%,transparent)]">{p.text} </del> : <ins key={i} className="bg-[color-mix(in_oklab,var(--c-mishnah)_22%,transparent)] no-underline">{p.text} </ins>)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted">בקו חוצה: מה שנמחק. ברקע ירוק: מה שנוסף.</p>
    </section>
  );
}
