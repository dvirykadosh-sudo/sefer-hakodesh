import { toHebrewNumeral } from "./refs";
const O = ["", "ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שביעי", "שמיני", "תשיעי", "עשירי"];
/** פרק ראשון, פרק שני… ומאחד עשר ואילך: פרק י״א */
export const ordinal = (n: number) => `פרק ${O[n] ?? toHebrewNumeral(n)}`;
