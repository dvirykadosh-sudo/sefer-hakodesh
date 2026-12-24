"use client";

import { useState } from "react";
import InfoDialog from "./InfoDialog";
import { toast } from "@/lib/toast";

export default function ComponentDemos() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" onClick={() => setOpen(true)} className="press rounded-lg bg-accent px-4 py-2 font-semibold text-bg" data-demo-dialog>פתיחת חלון</button>
      <button type="button" onClick={() => toast("הודעה קצרה")} className="press rounded-lg border border-line px-4 py-2">הודעה</button>
      <button type="button" disabled className="rounded-lg border border-line px-4 py-2 opacity-40">כפתור כבוי</button>
      <input aria-label="שדה טקסט" placeholder="שדה טקסט" className="rounded-lg border border-line bg-bg px-3 py-2" />
      {open && <InfoDialog title="חלון לדוגמה" onClose={() => setOpen(false)}><p>תוכן החלון.</p></InfoDialog>}
    </div>
  );
}
