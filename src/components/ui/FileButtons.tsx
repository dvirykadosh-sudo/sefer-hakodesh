import Icon from "@/components/ui/Icon";
import PdfPrint from "@/components/ui/PdfPrint";
import { getPdfs } from "@/lib/sifrei";

/** הורדה כ-PDF, הורדה כ-Word והדפסת הקובץ. מוצגים רק קבצים שקיימים */
export default function FileButtons({ file, he, print = true, className = "press inline-flex min-h-12 items-center gap-2 rounded-lg border border-line bg-surface px-5 font-semibold hover:border-accent" }: { file: string; he: string; print?: boolean; className?: string }) {
  const p = getPdfs(), pdf = p.files[file], word = p.word?.[file], mb = (n: number) => <span className="text-sm font-normal text-muted">{n} מ״ב</span>;
  return (
    <>
      {pdf && <a href={`/pdf/${file}.pdf`} download={`${file}.pdf`} className={className} data-file-pdf><Icon name="download" /> הורדה ב-PDF<span className="sr-only">, {he}</span> {mb(pdf)}</a>}
      {word && <a href={`/word/${file}.docx`} download={`${file}.docx`} className={className} data-file-word><Icon name="doc" /> הורדה ב-Word<span className="sr-only">, {he}</span> {mb(word)}</a>}
      {pdf && print && <PdfPrint file={file} he={he} label="הדפסה" className={className} />}
    </>
  );
}
