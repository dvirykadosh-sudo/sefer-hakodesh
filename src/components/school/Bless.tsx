"use client";

import { useState } from "react";
import { createLocalStore } from "@/lib/local-store";
import PrintButton from "./PrintButton";

interface Kid { n: string; g: "b" | "g" }
const store = createLocalStore<Kid[]>("sefer:bless-kids", [], (r) => (Array.isArray(r) ? r.filter((x): x is Kid => !!x && typeof x.n === "string" && (x.g === "b" || x.g === "g")).slice(0, 30) : []));
const GIRL = "יְשִׂימֵךְ אֱלֹהִים כְּשָׂרָה רִבְקָה רָחֵל וְלֵאָה";
export default function Bless({ boy, priestly }: { boy: string; priestly: string[] }) {
  const kids = store.use(), [n, setN] = useState("");
  const add = (g: Kid["g"]) => { if (!n.trim()) return; store.set((l) => [...l, { n: n.trim().slice(0, 40), g }]); setN(""); };
  const B = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg hover:border-accent disabled:opacity-50";
  return (
    <div className="mt-8" data-bless>
      <form className="no-print flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); add("b"); }}>
        <label className="text-lg">שם<input value={n} maxLength={40} onChange={(e) => setN(e.target.value)} className="mt-1 block min-h-12 rounded-lg border border-line bg-surface px-3" /></label>
        <button type="submit" className={B} disabled={!n.trim()}>הוספת בן</button><button type="button" className={B} disabled={!n.trim()} onClick={() => add("g")}>הוספת בת</button>{kids.length > 0 && <PrintButton label="הדפסה" />}
      </form>
      <ul className="mt-10 space-y-14">{(kids.length ? kids : [{ n: "", g: "b" } as Kid, { n: "", g: "g" } as Kid]).map((k, i) => <li key={i} className="text-center [break-inside:avoid]">
        <h2 className="font-serif text-4xl font-bold sm:text-5xl">{k.n || (k.g === "b" ? "לבן" : "לבת")}</h2>
        <p className="mt-4 font-serif text-3xl leading-[1.9] sm:text-4xl sm:leading-[1.9]">{k.g === "b" ? boy : GIRL}.</p>
        {priestly.map((v) => <p key={v} className="font-serif text-2xl leading-[1.9] sm:text-3xl sm:leading-[1.9]">{v}.</p>)}
        {k.n && <button type="button" className="no-print min-h-11 text-accent underline underline-offset-4" onClick={() => store.set((l) => l.filter((_, j) => j !== i))}>הסרת {k.n}</button>}
      </li>)}</ul>
      <p className="mt-12 text-center text-muted">בראשית מ״ח, כ׳; במדבר ו׳, כ״ד עד כ״ו. בכל בית נוהגים אחרת בזמן ובנוסח.</p>
    </div>
  );
}
