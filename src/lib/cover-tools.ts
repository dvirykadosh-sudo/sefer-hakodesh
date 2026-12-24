import { toast } from "./toast";

const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => no(new Error("הכריכה לא נטענה"));
    im.src = src;
  });

/** טפט לטלפון (1080 על 2160): הכריכה במרכז, ומאחוריה אותו ציור מוגדל ומטושטש. נוצר בדפדפן */
export async function phoneWallpaper(src: string, name: string): Promise<void> {
  try {
    const im = await load(src);
    const [W, H] = [1080, 2160];
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const x = c.getContext("2d")!;
    const k = Math.max(W / im.width, H / im.height) * 1.15;
    x.filter = "blur(38px) brightness(.55)";
    x.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k);
    x.filter = "none";
    const w = 860;
    const h = (w * im.height) / im.width;
    x.shadowColor = "rgba(0,0,0,.6)";
    x.shadowBlur = 60;
    x.shadowOffsetY = 24;
    x.drawImage(im, (W - w) / 2, (H - h) / 2 + 90, w, h);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.92));
    if (!blob) throw new Error("הטפט לא נוצר");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${name}-wallpaper.jpg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast("הטפט ירד למכשיר");
  } catch (e) {
    toast(e instanceof Error ? e.message : "הטפט לא נוצר", "⚠️");
  }
}

/** כרטיס "שבת שלום" (1080 על 1350) עם כריכת הפרשה: נשלח בתפריט השיתוף של הטלפון, ובמחשב יורד כתמונה */
export async function shabbatCard(src: string, he: string, id: string): Promise<void> {
  try {
    const [im] = await Promise.all([load(src), document.fonts.load('700 100px "Frank Ruhl Libre"', "שבת שלום")]);
    const [W, H] = [1080, 1350];
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const x = c.getContext("2d")!;
    const k = (W / im.width) * 1.25;
    x.filter = "blur(44px) brightness(.45)";
    x.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k);
    x.filter = "none";
    x.direction = "rtl";
    x.textAlign = "center";
    x.fillStyle = "#f3dfa8";
    x.font = '700 150px "Frank Ruhl Libre", serif';
    x.fillText("שבת שלום", W / 2, 190);
    const h = 930;
    const w = (h * im.width) / im.height;
    x.save();
    x.shadowColor = "rgba(0,0,0,.6)";
    x.shadowBlur = 50;
    x.shadowOffsetY = 20;
    x.drawImage(im, (W - w) / 2, 250, w, h);
    x.restore();
    x.fillStyle = "#f3eddf";
    x.font = '700 58px "Frank Ruhl Libre", serif';
    x.fillText(`פרשת ${he}`, W / 2, 1275);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.92));
    if (!blob) throw new Error("הכרטיס לא נוצר");
    const file = new File([blob], `shabbat-shalom-${id}.jpg`, { type: "image/jpeg" });
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast("הכרטיס ירד למכשיר");
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") return;
    toast(e instanceof Error && /[א-ת]/.test(e.message) ? e.message : "הכרטיס לא נוצר", "warning");
  }
}
