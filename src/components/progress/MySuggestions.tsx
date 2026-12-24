"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useEffect, useState } from "react";
import { mySuggestionsStore, type MySuggestion } from "@/lib/study-extras";
import { toast } from "@/lib/toast";

type Status = { id: string; status: "PENDING" | "APPROVED" | "REJECTED"; reviewNote: string | null; href: string | null };

/** בודק את סטטוס ההצעות ששלחתי; מודיע פעם אחת כשהצעה אושרה או נדחתה */
export async function checkMySuggestions(list: MySuggestion[]): Promise<Status[]> {
  if (!list.length) return [];
  const r = await fetch(`/api/suggestions?ids=${list.map((s) => s.id).join(",")}`);
  if (!r.ok) throw new Error("הבדיקה נכשלה");
  const items = ((await r.json()) as { items: Status[] }).items;
  const changed = items.filter((it) => it.status !== "PENDING" && list.find((s) => s.id === it.id)?.seen !== it.status);
  for (const c of changed) {
    const topic = list.find((s) => s.id === c.id)?.topic ?? "";
    toast(c.status === "APPROVED" ? `ההצעה "${topic}" אושרה ופורסמה — תודה! ` : `ההצעה "${topic}" לא אושרה${c.reviewNote ? `: ${c.reviewNote}` : ""}`, c.status === "APPROVED" ? "✅" : "📝");
  }
  if (changed.length) mySuggestionsStore.set((l) => l.map((s) => ({ ...s, seen: items.find((i) => i.id === s.id)?.status ?? s.seen })));
  return items;
}

/** רץ פעם אחת בכל טעינה (ברקע) — רק כשיש הצעות ממתינות */
export function SuggestionWatcher() {
  useEffect(() => {
    if (location.pathname === "/me") return; // שם הרשימה עצמה בודקת
    const pending = mySuggestionsStore.get().filter((s) => s.seen !== "APPROVED" && s.seen !== "REJECTED");
    if (pending.length) checkMySuggestions(mySuggestionsStore.get()).catch(() => {});
  }, []);
  return null;
}

/** ההצעות שלי — בדף "הלימוד שלי" */
export default function MySuggestions() {
  const list = mySuggestionsStore.use();
  const [st, setSt] = useState<Record<string, Status>>({});
  const [err, setErr] = useState<string | null>(null);
  const load = () => {
    setErr(null);
    checkMySuggestions(mySuggestionsStore.get())
      .then((items) => setSt(Object.fromEntries(items.map((i) => [i.id, i]))))
      .catch((e: Error) => setErr(e.message));
  };
  useEffect(load, []);
  if (!list.length) return null;
  const label = { PENDING: "ממתינה לעורך", APPROVED: "אושרה ופורסמה", REJECTED: "לא אושרה" } as const;
  return (
    <section className="animate-fade-up rounded-3xl border border-line bg-surface p-5 shadow-sm" data-my-suggestions aria-labelledby="ms-h">
      <h2 id="ms-h" className="font-serif text-xl font-bold">
        ההצעות ששלחתי
      </h2>
      {err && (
        <p role="alert" className="mt-2 text-sm">
          <Icon name="sad" /> {err}.{" "}
          <button type="button" onClick={load} className="font-semibold underline">
            נסו שוב
          </button>
        </p>
      )}
      <ul className="mt-2 space-y-2">
        {list.map((s) => {
          const x = st[s.id];
          return (
            <li key={s.id} className="rounded-2xl border border-line p-3 text-sm">
              <p className="flex flex-wrap items-center justify-between gap-2">
                <b>{s.topic}</b>
                <span className="text-xs">{x ? label[x.status] : "…"}</span>
              </p>
              {x?.reviewNote && <p className="mt-1 text-muted">העורך: {x.reviewNote}</p>}
              {x?.href && (
                <Link href={x.href} className="mt-1 inline-block text-accent hover:underline">
                  למחלוקת במקומה ←
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
