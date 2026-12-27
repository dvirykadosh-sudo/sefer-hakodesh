"use client";
import { useEffect, useRef } from "react";

/** שדה שמולא לפני שהדף סיים להיטען: הערך כבר מוצג למשתמש, אבל האירוע אבד. קוראים אותו פעם אחת אחרי הטעינה. */
export function useEarlyInput(set: (v: string) => void) {
  const ref = useRef<HTMLInputElement>(null), first = useRef(set);
  useEffect(() => { const v = ref.current?.value; if (v && v !== ref.current?.defaultValue) first.current(v); }, []);
  return ref;
}
