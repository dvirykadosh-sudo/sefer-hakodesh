import { packList } from "@/lib/packs";
export const dynamic = "force-static";
export const GET = () => Response.json(packList());
