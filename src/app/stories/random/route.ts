import { redirect } from "next/navigation";
import { STORIES } from "@/lib/stories";
export const dynamic = "force-dynamic";
export function GET(req: Request) {
  const not = new URL(req.url).searchParams.get("not");
  const pool = STORIES.filter((s) => s.id !== not);
  redirect(`/stories/${pool[Math.floor(Math.random() * pool.length)].id}`);
}
