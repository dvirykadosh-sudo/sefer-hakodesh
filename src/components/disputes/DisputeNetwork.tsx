import Link from "next/link";
import { networkLayout } from "@/lib/dispute-extras";
import type { DisputeDTO } from "@/lib/disputes";

/** גרף רשת: מפרשים כצמתים, מחלוקות (אדום) והסכמות (ירוק) כקשתות — SVG סטטי, עם טבלה נגישה בצדו */
export default function DisputeNetwork({ all }: { all: DisputeDTO[] }) {
  const { nodes, edges } = networkLayout(all, 14, 560);
  if (nodes.length < 3) return null;
  const by = new Map(nodes.map((n) => [n.slug, n]));
  const max = Math.max(1, ...edges.map((e) => Math.max(e.disagree, e.agree)));
  return (
    <section aria-labelledby="net" className="mt-10" data-network>
      <h2 id="net" className="font-serif text-2xl font-bold">
        🕸️ רשת המפרשים
      </h2>
      <p className="mt-1 text-sm text-muted">
        כל צומת הוא מפרש (גודלו — מספר המחלוקות שלו). קו <span className="font-semibold text-[var(--net-bad)]">אדום</span> — חולקים זה על זה; קו <span className="font-semibold text-[var(--net-ok)]">ירוק</span> — באותה שיטה. עובי הקו — מספר המחלוקות.
      </p>
      <div className="mt-3 overflow-x-auto rounded-3xl border border-line bg-surface p-2">
        <svg viewBox="0 0 560 560" role="group" aria-label="גרף רשת של מפרשים: קווים אדומים למחלוקות וירוקים להסכמות" className="mx-auto h-auto w-full max-w-[560px]">
          {edges.map((e) => {
            const a = by.get(e.a)!;
            const b = by.get(e.b)!;
            return (
              <g key={`${e.a}|${e.b}`}>
                {e.agree > 0 && <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--net-ok)" strokeWidth={1 + (3 * e.agree) / max} opacity={0.55} />}
                {e.disagree > 0 && <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--net-bad)" strokeWidth={1 + (3 * e.disagree) / max} opacity={0.6} strokeDasharray={e.agree > 0 ? "6 4" : undefined} />}
              </g>
            );
          })}
          {nodes.map((n) => (
            <g key={n.slug}>
              <Link href={`/commentators/${encodeURIComponent(n.slug)}`}>
                <circle cx={n.x} cy={n.y} r={9 + Math.min(14, n.disputes)} fill="var(--surface)" stroke="var(--gold)" strokeWidth={2} />
                <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink)">
                  {n.disputes}
                </text>
                <text x={n.x} y={n.y + (n.y < 280 ? -(20 + Math.min(14, n.disputes)) : 28 + Math.min(14, n.disputes))} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--ink)">
                  {n.nameHe}
                </text>
              </Link>
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}
