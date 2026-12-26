"use client";

import { sure } from "@/lib/sure";
import { useState } from "react";
import { sheetStore, type SourceSheet } from "@/lib/reader";
import { createLocalStore } from "@/lib/local-store";
import { SHEET_TEMPLATES, sheetToWordHtml, templateItems, type SavedSheet, type SheetTemplate } from "@/lib/sheet-extras";
import { downloadText } from "@/lib/browser-tools";
import { stripHtml } from "@/lib/text-utils";
import { toast } from "@/lib/toast";

export const savedSheetsStore = createLocalStore<SavedSheet[]>("sefer:sheets", [], (raw) => (Array.isArray(raw) ? (raw as SavedSheet[]) : []));

const btn = "press rounded-lg border border-line px-3 py-1.5 hover:border-accent disabled:opacity-40";

/** תבניות, ייצוא ל-Word, שני טורים, וספריית דפים שמורים (שמירה, טעינה, שכפול) */
export default function SheetLibrary({ sheet }: { sheet: SourceSheet }) {
  const saved = savedSheetsStore.use();
  const [open, setOpen] = useState(false);
  const save = (copy = false) => {
    const entry: SavedSheet = { id: Date.now().toString(36), savedAt: Date.now(), sheet: copy ? { ...sheet, title: `${sheet.title} (עותק)` } : sheet };
    savedSheetsStore.set((l) => [entry, ...l].slice(0, 30));
    toast(copy ? "נוצר עותק בספריית הדפים" : "הדף נשמר בספרייה", "💾");
  };
  return (
    <div className="no-print mb-6 rounded-2xl border border-line bg-surface p-3 text-sm" data-sheet-library>
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="sheet-template" className="text-xs font-semibold text-muted">
          תבנית:
        </label>
        <select
          id="sheet-template"
          value=""
          onChange={(e) => {
            const t = e.target.value as SheetTemplate;
            if (!t) return;
            sheetStore.set((s) => ({ ...s, title: s.items.length || !SHEET_TEMPLATES[t].title ? s.title : SHEET_TEMPLATES[t].title, items: [...s.items, ...templateItems(t)] }));
            toast(`נוספה תבנית: ${SHEET_TEMPLATES[t].label}`, "🧩");
          }}
          className="rounded-lg border border-line bg-bg px-2 py-1"
        >
          <option value="">בחרו…</option>
          {(Object.keys(SHEET_TEMPLATES) as SheetTemplate[]).map((t) => (
            <option key={t} value={t}>
              {SHEET_TEMPLATES[t].label}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1.5">
          <input type="checkbox" checked={sheet.columns === 2} onChange={(e) => sheetStore.set((s) => ({ ...s, columns: e.target.checked ? 2 : 1 }))} className="accent-[var(--color-accent)]" />
          שני טורים
        </label>
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={sheet.columns === 3} onChange={(e) => sheetStore.set((s) => ({ ...s, columns: e.target.checked ? 3 : 1 }))} className="accent-[var(--color-accent)]" data-sheet-book /> עימוד ספר</label>
        <button type="button" className={btn} disabled={!sheet.items.length} onClick={() => downloadText(sheetToWordHtml(sheet, stripHtml), "source-sheet.doc", "application/msword")}>
          Word
        </button>
        <button type="button" className={btn} disabled={!sheet.items.length} onClick={() => save()}>
          שמירה בספרייה
        </button>
        <button type="button" className={btn} disabled={!sheet.items.length} onClick={() => save(true)}>
          ⧉ שכפול
        </button>
        <button type="button" className={btn} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          הדפים שלי ({saved.length})
        </button>
      </div>
      {open && (
        <ul className="mt-3 space-y-1.5" data-saved-sheets>
          {saved.length === 0 && <li className="text-muted">עוד לא נשמרו דפים. ״שמירה בספרייה״ שומרת עותק של הדף הנוכחי.</li>}
          {saved.map((x) => (
            <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-2 px-3 py-1.5">
              <span>
                <b>{x.sheet.title || "דף מקורות"}</b>{" "}
                <span className="text-xs text-muted">
                  · {x.sheet.items.length} פריטים · {new Date(x.savedAt).toLocaleDateString("he-IL")}
                </span>
              </span>
              <span className="flex gap-2 text-xs">
                <button
                  type="button"
                  onClick={async () => {
                    if (sheet.items.length && !await sure("לטעון את הדף? הדף הנוכחי יוחלף (שמרו אותו קודם אם צריך).")) return;
                    sheetStore.set(x.sheet);
                    toast("הדף נטען", "📄");
                  }}
                  className="font-semibold text-accent underline"
                >
                  טעינה
                </button>
                <button type="button" onClick={() => savedSheetsStore.set((l) => [{ ...x, id: Date.now().toString(36), savedAt: Date.now(), sheet: { ...x.sheet, title: `${x.sheet.title} (עותק)` } }, ...l])} className="underline">
                  שכפול
                </button>
                <button type="button" onClick={async () => { if (await sure("למחוק את הדף השמור?")) savedSheetsStore.set((l) => l.filter((y) => y.id !== x.id)); }} className="text-muted underline">
                  מחיקה
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
