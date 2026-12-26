import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import TopHead from "@/components/ui/TopHead";
import { Part } from "@/components/ask/AnswerParts";
import { rateLimited } from "@/lib/api-utils";
import { startAnswer, type AskFeed } from "@/lib/ask-stream";
import { getAllDisputes } from "@/lib/disputes-server";

export const dynamic = "force-dynamic";
const description = "שתי שאלות זו לצד זו, כל תשובה מן המקורות שלה.";
export const metadata: Metadata = { title: "השוואה בין שתי תשובות", description, robots: { index: false } };

async function Brief({ feed }: { feed: AskFeed }) {
  const r = await feed.done;
  return r?.ans.brief ? <p className="mt-2 text-lg">{r.ans.brief}</p> : r && !r.ans.sections.length ? <p className="mt-2 text-muted">לא נמצאה תשובה במקורות.</p> : null;
}
export default async function Page({ searchParams }: { searchParams: Promise<{ a?: string; b?: string }> }) {
  const sp = await searchParams;
  const qs = [sp.a, sp.b].map((x) => (typeof x === "string" ? x.trim().slice(0, 200) : ""));
  const slow = qs.some(Boolean) && rateLimited(new Request("http://local/ask", { headers: await headers() }), "ask", 30, 60_000);
  const input = "w-full rounded-xl border border-line bg-surface px-4 py-3 text-lg outline-none focus:border-accent";
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <TopHead t="שתי תשובות זו מול זו" d={description} up={{ href: "/ask", label: "שאל" }} />
      <form className="no-print mt-6 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <input name="a" defaultValue={qs[0]} aria-label="השאלה הראשונה" placeholder="מה אומר רש״י על בראשית א א" className={input} maxLength={200} />
        <input name="b" defaultValue={qs[1]} aria-label="השאלה השנייה" placeholder="מה אומר רמב״ן על בראשית א א" className={input} maxLength={200} />
        <button className="btn btn-1">השוואה</button>
      </form>
      {slow ? <p className="mt-8 text-center">יותר מדי שאלות בדקה האחרונה. נסו שוב בעוד רגע.</p> : (
        <div className="ac mt-8" data-ask-compare>
          {qs.map((q, i) => {
            if (!q) return null;
            const feed = startAnswer(q, { getAllDisputes });
            return (
              <section key={i} className="ask-answer space-y-6" aria-label={q}>
                <div className="ac-q"><h2 className="font-serif text-3xl font-bold">{q}</h2><Suspense fallback={null}><Brief feed={feed} /></Suspense>
                  <Link href={`/ask?q=${encodeURIComponent(q)}`} className="no-print text-accent underline underline-offset-4">לתשובה המלאה</Link></div>
                <Suspense fallback={<div className="shimmer h-40 rounded-lg" aria-label="מחפשים במקורות" />}><Part feed={feed} i={0} /></Suspense>
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}
