/** סמל "ספר הקודש": ספר פתוח תחת כוכב קרניים — SVG חד, צבעים מתוך ערכת הנושא (--gold) */
export default function BrandEmblem({ size = 56, glow = true, className = "" }: { size?: number; glow?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="סמל ספר הקודש" className={`${glow ? "brand-emblem-glow" : ""} ${className}`} fill="none">
      <defs>
        <linearGradient id="be-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--gold)" stopOpacity="1" />
          <stop offset="1" stopColor="var(--gold)" stopOpacity=".62" />
        </linearGradient>
      </defs>
      <g stroke="url(#be-g)" strokeWidth="1.6" strokeLinecap="round">
        <path d="M32 6v7M17 11l4 6M47 11l-4 6M8 23l7 2M56 23l-7 2" opacity=".85" />
        <circle cx="32" cy="24" r="5.2" fill="url(#be-g)" stroke="none" />
      </g>
      <path d="M32 54c-5-4.2-13.500-5.600-24-4.200V25.500c10.500-1.400 19 0 24 4.200 5-4.200 13.500-5.600 24-4.200V49.800C45.500 48.400 37 49.800 32 54Z" fill="url(#be-g)" fillOpacity=".16" stroke="url(#be-g)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M32 29.700V54" stroke="url(#be-g)" strokeWidth="1.8" />
      <path d="M13 31c5-.7 10 0 14 2.200M13 36.500c5-.7 10 0 14 2.200M51 31c-5-.7-10 0-14 2.200M51 36.500c-5-.7-10 0-14 2.200" stroke="url(#be-g)" strokeWidth="1.2" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}
