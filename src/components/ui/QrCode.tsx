"use client";

import { useMemo, useState } from "react";
import { qrMatrix, qrPath } from "@/lib/qr";
import InfoDialog from "./InfoDialog";

/** קוד QR כ-SVG. נוצר בדפדפן, בלי לשלוח את הקישור לשום שירות */
export default function QrCode({ value, label, className = "" }: { value: string; label: string; className?: string }) {
  const m = useMemo(() => qrMatrix(value), [value]);
  if (!m) return <p className="text-sm">הקישור ארוך מדי לקוד QR. אפשר לשלוח אותו כטקסט.</p>;
  const n = m.length + 8;
  return (
    <svg viewBox={`0 0 ${n} ${n}`} role="img" aria-label={label} shapeRendering="crispEdges" className={`bg-white ${className}`} data-qr={m.length}>
      <rect width={n} height={n} fill="#fff" />
      <path d={qrPath(m)} fill="#000" />
    </svg>
  );
}

export function QrButton({ value, title, className }: { value: string | (() => string); title: string; className?: string }) {
  const [url, setUrl] = useState<string | null>(null);
  return (
    <>
      <button type="button" onClick={() => setUrl(typeof value === "function" ? value() : value)} className={className ?? "press rounded-full border-2 border-line px-3 py-1.5 text-sm hover:border-accent"} data-qr-open>
        ▦ קוד QR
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
