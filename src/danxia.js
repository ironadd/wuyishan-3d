import * as T from 'three';
import { noise, smooth, clamp } from './height.js';
import { near } from './route.js';
import { riverAt } from './river.js';
// Arcuate crowns, eroded feet, near-vertical joints and iron-rich faces.
export function sandstone(g, m, random, grove, obstacles) {
  const rock = m.rock;
  rock.vertexColors = true;
  rock.color.setHex(0xf2e0ca);
  rock.bumpScale = 0.22;
  const under = m.edge;
  under.color.setHex(0x85533f);
  function stain(geo, mat) {
    if (mat !== rock) return;
    const p = geo.attributes.position,
      n = geo.attributes.normal,
      c = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const wash =
        noise(x * 0.39 + z * 0.28, y * 0.045) +
        0.64 * noise(z * 0.73 - x * 0.65, y * 0.027) +
        0.35 * noise(x * 1.27 + z * 1.31, y * 0.19);
      const strata = noise((x * 0.29 - z * 0.31) * 0.084, y * 0.84 - 0.047 * x - 0.018 * z);
      const rust = 0.25 + 0.7 * noise((x - z) * 0.079, y * 0.11) + 0.23 * strata;
      const lichen = smooth(
        0.31,
        0.91,
        n.getY(i) + noise(x * 0.124, z * 0.14) * 0.28 + strata * 0.22,
      );
      const v = clamp(0.62 + wash * 0.27 + strata * 0.072 + n.getY(i) * 0.13, 0.12, 0.98);
      c.push(
        v * (1 - 0.58 * lichen),
        v * (0.82 - 0.185 * rust - 0.22 * lichen),
        v * (0.75 - 0.265 * rust - 0.52 * lichen),
      );
    }
    geo.setAttribute(
      'color',
      new T.Float32BufferAttribute(
        c.map((x) => clamp(x)),
        3,
      ),
    );
  }
  function mesa(name, x, z, base, top, w, d, leanX, leanZ, detail = 0) {
    const seed = random() * 39;
    const H = top - base;
    const facets = [45, 88, 134][detail],
      levels = [42, 98, 166][detail];
    const flare = (t) =>
      0.96 +
      0.35 * (1 - smooth(0.0, 0.31, t)) +
      0.14 * (1 - smooth(0.02, 0.067, t)) -
      0.086 * smooth(0.78, 0.98, t) -
      0.124 * smooth(0.942, 1, t) +
      0.047 * Math.sin(7 * t + seed);
    function sample(u, t) {
      const a = u * Math.PI * 2;
      const X = Math.sin(a),
        Z = Math.cos(a),
        dx = Math.sign(X) * Math.abs(X) ** 0.788,
        dz = Math.sign(Z) * Math.abs(Z) ** 0.788;
      const k = flare(t);
      const cx = x + leanX * t,
        cz = z + leanZ * t;
      const x0 = x + dx * w,
        z0 = z + dz * d,
        y0 = base + H * t;
      const weather = noise(x0 * 0.072 - y0 * 0.003 + seed, z0 * 0.061 + seed - y0 * 0.0027);
      const flow = noise(z0 * 0.162 + seed + x0 * 0.173, y0 * 0.013 + x0 * 0.05);
      const joints = smooth(0.09, 0.003, Math.abs(flow + 0.12 * weather)) * 3.6;
      const detail = noise(x0 * 0.32 + z0 * 0.26, y0 * 0.22 + seed);
      const strata = noise(x0 * 0.034 + z0 * 0.017, y0 * 0.46 - z0 * 0.04);
      const front = weather * 0.085 + 0.038 * flow + 0.022 * detail + 0.016 * strata;
      const radius =
        k +
        front +
        (detail === 2 ? 0.084 : 0.042) *
          (Math.sin(a * 17 + 2.2 * weather + t) + Math.sin(a * 9 + flow * 3 - t)) +
        0.076 * noise(x0 * 0.067 + seed, z0 * 0.084 + y0 * 0.011);
      const xx = cx + dx * (w * radius - joints),
        zz = cz + dz * (d * radius - joints);
      const yy =
        y0 +
        (weather * 0.092 + flow * 0.027) * Math.min(36, w, d) * smooth(0.71, 1, t) +
        detail * 0.18;
      return [xx, yy, zz];
    }
    g.sheet(
      rock,
      facets,
      levels,
      (u, t, i, j) => {
        const p = sample(u, t);
        if (
          j > levels * 0.31 &&
          i < facets &&
          random() < (detail ? 0.004 : 0.008) &&
          noise(p[0] * 0.1, p[1] * 0.12 + p[2] * 0.07) > 0.14
        )
          grove(...p, 0.64 + random() * 1.32, false);
        return p;
      },
      Math.max(2, Math.round(((w + d) * Math.PI) / 14)),
      H / 16,
    );
    function cap(u, t) {
      const [X, Y, Z] = sample(u, 1),
        xx = X * (1 - t) + (x + leanX) * t,
        zz = Z * (1 - t) + (z + leanZ) * t;
      const yy =
        Y * (1 - t) +
        t * (top + 1.1) +
        Math.sin(t * 1.58) * Math.min(30, w * 0.178) +
        noise(xx * 0.15, zz * 0.14) * 1.3 * Math.sin(t * Math.PI);
      return [xx, yy, zz];
    }
    g.sheet(m.shrub, facets, 20, cap, w / 7, d / 6);
    g.flush(name, stain);
    const count = Math.min(detail ? 1210 : 160, Math.ceil(w * d * 0.28));
    for (let i = 0; i < count; i++) {
      const [X, Y, Z] = cap(random(), 1 - Math.sqrt(random()));
      grove(
        X,
        Y - 0.6,
        Z,
        (1.7 + random() * 3.81) * Math.min(2.75, 1 + w * 0.009),
        detail === 2 && i % 14 === 0,
      );
    }
    obstacles.push([x - w * 0.84, z - d * 0.84, x + w * 0.84, z + d * 0.84, top + 4]);
  }
  // Jade Girl Peak. Two ribs are offset from the trunk and crest at different heights.
  mesa('玉女峰', 671, 1256, -59, 73, 26.3, 33.3, 6.3, 6, 2);
  mesa('玉女峰 · 侧脊', 653, 1257, -51, 54, 12.5, 22.1, 3.8, 5, 1);
  mesa('玉女峰 · 临水岩', 687, 1271, -47, 45, 14, 19.5, 3.2, 1, 1);
  mesa('玉女峰 · 余脉', 614, 1191, -66, 28, 41, 52, 7, -11, 1);
  mesa('铁板嶂', 879, 1171, -65, 83, 68, 73, -6, 13, 1);
  mesa('大王峰', 1362, 765, -73, 295, 154, 150, 26, 19, 2);
  mesa('大王峰 · 东壁', 1432, 794, -50, 241, 100, 96, 13, -21, 1);
  mesa('大王峰 · 西壁', 1236, 781, -50, 254, 85, 125, 32, 2, 1);
  mesa('大王峰 · 天柱', 1342, 867, -51, 265, 61, 76, -16, -15, 1);
  mesa('大王峰 · 屏障', 1277, 960, -64, 156, 75, 99, 28, -30, 1);
  mesa('大王峰 · 岩腰', 1476, 940, -53, 136, 96, 122, -33, -16);
  mesa('小藏峰', 314, 874, -66, 97, 74, 115, -2, -8, 1);
  mesa('大藏峰', -454, 621, -44, 81, 62, 64, 7, -13, 1);
  mesa('晒布岩', -247, 215, -43, 158, 88, 105, 10, -13, 1);
  mesa('五曲山壁', -725, 406, -62, 59, 47, 48, -24, -16);
  for (const [x, z, top, w, d] of [
    [-906, 633, 101, 83, 92],
    [-867, 781, 87, 52, 74],
    [-1080, 591, 78, 79, 83],
    [-1262, 987, 151, 119, 116],
    [-1460, 326, 94, 61, 101],
    [-1512, 278, 149, 105, 119],
    [-1782, 407, 175, 151, 103],
    [-2464, 1020, 146, 131, 151],
    [-2181, 969, 81, 69, 86],
    [-2684, 976, 75, 115, 132],
    [-2834, 155, 155, 117, 150],
    [1137, 570, 220, 118, 135],
    [808, 528, 193, 112, 73],
    [820, 740, 163, 111, 129],
  ]) {
    mesa('九曲丹山', x, z, -63, top, w, d, 8, -6);
  }
}
