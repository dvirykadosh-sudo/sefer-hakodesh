/** תמונה של הדף לשיתוף: טקסט במרכז ושני מפרשים מצדיו */
export async function dafImage(o: { title: string; sub: string; main: string; right?: { he: string; t: string }; left?: { he: string; t: string } }): Promise<Blob> {
  await Promise.all([document.fonts.load('700 40px "Frank Ruhl Libre"', "א"), document.fonts.load('400 40px "Frank Ruhl Libre"', "א"), document.fonts.load('400 24px "Noto Rashi Hebrew"', "א")]);
  const W = 1200, H = 1500, c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d")!; x.direction = "rtl";
  const g = x.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1000); g.addColorStop(0, "#f7edd6"); g.addColorStop(1, "#e2cda1"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = "#8a6430"; x.lineWidth = 3; x.strokeRect(28, 28, W - 56, H - 56); x.lineWidth = 1; x.strokeRect(38, 38, W - 76, H - 76);
  x.fillStyle = "#24190c"; x.textAlign = "center"; x.font = '700 54px "Frank Ruhl Libre", serif'; x.fillText(o.title, W / 2, 112); x.font = '400 28px "Frank Ruhl Libre", serif'; x.fillText(o.sub, W / 2, 154); x.fillRect(70, 176, W - 140, 2);
  const col = (t: string, right: number, w: number, y: number, max: number, font: string, lh: number) => {
    x.font = font; x.textAlign = "right"; let line = "", yy = y;
    for (const word of t.split(/\s+/)) {
      if (x.measureText(`${line} ${word}`).width > w && line) { if (yy + lh > max) { x.fillText(`${line}…`, right, yy); return; } x.fillText(line, right, yy); yy += lh; line = word; } else line = line ? `${line} ${word}` : word;
    }
    x.fillText(line, right, yy);
  };
  const side = 262, bottom = H - 110, head = (t: string, cx: number) => { x.font = '700 26px "Frank Ruhl Libre", serif'; x.textAlign = "center"; x.fillText(t, cx, 220); };
  if (o.right) { head(o.right.he, W - 70 - side / 2); col(o.right.t, W - 70, side, 262, bottom, '400 23px "Noto Rashi Hebrew", serif', 36); }
  if (o.left) { head(o.left.he, 70 + side / 2); col(o.left.t, 70 + side, side, 262, bottom, '400 23px "Noto Rashi Hebrew", serif', 36); }
  const mr = o.right ? 70 + side + 30 : 80, ml = o.left ? 70 + side + 30 : 80;
  col(o.main, W - mr, W - mr - ml, 240, bottom, '500 37px "Frank Ruhl Libre", serif', 58);
  x.textAlign = "center"; x.font = '400 24px "Frank Ruhl Libre", serif'; x.fillText("ספר הקודש", W / 2, H - 58);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("toBlob"))), "image/png"));
}
