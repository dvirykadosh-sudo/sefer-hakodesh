"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { roomAction } from "@/lib/chavruta";

type Signal = { kind: "offer" | "answer"; sdp: string } | { kind: "ice"; c: RTCIceCandidateInit } | { kind: "join" } | { kind: "bye" };
export const ROOM_SIGNAL_EVENT = "chavruta:signal";

/** שיחה קולית בין המשתתפים. הקול עובר ישירות מדפדפן לדפדפן ומוצפן, ולא דרך השרת שלנו */
export default function RoomCall({ roomId, me, partners }: { roomId: string; me: string; partners: { id: string; name: string }[] }) {
  const [on, setOn] = useState(false);
  const [mute, setMute] = useState(false);
  const [msg, setMsg] = useState("");
  const [live, setLive] = useState<string[]>([]);
  const mic = useRef<MediaStream | null>(null);
  const peers = useRef(new Map<string, { pc: RTCPeerConnection; audio: HTMLAudioElement; queue: RTCIceCandidateInit[] }>());
  const send = useCallback((to: string, data: Signal) => void roomAction(roomId, { action: "signal", to, data }).catch(() => undefined), [roomId]);

  const drop = useCallback((id: string) => {
    const p = peers.current.get(id);
    if (!p) return;
    p.pc.close();
    p.audio.srcObject = null;
    peers.current.delete(id);
    setLive((l) => l.filter((x) => x !== id));
  }, []);
  const peer = useCallback((id: string) => {
    const old = peers.current.get(id);
    if (old) return old;
    const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
    const audio = new Audio();
    audio.autoplay = true;
    const p = { pc, audio, queue: [] as RTCIceCandidateInit[] };
    for (const t of mic.current?.getTracks() ?? []) pc.addTrack(t, mic.current!);
    pc.ontrack = (e) => { audio.srcObject = e.streams[0]; void audio.play().catch(() => undefined); };
    pc.onicecandidate = (e) => e.candidate && send(id, { kind: "ice", c: e.candidate.toJSON() });
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "connected") { setLive((l) => [...new Set([...l, id])]); setMsg(""); }
      if (pc.connectionState === "failed") { setMsg("לא הצלחנו לחבר את השיחה. ברשתות מסוימות הקשר הישיר חסום."); drop(id); }
    };
    peers.current.set(id, p);
    return p;
  }, [send, drop]);
  const call = useCallback(async (id: string) => {
    const { pc } = peer(id);
    await pc.setLocalDescription(await pc.createOffer());
    send(id, { kind: "offer", sdp: pc.localDescription!.sdp });
  }, [peer, send]);

  const hangup = useCallback(() => {
    for (const id of [...peers.current.keys()]) { send(id, { kind: "bye" }); drop(id); }
    mic.current?.getTracks().forEach((t) => t.stop());
    mic.current = null;
    setOn(false);
    setMute(false);
  }, [send, drop]);
  useEffect(() => () => {
    for (const p of peers.current.values()) p.pc.close();
    mic.current?.getTracks().forEach((t) => t.stop());
  }, []);

  useEffect(() => {
    const onSignal = async (e: Event) => {
      const { from, data } = (e as CustomEvent<{ from: string; data: Signal }>).detail;
      if (data.kind === "join") {
        // מי שכבר בשיחה מתקשר אל המצטרף
        if (mic.current) await call(from).catch(() => undefined);
        else setMsg("מישהו פתח שיחה קולית בחדר. לחצו כדי להצטרף.");
        return;
      }
      if ((data.kind as string).startsWith("draw")) return;
      if (data.kind === "bye") return drop(from);
      if (!mic.current) return;
      try {
        const p = peer(from);
        if (data.kind === "ice") {
          if (p.pc.remoteDescription) await p.pc.addIceCandidate(data.c);
          else p.queue.push(data.c);
          return;
        }
        // שני הצדדים התקשרו יחד: בעל המזהה הקטן מוותר
        if (data.kind === "offer" && p.pc.signalingState !== "stable") {
          if (me > from) return;
          await p.pc.setLocalDescription({ type: "rollback" });
        }
        await p.pc.setRemoteDescription({ type: data.kind, sdp: data.sdp });
        for (const c of p.queue.splice(0)) await p.pc.addIceCandidate(c);
        if (data.kind === "offer") {
          await p.pc.setLocalDescription(await p.pc.createAnswer());
          send(from, { kind: "answer", sdp: p.pc.localDescription!.sdp });
        }
      } catch {
        setMsg("החיבור לשיחה נכשל. נתקו והתחברו שוב.");
      }
    };
    window.addEventListener(ROOM_SIGNAL_EVENT, onSignal);
    return () => window.removeEventListener(ROOM_SIGNAL_EVENT, onSignal);
  }, [call, drop, me, peer, send]);

  const join = async () => {
    setMsg("");
    try {
      mic.current = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      return setMsg("אין גישה למיקרופון. אפשר לאשר אותה בהגדרות הדפדפן.");
    }
    setOn(true);
    for (const p of partners) send(p.id, { kind: "join" });
  };
  const btn = "press rounded-lg border border-line px-2.5 py-1 font-semibold hover:border-accent aria-pressed:bg-accent aria-pressed:text-bg";
  return (
    <span className="contents" data-room-call={on ? live.length : "off"}>
      <button type="button" className={btn} aria-pressed={on} onClick={() => (on ? hangup() : void join())}><Icon name="mic" /> {on ? "ניתוק השיחה" : "שיחה קולית"}</button>
      {on && <button type="button" className={btn} aria-pressed={mute} onClick={() => { mic.current?.getAudioTracks().forEach((t) => (t.enabled = mute)); setMute(!mute); }}>השתקה</button>}
      <span role="status" className="text-muted">{msg || (on ? (live.length ? `בשיחה: ${live.map((id) => partners.find((p) => p.id === id)?.name ?? "אורח").join(", ")}` : "ממתינים לצד השני") : "")}</span>
    </span>
  );
}
