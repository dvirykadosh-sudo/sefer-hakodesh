"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";

/** הופך את הספר שבראש הדף אל הכריכה האחורית ובחזרה */
export default function TurnBook() {
  const [back, setBack] = useState(false);
  return <button type="button" aria-pressed={back} data-turn-book onClick={() => { setBack(!back); dispatchEvent(new Event("sefer:turn-book")); }} className="press no-print mx-auto mt-8 flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4 font-semibold hover:border-accent"><Icon name="book" /> {back ? "הכריכה הקדמית" : "הכריכה האחורית"}</button>;
}
