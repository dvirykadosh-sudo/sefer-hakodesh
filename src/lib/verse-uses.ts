import "server-only";
import { unstable_cache } from "next/cache";
import { getSegmentConnections, type ConnectionGroup } from "./sefaria";
/** איפה הובא הפסוק: תלמוד, מדרש, הלכה ועוד, לפי מפתח הקישורים של Sefaria */
export const verseUses = unstable_cache(async (base: string, v: number): Promise<ConnectionGroup[]> => getSegmentConnections(base, v, 200), ["verse-uses-1"], { revalidate: 604_800 });
