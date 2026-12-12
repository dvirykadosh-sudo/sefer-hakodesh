import { notFound, redirect } from "next/navigation";
import DisputeEditor from "@/components/disputes/DisputeEditor";
import { isAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { getCommentatorList } from "@/lib/disputes-server";
import { cleanDisputeInput } from "@/lib/dispute-input";

export const dynamic = "force-dynamic";
export const metadata = { title: "בדיקת הצעה", robots: { index: false } };

export default async function ReviewSuggestionPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect("/admin");
  const { id } = await params;
  const s = await prisma.suggestion.findUnique({ where: { id } });
  const d = s ? cleanDisputeInput(JSON.parse(s.payload)) : null;
  if (!s || !d) notFound();
  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-serif text-4xl font-bold">📥 הצעה של {s.authorName}</h1>
      <p className="mb-6 mt-1 text-muted">
        {s.status === "PENDING" ? "אפשר לערוך לפני האישור. לאחר האישור המחלוקת תתפרסם עם קרדיט למציע." : `ההצעה כבר ${s.status === "APPROVED" ? "אושרה" : "נדחתה"}.`}
      </p>
      <DisputeEditor mode="admin" initial={d} suggestionId={s.status === "PENDING" ? s.id : undefined} commentators={await getCommentatorList()} />
    </main>
  );
}
