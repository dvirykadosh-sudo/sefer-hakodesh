/** ציור קו מן האטלס, עם שם לקורא מסך */
export default function Drawing({ a, img, n, big }: { a?: string; img?: string; n: string; big?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (img) return <div className="dr-p"><img src={`/items/${img}.webp`} alt={`ציור: ${n}`} width={400} height={400} loading="lazy" /></div>;
  return <div className={big ? "dr-p dr-big" : "dr-p"}><svg viewBox="0 0 100 100" className="k-art" role="img" aria-label={`ציור: ${n}`} dangerouslySetInnerHTML={{ __html: a ?? "" }} /></div>;
}
