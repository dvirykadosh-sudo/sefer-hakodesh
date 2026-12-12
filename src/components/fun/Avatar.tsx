// עיגול צבעוני עם ראשי התיבות של שם המפרש (צבע קבוע לכל מפרש בכל האתר)
import { avatarInitials } from "@/lib/reading-tools";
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
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-serif font-bold text-white shadow-sm ${size === "sm" ? "h-5 w-5 text-[0.7rem]" : letter.length > 2 ? "h-8 w-8 text-[0.62rem] tracking-tighter" : "h-8 w-8 text-[0.78rem]"}`}
      style={{ background: `linear-gradient(135deg, ${color}, color-mix(in oklab, ${color} 70%, white))` }}
    >
      {letter}
    </span>
  );
}
