"use client";

import { useEffect, useState } from "react";
import { greeting } from "@/lib/extras";
import { hebrewDate } from "@/lib/browser-tools";

/** ברכה לפי השעה המקומית והתאריך העברי — מחושב בדפדפן (שעון המשתמש) */
export default function HomeGreeting() {
  const [txt, setTxt] = useState<string | null>(null);
  useEffect(() => {
    const d = new Date();
    const heb = hebrewDate(d);
    // השם שנכתב בתעודת הסיום (אם נכתב) — "בוקר טוב, דוד"
    let name = "";
    try {
      const raw = localStorage.getItem("sefer:name");
      const v: unknown = raw ? JSON.parse(raw) : "";
      name = typeof v === "string" ? v.trim().slice(0, 30) : "";
    } catch {
      name = "";
    }
    setTxt(`${greeting(d.getHours())}${name ? `, ${name}` : ""}${heb ? ` · ${heb}` : ""}`);
  }, []);
  return (
    <p className="min-h-[1.25rem] text-base text-muted" aria-live="off">
      {txt}
    </p>
  );
}
