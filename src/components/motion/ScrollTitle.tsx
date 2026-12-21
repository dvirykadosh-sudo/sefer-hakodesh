/** כותרת על "מגילה" שנפרשת (CSS בלבד; בלי תנועה — מוצגת פרושה) */
export default function ScrollTitle({ title, sub }: { title: string; sub?: React.ReactNode }) {
  return (
    <div className="torah-scroll" data-torah-scroll>
      <span className="torah-scroll-roll torah-scroll-top" aria-hidden="true" />
      <div className="torah-scroll-sheet">
        <h1 className="orn-h font-serif text-5xl font-bold">{title}</h1>
        {sub && <p className="mt-1 text-muted">{sub}</p>}
      </div>
      <span className="torah-scroll-roll torah-scroll-bottom" aria-hidden="true" />
    </div>
  );
}
