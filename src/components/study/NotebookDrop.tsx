"use client";

import { useEffect, useState } from "react";
import { chapterNotesStore } from "@/lib/study-extras";
import { toast } from "@/lib/toast";

/** מוסיף פירוש למחברת של הפרק */
export function toNotebook(urlRef: string, t: string) {
  chapterNotesStore.set((m) => ({ ...m, [urlRef]: { text: [m[urlRef]?.text, t.slice(0, 1200)].filter(Boolean).join("\n\n").slice(0, 4000), at: Date.now() } }));
  toast("הפירוש נשמר במחברת הפרק", "📌");
}

/** ידית לגרירת פירוש אל המחברת, כדי שהטקסט עצמו יישאר ניתן לסימון */
export const Grip = ({ t }: { t: string }) => <span aria-hidden draggable className="cm-grip no-print" title="לגרור אל המחברת" onDragStart={(e) => { e.dataTransfer.setData("text/plain", t); e.dataTransfer.setData("application/x-sefer-comment", "1"); }}>⠿</span>;

/** כשגוררים פירוש עולה מלמטה דף מחברת, ומה שמונח עליו נשמר */
export default function NotebookDrop({ urlRef }: { urlRef: string }) {
  const [on, setOn] = useState(false), [over, setOver] = useState(false);
  useEffect(() => {
    const start = (e: DragEvent) => e.dataTransfer?.types.includes("application/x-sefer-comment") && setTimeout(() => setOn(true), 0), end = () => { setOn(false); setOver(false); };
    addEventListener("dragstart", start); addEventListener("dragend", end); addEventListener("drop", end);
    return () => { removeEventListener("dragstart", start); removeEventListener("dragend", end); removeEventListener("drop", end); };
  }, []);
  if (!on) return null;
  return <div className="nb-drop no-print" data-over={over ? "" : undefined} data-notebook-drop onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); toNotebook(urlRef, e.dataTransfer.getData("text/plain")); }}>להניח כאן, למחברת הפרק</div>;
}
