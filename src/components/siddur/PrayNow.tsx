"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cityPref } from "@/lib/city-pref";
import { CITIES } from "@/lib/zmanim";
import { serviceNow } from "@/lib/siddur-day";

/** מעבר ישר לתפילה שזמנה עכשיו, לפי השעה והעיר שנבחרה. הכול במכשיר */
export default function PrayNow({ names }: { names: Record<string, string> }) {
  const router = useRouter(), [id, setId] = useState<string | null>(null);
  useEffect(() => { const c = CITIES.find((x) => x.id === cityPref.get().city) ?? CITIES[0], s = serviceNow(new Date(), c).id; setId(s); router.replace(`/siddur/${s}`); }, [router]);
  return <p className="mt-6 text-2xl" role="status" data-pray-now={id ?? ""}>{id ? <>פותחים את {names[id]}. <Link href={`/siddur/${id}`} className="text-accent underline underline-offset-4">לא נפתח? לחצו כאן</Link></> : "בודקים איזו תפילה עכשיו…"}</p>;
}
