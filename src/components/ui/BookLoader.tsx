/** מסך טעינה משותף: האותיות נאספות לשם האתר */
export default function BookLoader({ text = "פותחים את הספר…" }: { text?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[60vh] flex-col items-center justify-center gap-6" data-logo-loader>
      <div className="ld" aria-hidden>{[..."ספר הקודש"].map((c, i) => <i key={i} style={{ ["--i" as string]: i }}>{c}</i>)}</div>
      <p className=" text-center text-muted">{text}</p>
    </div>
  );
}
