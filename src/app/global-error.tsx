"use client";

/** שגיאה חמורה (גם ב-layout) — דף עצמאי בלי תלות בעיצוב האתר */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="he" dir="rtl">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#14100b", color: "#efe6d2", fontFamily: "system-ui, Arial, sans-serif", textAlign: "center" }}>
        <main style={{ padding: 24 }}>
          <p style={{ fontSize: 56, margin: 0 }} aria-hidden>
            <Icon name="scroll" />
          </p>
          <h1 style={{ color: "#e2b65c" }}>האתר נתקל בשגיאה</h1>
          <p>אפשר לנסות שוב, או לרענן את הדף.</p>
          <button onClick={reset} style={{ marginTop: 12, padding: "10px 22px", borderRadius: 999, border: 0, background: "#e2b65c", color: "#2a1d0c", fontWeight: 700, cursor: "pointer" }}>
            נסו שוב
          </button>
        </main>
      </body>
    </html>
  );
}import Icon from "@/components/ui/Icon";

