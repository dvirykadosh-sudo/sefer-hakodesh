"use client";

import { useEffect, useState } from "react";
import { diffWords, type DiffPart } from "@/lib/versions";

type V = { title: string; heTitle: string; html: string };

/** נוסח הפירוש במהדורות השונות, וההבדלים מהמהדורה הראשונה */
export default function CommentVersions({ refEn }: { refEn: string }) {
  const [v, setV] = useState<V[] | "loading" | "error">("loading");
  useEffect(() => {
    let on = true;
    fetch(`/api/comment-versions?ref=${encodeURIComponent(refEn)}`)
      .then(async (r) => (r.ok ? ((await r.json()) as { versions: V[] }).versions : Promise.reject()))
      .then((x) => on && setV(x), () => on && setV("error"));
    return () => { on = false; };
  }, [refEn]);
  if (v === "loading") return <div className="shimmer mt-2 h-12 rounded-lg" role="status" aria-label="טוען גרסאות" />;
  if (v === "error") return <p role="alert" className="mt-2 text-sm">הגרסאות לא נטענו. סגרו ופתחו שוב כדי לנסות.</p>;
  if (v.length < 2) return <p className="mt-2 text-sm text-muted">לפירוש הזה יש ב-Sefaria מהדורה פתוחה אחת בלבד.</p>;
  return (
    <div className="mt-2 space-y-3 rounded-e-lg border-s-4 border-line bg-bg p-3 text-sm" data-comment-versions>
      {v.map((x, i) => {
        const d = i ? diffWords(v[0].html, x.html, "letters") : null;
        return (
          <div key={x.title}>
            <h3 className="text-xs font-semibold text-muted"><bdi>{x.heTitle || x.title}</bdi>{d && (d.changed ? `, ${Math.round(d.similarity * 100)}% דמיון לראשונה` : ", זהה לראשונה")}</h3>
            {!d ? <p className="sefaria-html" dangerouslySetInnerHTML={{ __html: x.html }} /> : d.changed && <p>{d.parts.map((p: DiffPart, k) => (p.op === "same" ? <span key={k}>{p.text} </span> : p.op === "del" ? <del key={k} className="diff-del">{p.text} </del> : <ins key={k} className="diff-ins">{p.text} </ins>))}</p>}
          </div>
        );
      })}
    </div>
  );
}
