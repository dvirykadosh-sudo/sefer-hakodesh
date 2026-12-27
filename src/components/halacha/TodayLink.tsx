"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { addDays, todayIso } from "@/lib/halacha-days";

/** קישור להלכה של היום בספר השנתי. בלי תאריך מתאים מוביל להלכה היומית הרגילה */
export default function TodayLink({ months }: { months: [id: string, first: string, days: number][] }) {
  const [href, setHref] = useState("/halacha");
  useEffect(() => {
    const t = todayIso(), m = months.find(([, f, n]) => t >= f && t < addDays(f, n));
    if (m) setHref(`/halacha/year/${m[0]}#d${Math.round((Date.parse(t) - Date.parse(m[1])) / 86_400_000) + 1}`);
  }, [months]);
  return <Link href={href} className="press inline-flex min-h-12 items-center rounded-lg bg-accent px-6 font-semibold text-bg" data-hy-today>ההלכה של היום</Link>;
}
