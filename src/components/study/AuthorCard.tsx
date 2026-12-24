"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { AuthorProfile } from "@/lib/sefaria";
import { lifeBar } from "@/lib/study-maps";

type State = { status: "loading" } | { status: "error"; message: string } | { status: "done"; profile: AuthorProfile };
const cache = new Map<string, AuthorProfile>();

export function lifeSpan(p: Pick<AuthorProfile, "birthYear" | "deathYear">): string | null {
  const y = (n: number) => (n < 0 ? `${-n} לפנה״ס` : String(n));
  if (p.birthYear && p.deathYear) return `${y(p.birthYear)}-${y(p.deathYear)}`;
  if (p.deathYear) return `נפטר ${y(p.deathYear)}`;
  if (p.birthYear) return `נולד ${y(p.birthYear)}`;
  return null;
}

/** ציר חיים מוקטן: איפה המחבר עומד בין הגאונים לימינו */
function LifeBar({ p }: { p: AuthorProfile }) {
  const bar = lifeBar(p.birthYear, p.deathYear);
  if (!bar) return null;
  return (
    <div className="mt-2" role="img" aria-label={`על ציר הזמן: ${lifeSpan(p)}`} data-life-bar>
      <div className="relative h-2 rounded-full bg-surface-2">
        <span className="absolute inset-y-0 rounded-full bg-gold" style={{ insetInlineStart: `${bar.start}%`, width: `${bar.width}%` }} />
      </div>
      <div className="mt-0.5 flex justify-between text-[10px] text-muted" aria-hidden>
        <span>800</span>
        <span>1200</span>
        <span>1600</span>
        <span>2000</span>
      </div>
    </div>
  );
}

/** כרטיס מחבר: ביוגרפיה קצרה, שנים ומקומות — מתוך נושאי Sefaria */
export default function AuthorCard({ index, slug, onClose }: { index?: string; slug?: string; onClose?: () => void }) {
  const key = slug ? `slug:${slug}` : `index:${index}`;
  const [state, setState] = useState<State>(() => (cache.has(key) ? { status: "done", profile: cache.get(key)! } : { status: "loading" }));

  useEffect(() => {
    if (cache.has(key)) return;
    let alive = true;
    const q = slug ? `slug=${encodeURIComponent(slug)}` : `index=${encodeURIComponent(index ?? "")}`;
    fetch(`/api/author?${q}`)
      .then(async (r) => {
        const d = (await r.json()) as AuthorProfile & { error?: string };
        if (!r.ok) throw new Error(d.error ?? "הטעינה נכשלה");
        cache.set(key, d);
        if (alive) setState({ status: "done", profile: d });
      })
      .catch((e: Error) => alive && setState({ status: "error", message: e.message }));
    return () => {
      alive = false;
    };
  }, [key, slug, index]);

  return (
    <div className="animate-pop rounded-2xl border border-accent/40 bg-bg p-4 text-sm shadow-lg">
      {state.status === "loading" && (
        <div className="space-y-2">
          <div className="shimmer h-5 w-1/2 rounded" />
          <div className="shimmer h-12 rounded" />
        </div>
      )}
      {state.status === "error" && <p className="text-muted"><Icon name="sad" /> {state.message}</p>}
      {state.status === "done" && (
        <div className="flex gap-3">
          {state.profile.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={state.profile.image} alt="" className="h-16 w-16 shrink-0 rounded-2xl object-cover" loading="lazy" />
          )}
          <div className="min-w-0">
            <p className="font-serif text-lg font-bold">{state.profile.nameHe}</p>
            <p className="text-xs text-muted">
              {[lifeSpan(state.profile), state.profile.birthPlace, state.profile.deathPlace && state.profile.deathPlace !== state.profile.birthPlace ? state.profile.deathPlace : null]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <LifeBar p={state.profile} />
            {state.profile.bioHe && <p className="mt-2 leading-relaxed">{state.profile.bioHe}</p>}
            <div className="mt-2 flex flex-wrap gap-3 text-xs">
              <Link href={`/commentators/${state.profile.slug}`} className="font-semibold text-accent hover:underline">
                דף המפרש ←
              </Link>
              {state.profile.heWiki && (
                <a href={state.profile.heWiki} target="_blank" rel="noreferrer" className="text-muted hover:underline">
                  ויקיפדיה ↗
                </a>
              )}
            </div>
          </div>
        </div>
      )}
      {onClose && (
        <button onClick={onClose} className="mt-2 text-xs text-muted hover:text-ink">
          סגירה
        </button>
      )}
    </div>
  );
}
