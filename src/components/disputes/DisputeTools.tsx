"use client";

import Icon from "@/components/ui/Icon";
import { createLocalStore } from "@/lib/local-store";
import type { DisputeDTO } from "@/lib/disputes";
import { addToSheet, sheetStore } from "@/lib/reader";
import { copyText, toast } from "@/lib/toast";
import DisputePresent from "./DisputePresent";
import DisputeBattle from "./DisputeBattle";
import { QrButton } from "@/components/ui/QrCode";
import { disputeParchmentStore } from "@/lib/dispute-prefs";

/** הצבעה אישית ("איזו שיטה משכנעת אותי") והערות למחלוקות — בדפדפן בלבד */
export const disputeVotesStore = createLocalStore<Record<string, number>>("sefer:dispute-votes", {});
export const disputeNotesStore = createLocalStore<Record<string, string>>("sefer:dispute-notes", {});

export default function DisputeTools({ dispute: d, url }: { dispute: DisputeDTO; url: string }) {
  const votes = disputeVotesStore.use();
  const notes = disputeNotesStore.use();
  const sheet = sheetStore.use();
  const parchment = disputeParchmentStore.use();
  const vote = votes[d.id];
  const inSheet = sheet.items.some((i) => i.ref === `dispute:${d.id}`);

  const toSheet = () => {
    // בלוק טקסט בדף המקורות הוא טקסט פשוט (נערך ב-textarea)
    const html = [
      d.question,
      ...d.positions.map((p) => `• ${p.label} (${p.holders.map((h) => h.nameHe).join(", ")}): ${p.summary}`),
      ...(d.halakha ? [`להלכה: ${d.halakha}`] : []),
      `(${d.heRef})`,
    ].join("\n");
    addToSheet({ kind: "text", ref: `dispute:${d.id}`, heRef: d.heRef, title: `מחלוקת: ${d.topic}`, html });
    toast("המחלוקת נוספה לדף המקורות", "📄");
  };

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" onClick={() => copyText(url, "הקישור למחלוקת הועתק")} className="press rounded-lg border border-line px-3 py-1.5 text-sm hover:border-accent">
          העתקת קישור
        </button>
        <QrButton value={url} title={`מחלוקת: ${d.topic}`} />
        <button type="button" onClick={toSheet} disabled={inSheet} className="press rounded-lg border border-line px-3 py-1.5 text-sm hover:border-accent disabled:opacity-60">
          {inSheet ? "✓ בדף המקורות" : "לדף המקורות"}
        </button>
        <button type="button" onClick={() => window.print()} className="press rounded-lg border border-line px-3 py-1.5 text-sm hover:border-accent">
          הדפסה / PDF
        </button>
        <DisputePresent dispute={d} />
        <DisputeBattle dispute={d} />
        <button type="button" onClick={() => disputeParchmentStore.set((v) => !v)} aria-pressed={parchment} className="press rounded-lg border border-line px-3 py-1.5 text-sm hover:border-accent" data-parchment-toggle>
          <Icon name="scroll" /> {parchment ? "כרטיס רגיל" : "עיצוב קלף"}
        </button>
        <button
          type="button"
          onClick={() => copyText(`<iframe src="${url.replace("/disputes/", "/embed/disputes/")}" width="100%" height="420" style="border:1px solid #ccc;border-radius:12px" title="${d.topic.replace(/"/g, "")} — ספר הקודש" loading="lazy"></iframe>`, "קוד ההטמעה הועתק")}
          className="press rounded-lg border border-line px-3 py-1.5 text-sm hover:border-accent"
          data-embed-code
        >
          {"</>"} הטמעה באתר
        </button>
      </div>
      <fieldset className="rounded-2xl border border-line bg-surface p-3">
        <legend className="px-1 text-sm font-bold">איזו שיטה משכנעת אותך? (נשמר רק אצלך)</legend>
        <div className="flex flex-wrap gap-2">
          {d.positions.map((p, i) => (
            <label key={p.id} className={`press flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1 text-sm ${vote === i ? "border-accent bg-accent-soft font-bold" : "border-line"}`}>
              <input
                type="radio"
                name={`vote-${d.id}`}
                checked={vote === i}
                onChange={() => {
                  disputeVotesStore.set((v) => ({ ...v, [d.id]: i }));
                  toast(`בחרת: ${p.label}`, "🗳️");
                }}
                className="accent-[var(--color-accent)]"
              />
              {p.label}
            </label>
          ))}
          {vote !== undefined && (
            <button
              type="button"
              onClick={() =>
                disputeVotesStore.set((v) => {
                  const n = { ...v };
                  delete n[d.id];
                  return n;
                })
              }
              className="text-xs text-muted underline"
            >
              ביטול
            </button>
          )}
        </div>
      </fieldset>
      <div>
        <label htmlFor={`note-${d.id}`} className="text-sm font-bold">
          ההערה שלי על המחלוקת
        </label>
        <textarea
          id={`note-${d.id}`}
          value={notes[d.id] ?? ""}
          onChange={(e) => {
            const v = e.target.value.slice(0, 4000);
            disputeNotesStore.set((n) => {
              const x = { ...n };
              if (v.trim()) x[d.id] = v;
              else delete x[d.id];
              return x;
            });
          }}
          rows={3}
          placeholder="סברה, קושיה, מקור נוסף…"
          className="mt-1 w-full rounded-2xl border border-line bg-surface px-3 py-2 outline-none focus:border-accent"
        />
      </div>
    </div>
  );
}
