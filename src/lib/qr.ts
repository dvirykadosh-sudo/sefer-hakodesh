// מקודד QR קטן (מצב בתים, תיקון שגיאות M, גרסאות 1–40) לפי ISO/IEC 18004. בלי תלויות ובלי שרת חיצוני.
// נבדק ב-selftest מול qrcode-terminal (שמגיעה עם npm).

const EC_PER_BLOCK = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28];
const BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49];

/** מספר המודולים שנשארים לנתונים ולתיקון (ביטים) */
function rawBits(v: number): number {
  let r = (16 * v + 128) * v + 64;
  if (v >= 2) {
    const n = Math.floor(v / 7) + 2;
    r -= (25 * n - 10) * n - 55;
    if (v >= 7) r -= 36;
  }
  return r;
}
const dataBytes = (v: number) => Math.floor(rawBits(v) / 8) - EC_PER_BLOCK[v] * BLOCKS[v];
const headerBits = (v: number) => 4 + (v < 10 ? 8 : 16);
/** הטקסט הארוך ביותר (בבתים) שאפשר לקודד */
export const QR_MAX_BYTES = Math.floor((dataBytes(40) * 8 - headerBits(40)) / 8);

function gfMul(a: number, b: number): number {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((b >>> i) & 1) * a;
  }
  return z;
}
function rsRemainder(data: number[], degree: number): number[] {
  const div = Array<number>(degree).fill(0);
  div[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      div[j] = gfMul(div[j], root);
      if (j + 1 < degree) div[j] ^= div[j + 1];
    }
    root = gfMul(root, 2);
  }
  const rem = Array<number>(degree).fill(0);
  for (const b of data) {
    const f = b ^ rem.shift()!;
    rem.push(0);
    div.forEach((c, i) => (rem[i] ^= gfMul(c, f)));
  }
  return rem;
}

function alignPositions(v: number): number[] {
  if (v === 1) return [];
  const n = Math.floor(v / 7) + 2;
  const step = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2;
  const out = [6];
  for (let p = v * 4 + 10; out.length < n; p -= step) out.splice(1, 0, p);
  return out;
}

const MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

function penalty(m: boolean[][]): number {
  const n = m.length;
  let p = 0;
  let dark = 0;
  const A = "10111010000";
  const B = "00001011101";
  for (let i = 0; i < n; i++) {
    for (const line of [m[i], m.map((r) => r[i])]) {
      let run = 1;
      for (let j = 1; j <= n; j++) {
        if (j < n && line[j] === line[j - 1]) run++;
        else {
          if (run >= 5) p += run - 2;
          run = 1;
        }
      }
      const s = line.map((b) => (b ? "1" : "0")).join("");
      for (let j = 0; j + 11 <= n; j++) {
        const w = s.slice(j, j + 11);
        if (w === A || w === B) p += 40;
      }
    }
    for (let j = 0; j < n; j++) {
      if (m[i][j]) dark++;
      if (i + 1 < n && j + 1 < n && m[i][j] === m[i][j + 1] && m[i][j] === m[i + 1][j] && m[i][j] === m[i + 1][j + 1]) p += 3;
    }
  }
  return p + Math.floor(Math.abs((dark * 20) / (n * n) - 10)) * 10;
}

/** מטריצת ה-QR (true = כהה), או null אם הטקסט ארוך מדי. mask — לבדיקות בלבד */
export function qrMatrix(text: string, mask?: number): boolean[][] | null {
  const bytes = [...new TextEncoder().encode(text)];
  let v = 1;
  while (v <= 40 && headerBits(v) + bytes.length * 8 > dataBytes(v) * 8) v++;
  if (v > 40) return null;

  // רצף הנתונים
  const cap = dataBytes(v);
  let bits = "0100" + bytes.length.toString(2).padStart(headerBits(v) - 4, "0") + bytes.map((b) => b.toString(2).padStart(8, "0")).join("");
  bits += "0".repeat(Math.min(4, cap * 8 - bits.length));
  bits += "0".repeat((8 - (bits.length % 8)) % 8);
  const data = (bits.match(/.{8}/g) ?? []).map((b) => parseInt(b, 2));
  for (let pad = 0xec; data.length < cap; pad ^= 0xec ^ 0x11) data.push(pad);

  // חלוקה לבלוקים, תיקון שגיאות ושזירה
  const total = Math.floor(rawBits(v) / 8);
  const nb = BLOCKS[v];
  const ec = EC_PER_BLOCK[v];
  const shortBlocks = nb - (total % nb);
  const shortData = Math.floor(total / nb) - ec;
  const blocks: number[][] = [];
  const ecs: number[][] = [];
  for (let i = 0, k = 0; i < nb; i++) {
    const d = data.slice(k, (k += shortData + (i < shortBlocks ? 0 : 1)));
    blocks.push(d);
    ecs.push(rsRemainder(d, ec));
  }
  const words: number[] = [];
  for (let i = 0; i <= shortData; i++) for (const b of blocks) if (i < b.length) words.push(b[i]);
  for (let i = 0; i < ec; i++) for (const e of ecs) words.push(e[i]);

  // תבניות קבועות
  const n = v * 4 + 17;
  const m = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  const fixed = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  const set = (x: number, y: number, on: boolean) => {
    if (x < 0 || y < 0 || x >= n || y >= n) return;
    m[y][x] = on;
    fixed[y][x] = true;
  };
  for (let i = 0; i < n; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]])
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        set(cx + dx, cy + dy, d !== 2 && d !== 4);
      }
  const al = alignPositions(v);
  al.forEach((ay, i) =>
    al.forEach((ax, j) => {
      const last = al.length - 1;
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }),
  );
  const format = (k: number) => {
    let r = k;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const f = ((k << 10) | r) ^ 0x5412;
    const bit = (i: number) => ((f >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6));
    set(8, 8, bit(7));
    set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(n - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, n - 15 + i, bit(i));
    set(8, n - 8, true);
  };
  format(0); // M = 00, ולכן הנתון הוא מספר המסכה עצמו
  if (v >= 7) {
    let r = v;
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const f = (v << 12) | r;
    for (let i = 0; i < 18; i++) {
      const on = ((f >>> i) & 1) === 1;
      const a = n - 11 + (i % 3);
      const b = Math.floor(i / 3);
      set(a, b, on);
      set(b, a, on);
    }
  }

  // הנתונים בזיגזג
  let i = 0;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < n; vert++)
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const y = ((right + 1) & 2) === 0 ? n - 1 - vert : vert;
        if (!fixed[y][x] && i < words.length * 8) {
          m[y][x] = ((words[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
          i++;
        }
      }
  }
  const apply = (k: number) => {
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fixed[y][x] && MASKS[k](x, y)) m[y][x] = !m[y][x];
  };
  let best = mask ?? 0;
  if (mask === undefined) {
    let low = Infinity;
    for (let k = 0; k < 8; k++) {
      apply(k);
      format(k);
      const p = penalty(m);
      if (p < low) [low, best] = [p, k];
      apply(k);
    }
  }
  apply(best);
  format(best);
  return m;
}

/** מסלול SVG אחד לכל המודולים הכהים (כולל שוליים של 4 מודולים) */
export function qrPath(m: boolean[][]): string {
  return m.map((row, y) => row.map((on, x) => (on ? `M${x + 4} ${y + 4}h1v1h-1z` : "")).join("")).join("");
}
