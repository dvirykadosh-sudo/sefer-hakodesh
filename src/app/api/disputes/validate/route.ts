import { NextResponse } from "next/server";
import { validateDisputeLive } from "@/lib/dispute-validate";
import { cleanDisputeInput } from "@/lib/dispute-input";
import { apiError, badRequest, rateLimited, readJson, tooMany } from "@/lib/api-utils";

/** אימות מחלוקת מול Sefaria (לעורך ולטופס ההצעה) */
export async function POST(req: Request) {
  if (rateLimited(req, "validate", 30, 10 * 60_000)) return tooMany(600);
  const d = cleanDisputeInput(await readJson(req));
  if (!d) return badRequest();
  try {
    return NextResponse.json(await validateDisputeLive(d));
  } catch (e) {
    return apiError(e);
  }
}
