/** סמל האתר: ספר פתוח, צורה אחת מלאה בצבע המוביל — חד גם ב-16 פיקסלים */
export default function BrandEmblem({ size = 56, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden className={`text-accent ${className}`} fill="currentColor">
      <path d="M15.200 8.200C12.300 6.200 8.300 5.500 3 5.700v18.600c5.300-.2 9.300.5 12.200 2.500zM16.800 8.200c2.900-2 6.900-2.700 12.200-2.500v18.600c-5.300-.2-9.300.5-12.200 2.500z" />
    </svg>
  );
}
