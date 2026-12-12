"use client";

import { useEffect, useState } from "react";

/** מחוון חיבור בכותרת: מופיע רק כשאין רשת (והאתר ממשיך לעבוד עם מה שנשמר), ורגע אחד כשהחיבור חוזר */
export default function ConnectionDot() {
  const [state, setState] = useState<"online" | "offline" | "back">("online");
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const off = () => setState("offline");
    const on = () => {
      setState("back");
      t = setTimeout(() => setState("online"), 3000);
    };
    if (!navigator.onLine) off();
    window.addEventListener("offline", off);
    window.addEventListener("online", on);
    return () => {
      clearTimeout(t);
      window.removeEventListener("offline", off);
      window.removeEventListener("online", on);
    };
  }, []);
  if (state === "online") return null;
  return (
    <span
      role="status"
      data-connection={state}
      title={state === "offline" ? "אין חיבור לרשת — מוצגים דפים ששמרתם ומה שכבר נטען" : "החיבור חזר"}
      className={`animate-pop inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${state === "offline" ? "border-[var(--c-bavli)] text-[var(--c-bavli)]" : "border-[var(--c-mishnah)] text-[var(--c-mishnah)]"}`}
    >
      <span aria-hidden className={`h-2 w-2 rounded-full ${state === "offline" ? "bg-[var(--c-bavli)]" : "bg-[var(--c-mishnah)]"}`} />
      {state === "offline" ? "בלי רשת" : "מחובר"}
    </span>
  );
}
