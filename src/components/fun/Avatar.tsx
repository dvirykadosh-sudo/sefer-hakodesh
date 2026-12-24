// עיגול צבעוני עם ראשי התיבות של שם המפרש (צבע קבוע לכל מפרש בכל האתר)
import { avatarInitials } from "@/lib/reading-tools";
import Icon from "@/components/ui/Icon";
import { personMotif } from "@/data/motifs";
const PALETTE = ["var(--c-tanakh)", "var(--c-mishnah)", "var(--c-bavli)", "var(--c-yerushalmi)", "var(--pos-d)", "var(--pos-a)"];

export function avatarColor(key: string): string {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

export default function Avatar({ name, colorKey, size = "md" }: { name: string; colorKey?: string; size?: "sm" | "md" }) {
  // בגודל קטן — אות אחת; ברגיל — ראשי תיבות (רש״י, אע, רמב״ן…) עד 3 תווים
  const full = avatarInitials(name).replace(/״/g, "");
  const letter = size === "sm" ? full.charAt(0) || "?" : full.slice(0, 3);
  const color = avatarColor(colorKey ?? name);
  const motif = size === "md" ? personMotif(colorKey ?? "") : undefined;
  return (
    <span className="relative inline-flex shrink-0" aria-hidden>
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-serif font-bold text-bg ${size === "sm" ? "h-5 w-5 text-[0.7rem]" : letter.length > 2 ? "h-8 w-8 text-[0.62rem] tracking-tighter" : "h-8 w-8 text-[0.78rem]"}`}
      style={{ background: color }}
    >
      {letter}
    </span>
      {motif && <span className="absolute -bottom-1 -end-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-line bg-surface text-[0.7rem] text-ink" data-motif><Icon name={motif} /></span>}
    </span>
  );
}
