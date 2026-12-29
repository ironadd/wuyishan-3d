import { flats } from './route.js';
import { sides } from './geometry.js';
export function architecture(g, m, random, obstacles, tree) {
  const { at, box, pillar, tube, sheet, oval, panel, flush } = g;
  function hall(name, x, y, z, angle, scale = 1, grey = false) {
    const w = 3.65,
      d = 2.75,
      h = 3.42;
    const brick = grey ? m.paving[1] : m.lacquer;
    at(
      x,
      y,
      z,
      angle,
      () => {
        box(m.base, 0, 0.02, 0, 8.5, 0.38, 6.78);
        box(m.stoneRail, 0, 0.24, 0, 8.63, 0.14, 6.97);
        box(brick, 0, 1.85, -0.24, 7.24, 3.13, 4.86);
        for (const s of sides) {
          at(s * 3.65, 0, -0.15, (s * Math.PI) / 2, () => {
            box(brick, 0, 1.91, 0, 5.82, 3.22, 0.25);
            if (grey)
              for (let j = 0; j < 12; j++)
                for (let k = 0; k < 10; k++)
                  box(
                    m.paving[Math.floor(4 * random())],
                    -2.58 + k * 0.551 + (j % 2) * 0.244,
                    0.44 + j * 0.254,
                    0.133,
                    0.54,
                    0.239,
                    0.041,
                  );
            for (const t of sides) {
              box(brick, 0, 4.18, 0, 0.41, 1.69, 0.27);
              for (let i = 0; i < 4; i++)
                box(
                  m.paving[2],
                  t * (1.46 - i * 0.17),
                  3.66 + 0.43 * i,
                  0,
                  2.96 - i * 0.66,
                  0.52,
                  0.29,
                );
              tube(
                m.cap,
                [
                  [t * 3, 3.6, 0],
                  [t * 1.21, 4.28, 0],
                  [0, 5.21, 0],
                ],
                0.154,
                8,
              );
            }
          });
          for (let i = 0; i < 4; i++) {
            const X = s * (0.51 + i * 0.84);
            box(m.timber, X, 1.78, 2.225, 0.818, 2.85, 0.18);
            box(m.shade, X, 2.07, 2.33, 0.641, 1.62, 0.04);
            for (let k = -2; k <= 2; k++) box(m.frame, X + k * 0.118, 2.07, 2.36, 0.03, 1.6, 0.047);
            for (let k = -5; k <= 5; k++)
              box(m.timber, X, 2.07 + k * 0.138, 2.389, 0.64, 0.03, 0.033);
            box(m.frame, X, 0.86, 2.34, 0.64, 0.57, 0.06);
            if (!i) oval(m.brass, 0.211 * s, 1.34, 2.4, 0.067, 0.067, 0.054);
          }
          for (let i = 0; i < 2; i++) {
            const X = s * (i ? 3.41 : 1.65);
            pillar(grey ? m.paving[3] : m.lacquer, X, 1.91, 2.79, 0.128, 0.114, 3.19, 12);
            pillar(m.base, X, 0.46, 2.79, 0.19, 0.145, 0.31);
            for (let j = 0; j < 3; j++)
              box(m.timber, X, 3.08 + j * 0.16, 2.79, 0.46 + 0.29 * j, 0.114, 0.56 + 0.13 * j);
          }
          const W = grey ? 3.81 : 4.42,
            D = grey ? 3.42 : 3.85;
          function roof(u, v) {
            const end = Math.abs(u * 2 - 1),
              X = (u * 2 - 1) * (W - 0.13 * (1 - v));
            return [
              X,
              h + 0.18 + 1.66 * (1 - v) ** 1.55 + (0.16 + 0.35 * v) * end ** 6 * v,
              s * D * v,
            ];
          }
          sheet(m.tile, 34, 13, roof, 5, 2);
          for (let i = 0; i <= 44; i++) {
            const line = Array.from({ length: 10 }, (_, j) => roof(i / 44, j / 9));
            tube(i % 3 ? m.cap : m.tile, line, 0.053, 6);
            const [a, b, c] = line.at(-1);
            at(a, b, c, s === 1 ? 0 : Math.PI, () =>
              oval(m.cap, 0, -0.046, 0, 0.068, 0.075, 0.038, 0, 6, 4),
            );
          }
          tube(
            m.cap,
            Array.from({ length: 25 }, (_, i) => roof(i / 24, 1)),
            0.093,
            7,
          );
          const end = W * s;
          tube(
            m.cap,
            [
              [0, 5.24, 0],
              [end * 0.78, 5.24, 0],
              [end * 0.97, 5.34, 0],
              [end, 5.57, 0],
              [end * 0.97, 5.68, 0],
            ],
            [0.135, 0.134, 0.125, 0.111, 0.069],
            8,
            2,
          );
          for (const side of sides) {
            const line = Array.from({ length: 10 }, (_, j) => roof(side > 0 ? 1 : 0, j / 9));
            tube(m.paving[3], line, 0.12, 8);
            const [a, b, c] = line.at(-1);
            tube(
              m.cap,
              [
                [a, b, c],
                [a + 0.155 * side, b + 0.134, c + 0.096 * s],
                [a + 0.19 * side, b + 0.33, c + 0.19 * s],
              ],
              [0.104, 0.083, 0.05],
              7,
            );
          }
        }
        box(m.timber, 0, 3.014, 2.86, 7.44, 0.27, 0.24);
        box(m.frame, 0, 2.993, 3.032, 2.01, 0.62, 0.15);
        panel(m.lettering(name, 'plaque'), 0, 2.995, 3.12, 1.91, 0.566);
        for (let i = 0; i < 2; i++)
          box(m.paving[1], 0, 0.086 + 0.124 * i, 3.96 - 0.31 * i, 2.91, 0.165, 0.37);
      },
      scale,
    );
    flush(name);
    const W = scale * (angle ? 3.57 : 4.21),
      D = scale * (angle ? 4.15 : 3.68);
    obstacles.push([x - W, z - D, x + W, z + D, y + 5.68 * scale]);
  }
  function balustrade(x, y, z, X, Z, stone = true) {
    const length = Math.hypot(X - x, Z - z),
      n = Math.ceil(length / 1.86),
      run = length / n;
    at(x, y, z, Math.atan2(z - Z, X - x), () => {
      for (let i = 0; i <= n; i++) {
        const p = i * run,
          j = p + run / 2;
        box(m.paving[2], p, 0.48, 0, 0.188, 1.01, 0.188);
        box(m.stoneRail, p, 0.964, 0, 0.233, 0.089, 0.23);
        oval(m.stoneRail, p, 1.081, 0, 0.107, 0.123, 0.108, 0, 9, 5);
        pillar(m.cap, p, 1.21, 0, 0.059, 0.012, 0.082, 7);
        if (i === n) break;
        for (const Y of [0.185, 0.7, 0.9]) box(m.stoneRail, j, Y, 0, run - 0.152, 0.103, 0.149);
        for (const s of sides) {
          box(m.paving[1], j + s * run * 0.409, 0.442, 0, run * 0.079, 0.57, 0.137);
          box(m.stoneRail, j + s * run * 0.137, 0.379, 0, run * 0.34, 0.158, 0.12, s * -0.42);
          oval(m.stoneRail, j + s * run * 0.149, 0.466, 0, 0.141, 0.086, 0.064, s * -0.39, 8, 5);
        }
        oval(m.paving[2], j, 0.47, 0, 0.142, 0.207, 0.076, 0, 7, 5);
      }
    });
  }

  for (const [x, y, z, w, d] of flats) {
    box(m.base, x, y - 1.38, z, 2 * w, 2.4, 2 * d);
    box(m.paving[1], x, y - 0.094, z, 2 * w + 0.11, 0.18, 2 * d + 0.09);
  }
  flush('院落与观景平台');
  hall('天游阁', 0, 188, -7, 0, 1.52);
  hall('武夷精舍', -335, -19, 681, 0, 1.84);
  hall('止止庵', 1487, -6, 1168, 0, 1.9, true);
  hall('武夷宫', 1766, -36, 1278, 0, 2.22);
  hall('会仙阁', 1749, -36, 1317, Math.PI / 2, 1.49);
  hall('三清殿', 1790, -36, 1312, -Math.PI / 2, 1.53);
  for (const side of sides) {
    for (let i = 0; i < 5; i++) {
      const x = 1828 + side * 11,
        z = 1378 + i * 12;
      at(x, -36, z, (-side * Math.PI) / 2, () => {
        const white = i % 2 === 0;
        box(white ? m.plaster : m.timber, 0, 3.2, 0, 10.64, 6.4, 8.42);
        for (const t of sides) {
          box(m.plaster, t * 5.29, 3.57, 0, 0.33, 7.2, 9.45);
          box(m.cap, t * 5.29, 7.11, 0, 0.45, 0.26, 9.78);
          sheet(
            m.tile,
            12,
            6,
            (u, v) => [(u - 0.5) * 10.57, 6.36 + 1.84 * (1 - v) ** 1.48, t * 5.25 * v],
            5,
            2,
          );
          sheet(
            m.tile,
            9,
            4,
            (u, v) => [(u - 0.5) * 10.68, 3.37 - 0.32 * v, t * (4.12 + v * 1.02)],
            4,
            1,
          );
          for (let k = 0; k < 4; k++)
            box(m.tile, t * (4.48 - k * 0.52), 6.98 + 0.314 * k, 0, 0.79, 0.18, 9.5 - k * 1.18);
        }
        for (let j = -2; j <= 2; j++) {
          for (const Y of [1.62, 4.83]) {
            box(m.frame, j * 1.93, Y, 4.23, 1.74, 2.44, 0.086);
            box(m.shade, j * 1.93, Y, 4.302, 1.48, 2.21, 0.061);
            for (let k = -2; k <= 2; k++)
              box(m.timber, j * 1.93 + k * 0.276, Y, 4.36, 0.053, 2.23, 0.055);
            for (const t of sides) box(m.timber, j * 1.93, Y + t * 0.64, 4.37, 1.58, 0.043, 0.063);
          }
          pillar(m.lacquer, j * 1.93, 1.61, 4.81, 0.095, 0.091, 3.22, 8);
        }
        for (const t of sides) {
          oval(m.lacquer, t * 3.05, 2.59, 5.31, 0.29, 0.391, 0.29, 0, 10, 6);
          pillar(m.brass, t * 3.05, 2.145, 5.31, 0.061, 0.066, 0.17);
        }
        panel(
          m.lettering(['武夷岩茶', '茶寮', '山房', '竹艺', '宋街'][i], 'plaque'),
          0,
          2.75,
          5.24,
          1.95,
          0.49,
        );
      });
      obstacles.push([x - 5.35, z - 5.7, x + 5.35, z + 5.7, -27.25]);
    }
    flush('宋街 · 茶楼与商铺');
  }
  for (const [x, y, z, w] of [
    [0, 188, 16.69, 13.52],
    [565, -38.1, 1433.2, 12.2],
  ]) {
    if (x === 0) {
      balustrade(x - w, y, z, x - 3.5, z);
      balustrade(x + 3.5, y, z, x + w, z);
    } else if (x > 0) balustrade(x - w, y, z, x + w, z);
  }
  flush('临溪栏杆');
  // Lantern cables are anchored to the upper storeys above the eaves.
  for (const z of [1380, 1398, 1416, 1426]) {
    const sag = (x) => -30.32 + 0.015 * x * x;
    tube(
      m.iron,
      Array.from({ length: 25 }, (_, k) => [1820.8 + k * 0.6, sag(-7.2 + k * 0.6), z]),
      0.026,
      5,
    );
    for (let k = -3; k <= 3; k++) {
      const x = k * 1.61,
        y = sag(x);
      pillar(m.iron, 1828 + x, y - 0.22, z, 0.017, 0.017, 0.44, 5);
      oval(m.lacquer, 1828 + x, y - 0.73, z, 0.265, 0.347, 0.265, 0, 16, 8);
      pillar(m.brass, 1828 + x, y - 0.43, z, 0.144, 0.14, 0.08, 10);
      pillar(m.brass, 1828 + x, y - 1.031, z, 0.144, 0.14, 0.08, 10);
      pillar(m.lacquer, 1828 + x, y - 1.182, z, 0.061, 0.036, 0.24, 8);
    }
  }
  for (const s of sides)
    for (let k = 0; k < 6; k++) {
      const x = 1828 + 4.83 * s,
        z = 1372 + 12 * k;
      pillar(m.weathered, x, -35.64, z, 0.415, 0.592, 0.73, 14);
      pillar(m.base, x, -35.29, z, 0.62, 0.62, 0.088, 14);
      for (let i = 0; i < 10; i++)
        oval(
          m.shrub,
          x + random() * 0.57 - 0.33,
          -35 + random() * 0.52,
          z + random() * 0.68 - 0.37,
          0.39,
          0.46,
          0.33,
          random(),
          7,
          4,
        );
    }
  flush('宋街 · 灯影');
  for (const [x, z] of [
    [1745, 1289],
    [1743, 1300],
    [1755, 1293],
    [1752, 1336],
    [1743, 1345],
    [1759, 1346],
    [1784, 1341],
    [1794, 1345],
    [1798, 1290],
    [1785, 1289],
    [1792, 1329],
    [1739, 1322],
  ]) {
    pillar(m.base, x, -35.77, z, 3.16, 3.14, 0.48, 24);
    pillar(m.moss, x, -35.52, z, 2.88, 2.84, 0.08, 24);
    tree(x, -35.63, z, 7 + random() * 5, true);
    for (let i = 0; i < 23; i++) {
      const a = i * 2.399,
        r = 1.4 + random();
      oval(
        m.shrub,
        x + Math.cos(a) * r,
        -35.45 + random() * 0.71,
        z + Math.sin(a) * r,
        0.59,
        0.61,
        0.58,
        random() - 0.4,
        7,
        4,
      );
    }
  }
  for (const [x, z] of [
    [1758, 1299],
    [1778, 1299],
    [1758, 1328],
    [1783, 1328],
  ]) {
    at(x, -36, z, 0, () => {
      for (let i = 0; i < 3; i++)
        pillar(m.paving[i], 0, 0.125 + i * 0.213, 0, 0.95 - 0.16 * i, 0.87 - 0.16 * i, 0.263, 8);
      pillar(m.weathered, 0, 1.29, 0, 0.38, 0.28, 1.48, 10);
      pillar(m.paving[2], 0, 1.96, 0, 0.77, 0.77, 0.23, 8);
      pillar(m.brass, 0, 2.38, 0, 0.36, 0.36, 0.77, 8);
      for (let k = 0; k < 8; k++)
        pillar(
          m.frame,
          0.43 * Math.cos((k * Math.PI) / 4),
          2.38,
          0.43 * Math.sin((k * Math.PI) / 4),
          0.049,
          0.047,
          0.82,
          6,
        );
      pillar(m.stoneRail, 0, 2.91, 0, 0.853, 0.253, 0.391, 8);
      oval(m.base, 0, 3.18, 0, 0.16, 0.235, 0.16);
    });
  }
  for (const x of [1735, 1803]) {
    box(m.plaster, x, -34.79, 1315, 1.1, 2.44, 72);
    for (const s of sides) box(m.tile, x + 0.33 * s, -33.46, 1315, 0.9, 0.19, 72.4, -s * 0.29);
  }
  box(m.plaster, 1769, -34.79, 1279, 69, 2.44, 0.87);
  box(m.tile, 1769, -33.46, 1279, 69.4, 0.24, 1.28);
  flush('武夷宫 · 庭院与石灯');
}
