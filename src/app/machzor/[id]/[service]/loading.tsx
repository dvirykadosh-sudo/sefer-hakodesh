export default function Loading() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8" aria-busy="true">
      <p role="status" className="py-10 text-center text-lg text-muted">התפילה נטענת</p>
      {Array.from({ length: 6 }, (_, i) => <div key={i} className="shimmer mb-6 h-28 rounded-lg" />)}
    </main>
  );
}
