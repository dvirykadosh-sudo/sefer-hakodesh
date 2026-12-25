/** מחלק מזמורים רצופים ל-n חלקים, קרובים ככל האפשר במספר הפסוקים. מחזיר [מ, עד] */
export function splitPsalms(len: number[], n: number): [number, number][] {
  const k = Math.max(1, Math.min(n, len.length)), sum = [0];
  for (const x of len) sum.push(sum[sum.length - 1] + x);
  const cost = Array.from({ length: k + 1 }, () => new Float64Array(len.length + 1).fill(Infinity)), from = Array.from({ length: k + 1 }, () => new Int16Array(len.length + 1)), avg = sum[len.length] / k;
  cost[0][0] = 0;
  for (let p = 1; p <= k; p++) for (let e = p; e <= len.length; e++) for (let s = p - 1; s < e; s++) { const c = cost[p - 1][s] + (sum[e] - sum[s] - avg) ** 2; if (c < cost[p][e]) { cost[p][e] = c; from[p][e] = s; } }
  const out: [number, number][] = [];
  for (let p = k, e = len.length; p > 0; p--) { const s = from[p][e]; out.unshift([s + 1, e]); e = s; }
  return out;
}
