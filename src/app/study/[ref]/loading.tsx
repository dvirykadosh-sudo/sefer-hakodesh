// מסך טעינה: שלד של מסך הלימוד (כותרת, סרגל, קטעים) — הפריסה לא קופצת כשהטקסט מגיע
export default function Loading() {
  return (
    <div role="status" aria-live="polite" aria-label="טוענים את הטקסט" className="mx-auto max-w-3xl px-4 py-6" data-study-skeleton>
      <div className="flex items-center gap-3">
        <div className="shimmer h-9 w-9 rounded-full" />
        <div className="shimmer h-8 w-44 rounded-xl" />
        <div className="shimmer h-9 w-9 rounded-full" />
        <div className="ms-auto flex gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="shimmer h-8 w-8 rounded-full" />
          ))}
        </div>
      </div>
      <div className="shimmer mt-4 h-2 w-full rounded-full" />
      <div className="mt-6 space-y-4">
        {[92, 78, 88, 64, 84, 70].map((w, i) => (
          <div key={i} className="flex gap-4 rounded-2xl px-4 py-3">
            <div className="shimmer mt-1 h-8 w-8 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2.5">
              <div className="shimmer h-5 rounded-lg" style={{ width: `${w}%` }} />
              <div className="shimmer h-5 rounded-lg" style={{ width: `${w - 22}%` }} />
            </div>
          </div>
        ))}
      </div>
      <p className="sr-only">פותחים את הספר…</p>
    </div>
  );
}
