"use client";

import Link from "next/link";
import { settingsStore } from "@/lib/reader";

/** פותח את מסך הלימוד במצב פשוט: הטקסט, הפירושים והקראה, בלי הכלים המתקדמים */
export default function StartSimple({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} onClick={() => settingsStore.set((s) => ({ ...s, simple: true }))} className="press mt-5 inline-flex min-h-12 items-center rounded-lg bg-accent px-6 font-semibold text-bg" data-start-first>
      {children}
    </Link>
  );
}
