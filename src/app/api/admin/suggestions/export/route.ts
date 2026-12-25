import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/admin-auth";
import { csvText } from "@/lib/dispute-extras";

/** ייצוא הצעות הקהילה לעורך: /api/admin/suggestions/export?format=json|csv&status=PENDING|ALL */
export async function GET(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "נדרשת הרשאת עורך" }, { status: 403 });
  const sp = new URL(req.url).searchParams;
  const status = sp.get("status") === "ALL" ? undefined : "PENDING";
  const list = await prisma.suggestion.findMany({ where: status ? { status } : undefined, orderBy: { createdAt: "asc" } });
  const rows = list.map((s) => ({
    id: s.id,
    status: s.status,
    ref: s.ref,
    segment: s.segment,
    heRef: s.heRef,
    topic: s.topic,
    authorName: s.authorName,
    correctsDispute: s.disputeId,
    createdAt: s.createdAt.toISOString(),
    reviewedAt: s.reviewedAt?.toISOString() ?? null,
    reviewNote: s.reviewNote,
    dispute: JSON.parse(s.payload) as unknown,
  }));
  const stamp = new Date().toISOString().slice(0, 10);
  if (sp.get("format") === "csv") {
    const cell = (v: unknown) => `"${csvText(v).replace(/"/g, '""')}"`;
    const head = ["id", "status", "ref", "segment", "heRef", "topic", "authorName", "correctsDispute", "createdAt", "reviewedAt", "reviewNote"] as const;
    const csv = "﻿" + [head.join(","), ...rows.map((r) => head.map((h) => cell(r[h])).join(","))].join("\r\n");
    return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="suggestions-${stamp}.csv"`, "Cache-Control": "no-store" } });
  }
  return new NextResponse(JSON.stringify({ exportedAt: new Date().toISOString(), count: rows.length, suggestions: rows }, null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="suggestions-${stamp}.json"`, "Cache-Control": "no-store" },
  });
}
