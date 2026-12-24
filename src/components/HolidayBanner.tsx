"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useEffect, useState } from "react";
import { HOLIDAY_ICONS, ORDINAL_DAY, nextHoliday } from "@/data/holidays";
import { hebrewDateParts } from "@/lib/lashon";

type Info = NonNullable<ReturnType<typeof nextHoliday>>;

/** חג היום או חג קרוב (שבועיים) — עם קישור למקורות. מחושב בדפדפן לפי התאריך המקומי */
export default function HolidayBanner() {
  const [h, setH] = useState<Info | null>(null);
  useEffect(() => setH(nextHoliday(new Date(), hebrewDateParts, 14)), []);
  if (!h) return null;
  const icon = HOLIDAY_ICONS[h.holiday.id] ?? "calendar";
  const when =
    h.inDays === 0
      ? h.holiday.id === "chanukah" && h.day
        ? `היום — היום ${ORDINAL_DAY[h.day]} של חנוכה (הערב מדליקים ${h.day < 8 ? `${h.day + 1} נרות` : "— זה היום האחרון"})`
        : `${h.holiday.he} היום${h.day && h.day > 1 ? ` (היום ${ORDINAL_DAY[h.day]})` : ""}`
      : h.inDays === 1
        ? `${h.holiday.he} מחר`
        : `${h.holiday.he} בעוד ${h.inDays} ימים`;
  return (
    <div className="mt-8" data-holiday={h.holiday.id}>
      <p className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-lg bg-accent-soft px-4 py-2.5 text-sm">
        <span className="text-lg text-accent" aria-hidden>
          <Icon name={icon} />
        </span>
        <b>{when}</b>
        <Link href={`/ask?q=${encodeURIComponent(`מקורות ל${h.holiday.he}`)}`} className="font-semibold text-accent underline underline-offset-4">
          המקורות המרכזיים
        </Link>
      </p>
    </div>
  );
}
