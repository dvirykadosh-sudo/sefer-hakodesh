import { notFound, redirect } from "next/navigation";
import DisputeEditor from "@/components/disputes/DisputeEditor";
import { isAdmin } from "@/lib/admin-auth";
import { dtoToSeed, getCommentatorList, getDispute } from "@/lib/disputes-server";

export const dynamic = "force-dynamic";
export const metadata = { title: "עריכת מחלוקת", robots: { index: false } };

export default async function EditDisputePage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect("/admin");
  const { id } = await params;
  const commentators = await getCommentatorList();
  if (id === "new") {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="mb-6 font-serif text-4xl font-bold">+ מחלוקת חדשה</h1>
        <DisputeEditor mode="admin" commentators={commentators} />
      </main>
    );
  }
  const d = await getDispute(id, { admin: true });
  if (!d) notFound();
  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 font-serif text-4xl font-bold">✏️ עריכה: {d.topic}</h1>
      <DisputeEditor mode="admin" initial={dtoToSeed(d)} replaceId={d.id} commentators={commentators} />
    </main>
  );
}
