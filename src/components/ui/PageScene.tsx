export type SceneName = "library" | "shabbat" | "desk" | "beit-midrash" | "two-ways" | "path" | "zeraim" | "nashim" | "nezikin" | "kodashim" | "taharot" | "kotel" | "sinai" | "sukkah" | "seder" | "tishrei" | "species" | "spring" | "light-book" | "synagogue" | "noach" | "garden" | "ladder" | "sea" | "basket" | "tents" | "bedtime" | "land" | "pasture" | "study-room" | "olive" | "babylon" | "tzfat" | "chanukah" | "purim" | "lag-baomer" | "havdalah" | "vineyard" | "alley" | "shabbat-window" | "library-shelf" | "gate" | "storm" | "walls" | "carmel" | "brook" | "jericho" | "scroll-window" | "p-lech-lecha" | "p-vayera" | "p-chayei-sara" | "p-toldot" | "p-vayishlach" | "p-vayeshev" | "p-miketz" | "p-vayigash" | "p-vayechi" | "p-vaera" | "p-tazria" | "p-metzora" | "p-acharei-mot" | "p-kedoshim" | "p-behar" | "p-bechukotai" | "p-naso" | "p-behaalotcha" | "p-shelach" | "p-korach" | "p-chukat" | "p-balak" | "p-pinchas" | "p-matot" | "p-masei" | "p-devarim" | "p-vaetchanan" | "p-ekev" | "p-reeh";
/** הציור של כל סדר במשנה ובתלמוד */
export const SEDER_SCENE: Record<string, SceneName> = { "סדר זרעים": "zeraim", "סדר מועד": "shabbat", "סדר נשים": "nashim", "סדר נזיקין": "nezikin", "סדר קדשים": "kodashim", "סדר טהרות": "taharot" };
export const HOLIDAY_SCENE: Record<string, SceneName> = { "rosh-hashana": "tishrei", "yom-kippur": "synagogue", sukkot: "sukkah", "simchat-torah": "synagogue", "tu-bishvat": "species", pesach: "seder", shavuot: "sinai", "tisha-beav": "kotel", chanukah: "chanukah", purim: "purim", "lag-baomer": "lag-baomer" };
/** ציור לראש הדף של ספר בתנ״ך, לפי השם באנגלית */
export const BOOK_SCENE: Record<string, SceneName> = { Joshua: "jericho", "I Samuel": "brook", "I Kings": "carmel", Isaiah: "scroll-window", Jonah: "storm", Ezra: "walls", Nehemiah: "walls" };
/** ציור לתפילות: בוקר, אחר הצהריים, ערב, שבת ומועדים */
export const PRAYER_SCENE: Record<string, SceneName> = { "weekday-shacharit": "synagogue", "shabbat-shacharit": "synagogue", "weekday-mincha": "vineyard", "weekday-arvit": "alley", "bedtime-shema": "bedtime", "shabbat-candle-lighting": "shabbat-window", "kabbalat-shabbat": "shabbat-window", havdalah: "havdalah", hanukkah: "chanukah", purim: "purim", "counting-of-the-omer": "zeraim", "fast-days-and-mourning": "kotel" };
/** ציור לסיפור הפרשה, רק היכן שהוא מתאים לסיפור עצמו */
export const PARASHA_SCENE: Record<string, SceneName> = { bereshit: "garden", noach: "noach", vayetze: "ladder", shemot: "basket", beshalach: "sea", yitro: "sinai", bamidbar: "tents", "lech-lecha": "p-lech-lecha", vayera: "p-vayera", "chayei-sara": "p-chayei-sara", toldot: "p-toldot", vayishlach: "p-vayishlach", vayeshev: "p-vayeshev", miketz: "p-miketz", vayigash: "p-vayigash", vayechi: "p-vayechi", vaera: "p-vaera", tazria: "p-tazria", metzora: "p-metzora", "acharei-mot": "p-acharei-mot", kedoshim: "p-kedoshim", behar: "p-behar", bechukotai: "p-bechukotai", naso: "p-naso", behaalotcha: "p-behaalotcha", shelach: "p-shelach", korach: "p-korach", chukat: "p-chukat", balak: "p-balak", pinchas: "p-pinchas", matot: "p-matot", masei: "p-masei", devarim: "p-devarim", vaetchanan: "p-vaetchanan", ekev: "p-ekev", reeh: "p-reeh" };
export const KID_SCENE: Record<string, SceneName> = { ...HOLIDAY_SCENE, ...PARASHA_SCENE };
/** ציור פותח לרוחב הדף, שנמוג אל הרקע. קישוט בלבד: הכותרת והתוכן באים אחריו */
export default function PageScene({ name, y = "50%" }: { name: SceneName; y?: string }) {
  return (
    <div className="page-scene no-print" aria-hidden data-scene={name}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/scenes/${name}.webp`} srcSet={`/scenes/${name}-s.webp 800w, /scenes/${name}.webp 1600w`} sizes="100vw" alt="" width={1600} height={900} style={{ objectPosition: `50% ${y}` }} />
    </div>
  );
}
