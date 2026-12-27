import Icon from "@/components/ui/Icon";
import { getPdfs, pdfLabel } from "@/lib/sifrei";

/** כפתורי הורדת PDF לספר (או לכרכים שמכילים אותו) */
export default function PdfButtons({ code, he }: { code: string; he: string }) {
  const p = getPdfs();
  const list = p.books[code] ?? [];
  if (!list.length) return null;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 sifrei-noprint" data-pdf-buttons>
      <span className="text-sm font-semibold text-muted">הורדה כ-PDF:</span>
      {list.map((n) => (
        <a key={n} href={`/pdf/${n}.pdf`} download={`${n}.pdf`} className="press rounded-xl border border-line bg-surface px-3 py-1.5 text-sm font-semibold hover:border-accent" aria-label={`הורדת ${he} כ-PDF — ${pdfLabel(n, list)}`}>
          <Icon name="doc" /> {pdfLabel(n, list)} <span className="text-xs text-muted">({p.files[n]} מ״ב)</span>
        </a>
      ))}
    </div>
  );
}
