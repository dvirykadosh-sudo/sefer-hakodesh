/** חותמת ליד ציטוט שנחתך מהמקור ונבדק מולו */
export default function Verified({ label = "נבדק מול המקור" }: { label?: string }) {
  return <span className="vf" data-verified-seal><svg viewBox="0 0 40 40" aria-hidden><path d="M20 2l4.6 3.4 5.7-.3 2 5.4 4.6 3.4-1.6 5.5 1.6 5.5-4.6 3.4-2 5.4-5.7-.3L20 38l-4.6-3.6-5.7.3-2-5.4-4.6-3.4 1.6-5.5-1.6-5.5 4.6-3.4 2-5.4 5.7.3z" fill="currentColor" /><path d="M12.5 20.5l5 5 10-11" fill="none" stroke="var(--bg)" strokeWidth="3.4" /></svg>{label}</span>;
}
