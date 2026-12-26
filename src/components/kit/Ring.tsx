/** טבעת התקדמות אחת לכל האתר, שמתמלאת בזהב נוזלי */
export default function Ring({ v, size = 96, label, children }: { v: number; size?: number; label: string; children?: React.ReactNode }) {
  const p = Math.max(0, Math.min(1, v || 0)), full = p >= 0.999;
  return <span className="rg" style={{ width: size, height: size, ["--v" as string]: p }} role="img" aria-label={`${label}: ${Math.round(p * 100)} אחוז`} data-full={full || undefined}><i aria-hidden /><span aria-hidden>{children ?? <b>{Math.round(p * 100)}%</b>}</span></span>;
}
