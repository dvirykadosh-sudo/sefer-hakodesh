import Link from "next/link";

/** מקור אקראי מהספרייה */
export default function DiceLink() {
  return (
    <Link href="/random" prefetch={false} className="text-accent underline-offset-4 hover:underline" data-dice>
      מקור אקראי
    </Link>
  );
}
