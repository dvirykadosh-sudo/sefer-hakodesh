"use client";
import { createLocalStore } from "@/lib/local-store";
import Icon from "./Icon";
const eco = createLocalStore<{ on: boolean }>("sefer:eco-print", { on: false });
/** הדפסה לפי הבחירה: רגילה, או קווים בלבד בלי צבע, רקעים ותמונות */
export function ecoPrint() { const h = document.documentElement; h.toggleAttribute("data-eco", eco.get().on); addEventListener("afterprint", () => h.removeAttribute("data-eco"), { once: true }); print(); }
export function EcoToggle() { const { on } = eco.use(); return <label className="no-print flex min-h-11 cursor-pointer items-center gap-2"><input type="checkbox" className="h-5 w-5" checked={on} onChange={(e) => eco.set({ on: e.target.checked })} /> בקו בלבד, לחיסכון בדיו</label>; }
export default function EcoPrint({ label = "הדפסה" }: { label?: string }) {
  return <span className="no-print inline-flex flex-wrap items-center gap-x-5 gap-y-1"><button type="button" onClick={ecoPrint} className="press inline-flex min-h-12 items-center gap-2 rounded-lg bg-accent px-6 font-semibold text-bg" data-print><Icon name="print" /> {label}</button><EcoToggle /></span>;
}
