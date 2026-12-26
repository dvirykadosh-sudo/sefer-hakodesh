"use client";

import { useEffect, useState } from "react";
import InfoDialog from "@/components/ui/InfoDialog";
import { setSureHost, type SureAsk } from "@/lib/sure";

export default function SureHost() {
  const [q, setQ] = useState<SureAsk | null>(null);
  useEffect(() => { setSureHost((a) => setQ((old) => (old?.done(null), a))); return () => setSureHost(null); }, []);
  if (!q) return null;
  const end = (v: boolean | null) => { setQ(null); q.done(v); };
  return <InfoDialog title={q.title} onClose={() => end(null)}><div data-sure>{q.what && <p className="text-lg leading-relaxed">{q.what}</p>}<div className="mt-6 grid gap-3 sm:grid-cols-2"><button type="button" className="btn btn-1" onClick={() => end(true)} data-sure-yes>{q.ok ?? "כן, להמשיך"}</button><button type="button" className="btn btn-2" onClick={() => end(q.no ? false : null)} data-sure-no>{q.no ?? "ביטול"}</button></div></div></InfoDialog>;
}
