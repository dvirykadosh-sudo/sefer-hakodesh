"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { studyHref } from "@/lib/refs";

const KEY = "sefer:sync";
/** פותח חלון שני של אותו פרק, ושני החלונות נעים יחד */
export function openSynced(urlRef: string, n: number) { try { sessionStorage.setItem(KEY, "1"); } catch { /* אין אחסון */ } dispatchEvent(new Event(KEY)); const w = Math.min(1100, Math.round(screen.availWidth * 0.9)); window.open(`${studyHref(n > 1 ? `${urlRef}.${n}` : urlRef)}?sync=1`, "sefer-second", `popup,width=${w},height=${Math.round(screen.availHeight * 0.9)}`); }
/** שני חלונות מסונכרנים: מעבר לקטע או לפרק באחד עובר גם לשני. הכול באותו מחשב, בלי שרת */
export default function SyncWindow({ urlRef, segment, onSegment }: { urlRef: string; segment: number; onSegment: (n: number) => void }) {
  const router = useRouter(), [on, setOn] = useState(false), [peers, setPeers] = useState(false), ch = useRef<BroadcastChannel | null>(null), here = useRef({ urlRef, segment }), from = useRef("");
  here.current = { urlRef, segment };
  useEffect(() => { const look = () => { try { if (new URLSearchParams(location.search).get("sync") === "1") sessionStorage.setItem(KEY, "1"); setOn(sessionStorage.getItem(KEY) === "1"); } catch { setOn(false); } }; look(); addEventListener(KEY, look); return () => removeEventListener(KEY, look); }, []);
  useEffect(() => {
    if (!on || !("BroadcastChannel" in window)) return; const c = (ch.current = new BroadcastChannel("sefer-sync"));
    c.onmessage = (e) => { const m = e.data as { hi?: 1; bye?: 1; u?: string; n?: number }; if (m.bye) return setPeers(false); setPeers(true); if (m.hi) return c.postMessage({ u: here.current.urlRef, n: here.current.segment }); if (typeof m.u !== "string" || typeof m.n !== "number" || !/^[\w'.,%()-]+$/.test(m.u)) return; if (m.u === here.current.urlRef && m.n === here.current.segment) return; from.current = `${m.u}|${m.n}`; if (m.u === here.current.urlRef) onSegment(m.n); else router.push(`${studyHref(m.n > 1 ? `${m.u}.${m.n}` : m.u)}`); };
    c.postMessage({ hi: 1 }); const bye = () => c.postMessage({ bye: 1 }); addEventListener("pagehide", bye);
    return () => { removeEventListener("pagehide", bye); c.close(); ch.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, urlRef]);
  useEffect(() => { const k = `${urlRef}|${segment}`; if (from.current === k) { from.current = ""; return; } ch.current?.postMessage({ u: urlRef, n: segment }); }, [urlRef, segment, on]);
  if (!on) return null;
  return <p className="sync no-print" role="status" data-sync={peers ? "on" : "wait"}>{peers ? "שני החלונות נעים יחד" : "ממתין לחלון השני"} <button type="button" onClick={() => { try { sessionStorage.removeItem(KEY); } catch { /* אין אחסון */ } ch.current?.postMessage({ bye: 1 }); setOn(false); }}>ניתוק</button></p>;
}
