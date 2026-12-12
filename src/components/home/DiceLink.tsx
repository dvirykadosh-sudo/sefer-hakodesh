"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** "הפתע אותי" — הקובייה מתגלגלת רגע, ואז קופצים למקור אקראי */
export default function DiceLink() {
  const router = useRouter();
  const [rolling, setRolling] = useState(false);
  return (
    <a
      href="/random"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        e.preventDefault();
        setRolling(true);
        setTimeout(() => router.push("/random"), 650);
      }}
      className="press group inline-flex items-center gap-1.5 rounded-full border border-gold/50 px-3 py-0.5 font-semibold text-gold hover:bg-accent-soft"
      data-dice
    >
      <span aria-hidden className={`inline-block transition-transform duration-300 group-hover:rotate-45 ${rolling ? "dice-roll" : ""}`}>
        🎲
      </span>
      {rolling ? "מגלגלים…" : "הפתע אותי"}
    </a>
  );
}
