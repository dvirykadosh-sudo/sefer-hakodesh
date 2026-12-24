"use client";

import Link from "next/link";
import { sifreiReadStore } from "@/lib/sifrei-reading";

/** כמה מן הספר כבר נקרא, ומה היחידה הבאה */
export default function BookProgress({ code, units }: { code: string; units: string[] }) {
  const { pos } = sifreiReadStore.use();
  const done = units.filter((u) => (pos[`${code}/${u}`] ?? 0) >= 85);
  if (!done.length) return null;
  const next = units.find((u) => (pos[`${code}/${u}`] ?? 0) < 85);
  return (
    <div className="mt-5 max-w-md" data-book-progress>
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-label="התקדמות בספר" aria-valuemin={0} aria-valuemax={units.length} aria-valuenow={done.length}>
        <div className="h-full bg-accent" style={{ width: `${(done.length / units.length) * 100}%` }} />
      </div>
      <p className="mt-2 text-sm text-muted">
        נקראו {done.length} מתוך {units.length}. {next ? <Link href={`/sifrei/${code}/${next}`} className="font-semibold text-accent underline underline-offset-4">ליחידה הבאה</Link> : "סיימתם את הספר, חזק חזק ונתחזק."}
      </p>
    </div>
  );
}
