"use client";

import Link from "next/link";
import { settingsStore } from "@/lib/reader";

/** פותח את מסך הלימוד עם התרגום האנגלי לצד הפסוק */
export default function EnglishLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} prefetch={false} onClick={() => settingsStore.set((s) => ({ ...s, english: true, englishSide: true }))} className="press inline-flex min-h-12 items-center rounded-lg bg-accent px-6 font-semibold text-bg">{children}</Link>;
}
