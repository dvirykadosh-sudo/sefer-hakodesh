"use client";

// שיתוף דף מקורות בקישור: התוכן נדחס (deflate) ומקודד ב-base64url בחלק ה-# של הכתובת —
// לא נשלח לשרת ולא נשמר בשום מקום, ונפתח גם בלי חשבון.

import type { SheetItem, SourceSheet } from "./reader";
import { sanitizeHtml } from "./text-utils";

interface Packed {
  v: 1;
  t: string;
  a: string;
  i: { k: SheetItem["kind"]; r?: string; h?: string; x: string; c?: string; n?: string }[];
}

function toB64Url(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64Url(s: string): Uint8Array {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}

export const shareSupported = () => typeof window !== "undefined" && "CompressionStream" in window;

export async function encodeSheet(sheet: SourceSheet): Promise<string> {
  const packed: Packed = {
    v: 1,
    t: sheet.title,
    a: sheet.author,
    i: sheet.items.map((it) => ({ k: it.kind, r: it.ref, h: it.heRef, x: it.html, c: it.title, n: it.note })),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(packed));
  return toB64Url(await pipe(bytes, new CompressionStream("deflate-raw")));
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : undefined);

/** פענוח קישור משותף. כל שדה נבדק ומנוקה — זה קלט חיצוני */
export async function decodeSheet(code: string): Promise<SourceSheet | null> {
  try {
    const bytes = await pipe(fromB64Url(code), new DecompressionStream("deflate-raw"));
    const raw = JSON.parse(new TextDecoder().decode(bytes)) as Partial<Packed>;
    if (raw.v !== 1 || !Array.isArray(raw.i)) return null;
    const plain = (s: string | undefined) => s?.replace(/<[^>]*>/g, "");
    return {
      title: plain(str(raw.t, 120)) || "דף מקורות",
      author: plain(str(raw.a, 80)) ?? "",
      items: raw.i.slice(0, 200).map((it, idx) => ({
        id: `s${idx}${Math.random().toString(36).slice(2, 6)}`,
        kind: it.k === "comment" || it.k === "text" ? it.k : "source",
        ref: str(it.r, 200),
        heRef: plain(str(it.h, 200)),
        html: it.k === "text" ? (plain(str(it.x, 4000)) ?? "") : sanitizeHtml(str(it.x, 40_000) ?? ""),
        title: plain(str(it.c, 120)),
        note: plain(str(it.n, 2000)),
      })),
    };
  } catch {
    return null;
  }
}

/** דחיסה של JSON לכתובת, ופענוח שלה */
export const packJson = async (v: unknown): Promise<string> => toB64Url(await pipe(new TextEncoder().encode(JSON.stringify(v)), new CompressionStream("deflate-raw")));
export async function unpackJson(code: string): Promise<unknown> {
  try {
    return JSON.parse(new TextDecoder().decode(await pipe(fromB64Url(code), new DecompressionStream("deflate-raw"))));
  } catch {
    return null;
  }
}

/** קישור קצר: מקורות עם מראה מקום נשלחים בלי הטקסט, והוא נטען מחדש כשפותחים */
export async function encodeSheetShort(sheet: SourceSheet): Promise<string> {
  return encodeSheet({ ...sheet, items: sheet.items.map((it) => (it.kind === "source" && it.ref ? { ...it, html: "" } : it)) });
}
