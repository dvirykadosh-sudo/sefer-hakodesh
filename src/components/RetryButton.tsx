"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export default function RetryButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button onClick={() => start(() => router.refresh())} disabled={pending} className="rounded-xl bg-accent px-4 py-2 font-semibold text-bg disabled:opacity-50">
      {pending ? "טוען…" : "נסו שוב"}
    </button>
  );
}
