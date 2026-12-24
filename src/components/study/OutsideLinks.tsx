import { outsideLinks } from "@/lib/outside-links";

/** קישורים להקלטות ולשיעורים באתרים אחרים, לפי הפרק */
export default function OutsideLinks({ urlRef, className }: { urlRef: string; className: string }) {
  const links = outsideLinks(urlRef);
  if (!links.length) return null;
  return (
    <div className="border-t border-line pt-1" data-outside-links>
      {links.map((l) => (
        <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={className}>
          {l.label} <span className="text-xs text-muted">{l.hint} ↗</span>
        </a>
      ))}
    </div>
  );
}
