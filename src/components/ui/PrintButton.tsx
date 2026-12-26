"use client";
export default function PrintButton({ label = "הדפסה" }: { label?: string }) {
  return <button type="button" onClick={() => window.print()} className="press no-print min-h-12 rounded-lg bg-accent px-7 text-lg font-bold text-bg">{label}</button>;
}
