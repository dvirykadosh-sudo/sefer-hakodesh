import type { Corpus } from "@/lib/catalog";
import BLUR from "@/data/cover-blur.json";
import { coverOf, coverText, sederCover } from "@/lib/covers";

const avif = (u: string) => u.replace(/webp$/, "avif");
/** תמונה זעירה מאוד של הכריכה, שנמתחת ונראית מטושטשת עד שהכריכה עצמה נטענת */
const blurOf = (small: string) => { const b = (BLUR as Record<string, string>)[small.replace(/^\/covers\/|-s\.webp$/g, "")]; return b ? `url(data:image/webp;base64,${b})` : undefined; };

/** גודל האות לפי המילה הארוכה ואורך השם, כדי שכל שם ייכנס לעיגול */
function titleSize(he: string): number {
  const longest = Math.max(...he.split(/[\s־]+/).map((w) => w.length));
  return Math.min(he.length < 8 ? 18 : he.length < 13 ? 13.5 : he.length < 26 ? 11.5 : 9.5, 82 / longest);
}

/**
 * כריכת ספר בתלת-ממד. לספרי התנ״ך: הכריכה המצוירת שלנו (scripts/gen-covers.mjs). לשאר הספרים: אותה משפחה ב-CSS,
 * (למשנה, לתלמוד, למדרש ולהלכה: ציור משותף, ושם הספר עליו)
 * כתר, עיגול זהב ופס תחתון, בצבע התחום. לעיצוב בלבד: השם נקרא מהקישור שמסביב
 */
export default function BookCover({ en, he, corpus, group, label, size = "small", thick, className = "" }: { en?: string; he: string; corpus: Corpus; group?: string; label?: string; size?: "small" | "large"; thick?: number; className?: string }) {
  const own = en ? coverOf(en) : null;
  const art = own ?? sederCover(en, corpus, group);
  const text = art && !own ? coverText(he, corpus, group) : null;
  const long = he.length > 13;
  return (
    <span className={`lb ${className}`} data-corpus={corpus} data-art={art ? "" : undefined} style={{ ...(art && { ["--lb" as string]: art.color }), ...(thick && { ["--th" as string]: `${thick}px` }) }}>
      <span className="lb-body">
        {art ? (
          <span className="lb-face lb-art" style={{ backgroundImage: blurOf(art.small), backgroundSize: "100% 100%" }}>
            <picture style={{ display: "contents" }}><source type="image/avif" srcSet={`${avif(art.small)} 300w, ${avif(art.large)} 720w`} sizes={size === "large" ? "(min-width: 640px) 260px, 200px" : "150px"} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={size === "large" ? art.large : art.small} srcSet={`${art.small} 300w, ${art.large} 720w`} sizes={size === "large" ? "(min-width: 640px) 260px, 200px" : "150px"} alt="" width={720} height={1016} loading={size === "large" ? "eager" : "lazy"} decoding="async" /></picture>
            {text && (
              <>
                <span className="lb-name" style={{ fontSize: `${(titleSize(text.ring) * 0.66).toFixed(1)}cqi` }}>{text.ring}</span>
                <span className="lb-foot"><small>{text.top}</small><b style={text.name.length > 18 ? { fontSize: "6.2cqi" } : undefined}>{text.name}</b></span>
              </>
            )}
          </span>
        ) : (
          <span className="lb-face">
            <span className={`lb-ring ${long ? "lb-plate" : ""}`}>
              <svg viewBox="0 0 60 26" className="lb-crown" aria-hidden>
                <path d="M8 25 3 7l12 8L30 1l15 14 12-8-5 18z" />
              </svg>
              <span className="lb-title" style={{ fontSize: `max(${long ? ".62rem" : ".7rem"}, ${titleSize(he).toFixed(1)}cqi)` }}>{he}</span>
            </span>
            <span className="lb-band">{label ?? group}</span>
          </span>
        )}
      </span>
    </span>
  );
}
