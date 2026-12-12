"use client";

import { useEffect, useState } from "react";
import { toast } from "@/lib/toast";

/** פס עליון כשאין חיבור, והודעה כשהחיבור חוזר */
export default function OnlineStatus() {
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    setOffline(!navigator.onLine);
    const down = () => setOffline(true);
    const up = () => {
      setOffline(false);
      toast("החיבור לאינטרנט חזר", "🌐");
    };
    window.addEventListener("offline", down);
    window.addEventListener("online", up);
    return () => {
      window.removeEventListener("offline", down);
      window.removeEventListener("online", up);
    };
  }, []);
  if (!offline) return null;
  return (
    <p role="alert" className="no-print fixed inset-x-0 top-0 z-[75] bg-sun px-3 py-1 text-center text-sm font-semibold text-[#2a1d0c]">
      📴 אין חיבור לאינטרנט — דפים ששמרתם לקריאה בלי רשת עדיין זמינים (<a href="/offline" className="underline">רשימה</a>)
    </p>
  );
}
