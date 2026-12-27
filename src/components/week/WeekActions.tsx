"use client";

import Icon from "@/components/ui/Icon";
import PdfPrint from "@/components/ui/PdfPrint";
import { shabbatCard } from "@/lib/cover-tools";

/** הדפסת הפרשה כקובץ, דף לשולחן שבת, וכרטיס ברכה עם כריכת הפרשה */
export default function WeekActions({ cover, he, id, pdf }: { cover: string; he: string; id: string; pdf?: string }) {
  const cls = "press inline-flex min-h-12 items-center gap-2 rounded-lg border border-line bg-surface px-5 font-semibold hover:border-accent";
  return (
    <>
      {pdf && <PdfPrint file={pdf} he={`פרשת ${he}`} className={cls} />}
      <button type="button" className={cls} onClick={() => window.print()} data-week-print><Icon name="print" /> דף אחד לשולחן שבת</button>
      <button type="button" className={cls} onClick={() => shabbatCard(cover, he, id)} data-week-card><Icon name="send" /> ברכת שבת שלום</button>
    </>
  );
}
