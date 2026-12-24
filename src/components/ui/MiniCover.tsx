import { parseUrlRef } from "@/lib/refs";
import BookCover from "./BookCover";

/** כריכה קטנה ליד קישור למקום לימוד, לפי מראה המקום */
export default function MiniCover({ urlRef, className = "" }: { urlRef: string; className?: string }) {
  const b = parseUrlRef(urlRef)?.book;
  return b ? (
    <span aria-hidden className={`mini-cover block ${className}`}>
      <BookCover en={b.en} he={b.he} corpus={b.corpus} group={b.group} />
    </span>
  ) : null;
}
