"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** רענון הנתונים כל עשר דקות, בלי לטעון את הדף מחדש ובלי רענון כשהמסך מוסתר */
export default function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden) router.refresh(); }, 600_000);
    return () => clearInterval(t);
  }, [router]);
  return null;
}
