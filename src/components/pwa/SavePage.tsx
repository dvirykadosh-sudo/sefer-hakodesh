"use client";

import { useEffect, useState } from "react";
import { isPageSaved, offlineSupported, savePageTracked } from "@/lib/offline";
import { toast } from "@/lib/toast";

/** שמירת דף אחד לקריאה בלי רשת */
export default function SavePage({ path, label }: { path: string; label: string }) {
  const [st, setSt] = useState<"no" | "ask" | "busy" | "ok">("no");
  useEffect(() => { if (offlineSupported()) void isPageSaved(path).then((x) => setSt(x ? "ok" : "ask")); }, [path]);
  if (st === "no") return null;
  return <p className="no-print mt-6"><button type="button" className="btn btn-2" disabled={st !== "ask"} onClick={() => { setSt("busy"); savePageTracked(path).then(() => { setSt("ok"); toast("הדף שמור במכשיר"); }, () => { setSt("ask"); toast("השמירה לא הצליחה", "⚠️"); }); }}>{st === "ok" ? "שמור במכשיר" : st === "busy" ? "שומרים…" : label}</button></p>;
}
