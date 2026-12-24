import type { Corpus } from "@/lib/catalog";

/** גודל האות לפי המילה הארוכה ואורך השם, כדי שכל שם ייכנס לכריכה */
function titleSize(he: string): number {
  const longest = Math.max(...he.split(/[\s־]+/).map((w) => w.length));
  return Math.min(he.length < 8 ? 19 : he.length < 16 ? 15 : he.length < 26 ? 12.5 : 10.5, 118 / longest);
}

/** כריכת ספר בתלת-ממד (CSS בלבד): עור בצבע התחום, מסגרת זהב, שדרה מימין ודפים משמאל. לעיצוב בלבד: השם נקרא מהקישור שמסביב */
export default function BookCover({ he, corpus, group, label, className = "" }: { he: string; corpus: Corpus; group?: string; label?: string; className?: string }) {
  return (
    <span className={`lb ${className}`} data-corpus={corpus} data-group={corpus === "TANAKH" ? group : undefined}>
      <span className="lb-body">
        <span className="lb-face">
          <span className="lb-title" style={{ fontSize: `max(.8rem, ${titleSize(he).toFixed(1)}cqi)` }}>{he}</span>
          {label && <span className="lb-label">{label}</span>}
        </span>
      </span>
    </span>
  );
}
