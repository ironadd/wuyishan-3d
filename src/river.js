import { CatmullRomCurve3, Vector3 } from 'three';
// Catmull-Rom fitted by eye to the drainage lows of the site's DEM.
// Coordinates are east, south and half-width. Heights fall downstream.
const bends = [
  [-5220, -260, 32],
  [-4910, 212, 33],
  [-4740, 300, 34],
  [-4620, 492, 30, '九曲 · 星村码头'],
  [-4450, 840, 39],
  [-4300, 946, 42],
  [-4030, 951, 38],
  [-3800, 934, 36],
  [-3580, 949, 38, '八曲 · 平滩'],
  [-3370, 1040, 39],
  [-3140, 1280, 39],
  [-2910, 1390, 42],
  [-2590, 1409, 36],
  [-2300, 1461, 29, '七曲 · 石城'],
  [-2110, 1450, 26],
  [-2000, 1360, 29],
  [-1945, 1170, 35],
  [-1970, 962, 37],
  [-1920, 756, 41, '六曲 · 晒布岩'],
  [-1800, 664, 40],
  [-1580, 639, 43],
  [-1440, 652, 38],
  [-1360, 628, 33],
  [-1310, 512, 29],
  [-1280, 390, 32],
  [-1200, 335, 32],
  [-1050, 360, 34],
  [-905, 362, 31],
  [-793, 310, 30],
  [-746, 185, 29],
  [-661, 116, 26],
  [-564, 89, 28],
  [-463, 133, 32],
  [-379, 240, 32],
  [-373, 332, 29, '五曲 · 隐屏峰'],
  [-517, 461, 32],
  [-672, 611, 30],
  [-712, 742, 28],
  [-646, 857, 31],
  [-451, 880, 33],
  [-291, 918, 30],
  [-123, 1018, 25, '四曲 · 大藏峰'],
  [-48, 989, 25],
  [-29, 843, 27],
  [-31, 696, 27],
  [20, 579, 29],
  [158, 501, 33, '天游峰下'],
  [320, 475, 35],
  [460, 505, 31],
  [540, 596, 28],
  [551, 729, 30],
  [527, 879, 31],
  [415, 1058, 29, '三曲 · 小藏峰'],
  [391, 1125, 31],
  [412, 1256, 41],
  [477, 1352, 41],
  [585, 1380, 43],
  [690, 1366, 41, '二曲 · 玉女峰'],
  [822, 1318, 38],
  [956, 1295, 32],
  [1104, 1327, 34],
  [1247, 1389, 33],
  [1415, 1452, 36, '一曲 · 大王峰'],
  [1558, 1594, 37],
  [1705, 1641, 36],
  [1842, 1584, 35, '武夷宫下筏'],
  [2104, 1549, 48],
  [2380, 1703, 55],
  [2690, 2074, 61],
];
const curve = new CatmullRomCurve3(bends.map(([x, z, w]) => new Vector3(x, w, z)));
const points = [],
  stops = [];
let length = 0;
for (let i = 1; i < bends.length; i++) {
  const a = bends[i - 1],
    b = bends[i],
    n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 7);
  for (let j = 0; j < n; j++) {
    const v = curve.getPoint((i - 1 + j / n) / (bends.length - 1)),
      prev = points.at(-1);
    if (prev) length += Math.hypot(v.x - prev.x, v.z - prev.z);
    const p = { x: v.x, z: v.z, w: v.y, s: length };
    if (!j && a[3]) stops.push([a[3], points.length]);
    points.push(p);
  }
}
const cells = new Map(),
  key = (i, j) => i + 2048 * j;
for (let k = 0; k < points.length; k++) {
  const p = points[k],
    a = points[Math.max(0, k - 1)],
    b = points[Math.min(points.length - 1, k + 1)];
  const d = Math.hypot(b.x - a.x, b.z - a.z);
  p.y = -20.2 - (23.2 * p.s) / length;
  p.tx = (b.x - a.x) / d;
  p.tz = (b.z - a.z) / d;
  if (k + 1 === points.length) break;
  const next = points[k + 1];
  p.dx = next.x - p.x;
  p.dz = next.z - p.z;
  p.d2 = p.dx ** 2 + p.dz ** 2;
  for (let i = Math.floor((p.x - 150) / 48); i <= Math.floor((p.x + 150) / 48); i++)
    for (let j = Math.floor((p.z - 150) / 48); j <= Math.floor((p.z + 150) / 48); j++) {
      const id = key(i, j);
      if (!cells.has(id)) cells.set(id, []);
      cells.get(id).push(k);
    }
}
export function riverAt(x, z) {
  const group = cells.get(key(Math.floor(x / 48), Math.floor(z / 48)));
  if (!group) return null;
  let best = 135 ** 2,
    index = -1,
    f;
  for (const k of group) {
    const p = points[k];
    const X = x - p.x,
      Z = z - p.z;
    const t = Math.max(0, Math.min(1, (X * p.dx + Z * p.dz) / p.d2));
    const d = (X - p.dx * t) ** 2 + (Z - p.dz * t) ** 2;
    if (d < best) {
      index = k;
      best = d;
      f = t;
    }
  }
  if (index < 0) return null;
  const p = points[index],
    q = points[index + 1],
    w = p.w + (q.w - p.w) * f;
  const d = Math.sqrt(best);
  return { d, w, gap: d - w, y: p.y + (q.y - p.y) * f, index };
}
export const river = points;
export function onBank(p, d, h = 0) {
  return [p.x - p.tz * d, p.y + h, p.z + p.tx * d];
}
export function floatRoute(start, end, name) {
  const a = stops[start][1],
    b = stops[end][1];
  const walk = points.slice(a, b + 1).map((p) => onBank(p, 0, 0.25));
  const marks = stops.slice(start, end + 1).map(([label, k]) => [label, walk[k - a]]);
  return { name, walk, start: marks[0][0], end: marks.at(-1)[0], stops: marks, afloat: true };
}
