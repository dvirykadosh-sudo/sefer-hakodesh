/** סמל האתר: הכריכה של ספר הקודש, כספר קטן */
export default function BrandEmblem({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <span aria-hidden className={`lb-brand ${className}`} style={{ height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/covers/site-s.webp" alt="" width={300} height={423} />
    </span>
  );
}
