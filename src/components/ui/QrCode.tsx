"use client";

import { useMemo, useState } from "react";
import { qrMatrix, qrPath } from "@/lib/qr";
import InfoDialog from "./InfoDialog";

/** קוד QR כ-SVG. נוצר בדפדפן, בלי לשלוח את הקישור לשום שירות */
export default function QrCode({ value, label, className = "" }: { value: string; label: string; className?: string }) {
  const m = useMemo(() => qrMatrix(value), [value]);
  if (!m) return <p className="text-sm">הקישור ארוך מדי לקוד QR. אפשר לשלוח אותו כטקסט.</p>;
  const n = m.length + 8, k = Math.floor(m.length * 0.17) | 1, o = (n - k) / 2;
  return (
    <svg viewBox={`0 0 ${n} ${n}`} role="img" aria-label={label} shapeRendering="crispEdges" className={`bg-white ${className}`} data-qr={m.length}>
      <rect width={n} height={n} fill="#fff" />
      <path d={qrPath(m)} fill="#0f1c3a" />
      {/* סמל האתר: ספר פתוח. מכסה פחות משלושה אחוזים, ותיקון השגיאות משלים אותם */}
      <g shapeRendering="auto"><rect x={o - 0.6} y={o - 0.6} width={k + 1.2} height={k + 1.2} rx={1} fill="#fff" /><g transform={`translate(${o} ${o}) scale(${k / 24})`}><path d="M12 6C9 3.6 5 3.4 1.5 4v14.5c3.5-.6 7.500-.4 10.500 2 3-2.400 7-2.600 10.500-2V4C19 3.400 15 3.600 12 6z" fill="#b07a1c" /><path d="M12 6v14.500" stroke="#fff" strokeWidth="1.500" /></g></g>
    </svg>
  );
}

export function QrButton({ value, title, className }: { value: string | (() => string); title: string; className?: string }) {
  const [url, setUrl] = useState<string | null>(null);
  return (
    <>
      <button type="button" onClick={() => setUrl(typeof value === "function" ? value() : value)} className={className ?? "press rounded-lg border border-line px-3 py-1.5 text-sm hover:border-accent"} data-qr-open>
        קוד לסריקה
      </button>
      {url && (
        <InfoDialog title={title} onClose={() => setUrl(null)}>
          <QrCode value={url} label={`קוד QR: ${title}`} className="mx-auto w-full max-w-72 rounded-xl" />
          <p className="mt-3 break-all text-center text-xs text-muted" dir="ltr">
            {url.length > 160 ? `${url.slice(0, 160)}…` : url}
          </p>
          <p className="mt-1 text-center text-sm">סורקים עם מצלמת הטלפון.</p>
        </InfoDialog>
      )}
    </>
  );
}
