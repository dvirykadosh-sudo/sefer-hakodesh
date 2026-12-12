"use client";

import Link from "next/link";
import { burstFromElement } from "./confetti";

/** קישור שמפזר קונפטי בלחיצה */
export default function ConfettiLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={className} onClick={(e) => burstFromElement(e.currentTarget, 36)}>
      {children}
    </Link>
  );
}
