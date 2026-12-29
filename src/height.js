export const extent = 18432;
export const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export function seedRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const random = seedRandom(17177),
  table = Float32Array.from({ length: 65536 }, () => random() * 2 - 1);
export function noise(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z),
    i1 = (i + 1) & 255,
    i0 = i & 255,
    j0 = (j & 255) << 8,
    j1 = ((j + 1) & 255) << 8;
  let a = x - i,
    b = z - j;
  a = a * a * (3 - 2 * a);
  b = b * b * (3 - 2 * b);
  return (
    ((1 - a) * table[j0 + i0] + a * table[j0 + i1]) * (1 - b) +
    ((1 - a) * table[j1 + i0] + a * table[j1 + i1]) * b
  );
}
export function createHeight(buffer) {
  const data = new Int16Array(buffer),
    size = 1537;
  if (data.length !== size * size) throw Error('高程文件不完整');
  function raw(x, z) {
    const a = clamp(x / 24 + 768, 0, 1535.99999),
      b = clamp(z / 24 + 768, 0, 1535.99999);
    const i = a | 0,
      j = b | 0,
      p = j * size + i,
      u = a - i,
      v = b - j;
    return (
      0.25 *
      ((data[p] * (1 - u) + data[p + 1] * u) * (1 - v) +
        (data[p + size] * (1 - u) + data[p + size + 1] * u) * v)
    );
  }
  function height(x, z) {
    let h = raw(x, z);
    if (Math.abs(x) > 5900 || Math.abs(z) > 3700) return h;
    const rough =
      noise(0.031 * x, 0.027 * z) * 3.2 +
      noise(x * 0.071, z * 0.083) * 1.7 +
      noise(x * 0.284, z * 0.31) * 0.41;
    h += rough;
    if (z < -190 || z > 2400 || x > 3200) return h;
    const r = riverAt(x, z);
    if (r) {
      const deposit = noise(0.035 * x, 0.04 * z) * 1.8 + noise(0.13 * x, 0.125 * z) * 0.64;
      const d = r.gap + deposit;
      const bed = r.y - 3.68 + smooth(-14, 7, d) * 5.26 + Math.max(0, d - 5) * 0.18;
      h += (bed - h) * (1 - smooth(8, 76, d));
      if (d > 8 && d < 132) h = Math.max(h, r.y + 0.98 + 0.029 * d);
    }
    const bluff = Math.hypot((x - 661) / 166, (z - 1252) / 99);
    if (bluff < 1) {
      const base = -36.1 - 5.3 * smooth(0, 1, bluff) + rough * 0.37;
      h += (base - h) * (1 - smooth(0.53, 1, bluff));
    }
    for (const [u, y, v, w, d] of flats) {
      const a = Math.max(Math.abs(x - u) - w, Math.abs(z - v) - d);
      if (a < 26) h += (y - 0.41 - h) * (1 - smooth(0.4, 26, a));
    }
    const q = near(x, z);
    if (q) {
      const outside = q.d - q.width;
      h += (q.y - 0.65 - h) * (1 - smooth(2.25, 18.8, outside));
    }
    return h;
  }
  return { height, raw };
}
import { near, flats } from './route.js';
import { riverAt } from './river.js';
