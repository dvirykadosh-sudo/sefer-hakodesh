"use client";

import { useState } from "react";
import { DisputeCard } from "@/components/study/DepthPanel";
import type { DisputeDTO } from "@/lib/disputes";

/** הכרטיס המלא של המחלוקת (ציטוטים, מקרה מבחן, הלכה), נפתח בתוך התשובה */
export default function FullDispute({ dispute }: { dispute: DisputeDTO }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2" data-full-dispute>
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="press min-h-9 rounded-lg border border-line px-3 text-sm hover:border-accent">
        {open ? "סגירת הכרטיס המלא" : "הכרטיס המלא, עם הציטוטים"}
      </button>
      {open && <div className="mt-3"><DisputeCard dispute={dispute} /></div>}
    </div>
  );
}
