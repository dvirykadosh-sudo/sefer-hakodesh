/** מסך טעינה משותף: חותם האתר (ס) עם טבעת זהב מסתובבת */
export default function BookLoader({ text = "פותחים את הספר…" }: { text?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[60vh] flex-col items-center justify-center gap-6" data-logo-loader>
      <div className="relative h-24 w-24" aria-hidden>
        <span className="logo-ring absolute inset-0 rounded-full" />
        <span className="seal absolute inset-3 flex items-center justify-center rounded-full font-serif text-4xl font-black">ס</span>
      </div>
      <p className="animate-bounce-soft text-center text-muted">{text}</p>
    </div>
  );
}
