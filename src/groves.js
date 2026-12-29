import { canopy, crownMaterial } from './canopy.js';
import * as T from 'three';
import { river, riverAt, onBank } from './river.js';
import { near, flats } from './route.js';
import { noise, seedRandom } from './height.js';
import { levelAt } from './terrain.js';
// Woody outlines around the river bend are built from tapering forks and
// irregular leaf masses. Distant stands use the batched slope vegetation.
export function groves(g, m, height, scene) {
  const random = seedRandom(4597);
  const palette = [0x355522, 0x283c1d, 0x6b792f, 0x4a6624, 0x576e28, 0x708239].map((c, i) => {
    const mat = m.shrub.clone();
    mat.color.setHex(c);
    mat.name = '林冠 ' + i;
    mat.roughness = 0.939;
    return mat;
  });
  const pick = () => palette[Math.floor(random() * palette.length)];
  function tuft(x, y, z, r, mat, hi = false) {
    g.oval(
      mat,
      x,
      y,
      z,
      r,
      r * (0.54 + 0.41 * random()),
      r * 0.93,
      (random() - 0.5) * 1.27,
      hi ? 8 : 5,
      hi ? 5 : 3,
    );
    if (!hi) return;
    for (let k = 0; k < 5; k++) {
      const a = random() * 6.283;
      g.oval(
        random() > 0.57 ? mat : pick(),
        x + Math.sin(a) * r * 0.71,
        y + random() * r * 0.54,
        z + Math.cos(a) * r * 0.71,
        r * 0.46,
        r * 0.361,
        r * 0.55,
        random() - 0.47,
        5,
        3,
      );
    }
  }
  function tree(x, y, z, h, close = false) {
    const q = near(x, z, y);
    if (q && q.d < 3.35 + h * 1.3) return;
    if (!close) {
      tuft(x, y + h * 0.27, z, h * 0.47, pick());
      return;
    }
    const lean = h * (random() - 0.5) * 0.26;
    const trunk = [
      [x, y - 0.43, z],
      [x + lean * 0.5, y + h * 0.33, z],
      [x + lean, y + h * 0.66, z + h * 0.054],
      [x + lean * 0.72, y + h * 0.84, z],
    ];
    g.tube(m.pine, trunk, [0.045 * h, 0.032 * h, 0.018 * h, 0.004 * h], 6);
    const mat = pick();
    for (let i = 0; i < 8; i++) {
      const a = i * 2.41 + x * 0.21,
        dx = Math.sin(a) * h,
        dz = Math.cos(a) * h;
      const l = 0.43 - 0.033 * i;
      const end = [x + lean + dx * l, y + h * (0.56 + i * 0.051), z + dz * l];
      g.tube(
        m.sap,
        [trunk[i < 4 ? 1 : 2], [x + lean + dx * l * 0.58, end[1] - 0.08 * h, z + dz * l * 0.58], end],
        [h * 0.022, h * 0.013, 0.008],
        4,
      );
      tuft(...end, h * (0.151 + random() * 0.085), random() < 0.31 ? pick() : mat, true);
    }
  }
  function banks() {
    for (let i = 0; i < river.length; i++) {
      const p = river[i];
      const focus = p.x > 410 && p.x < 935 && p.z > 1000;
      for (const s of [-1, 1]) {
        const n = focus ? 12 : 3;
        for (let j = 0; j < n; j++) {
          const [x, , z] = onBank(p, s * (p.w + 2.86 + random() * 45));
          const u = x + random() * 7 - 3,
            v = z + random() * 7 - 3;
          if (
            (u > 540 && u < 640 && v > 1375) ||
            near(u, v)?.d < 10 ||
            flats.some(([x, , z, w, d]) => Math.abs(u - x) < w + 4 && Math.abs(v - z) < d + 4)
          )
            continue;
          if (riverAt(u, v)?.gap < 2.4) continue;
          const y = levelAt(u, v, height);
          if (y < p.y + 0.2 || y > p.y + 67 || Math.abs(height(u + 2, v) - y) > 3.1) continue;
          const h = 3 + random() * 6;
          tree(u, y - 0.55, v, h, focus && random() < 0.31);
        }
        if (i % 3 === 0 || focus) {
          const [x, , z] = onBank(p, s * (p.w + random() * 5 - 2));
          g.oval(
            m.weathered,
            x,
            p.y - 0.37,
            z,
            0.55 + random() * 1.85,
            0.43 + random() * 0.81,
            0.75 + random() * 1.41,
            random() - 0.5,
            6,
            4,
          );
        }
      }
      if (i % 180 === 0) g.flush('九曲溪岸');
    }
    for (let k = 0; k < 13; k++) {
      for (let i = 0; i <= 23; i++) {
        const x = 756 + i * 5.34,
          z = 1497 + k * 3.35 + Math.sin(i * 0.23) * 6;
        const y = levelAt(x, z, height);
        g.oval(k % 3 ? palette[3] : palette[4], x, y + 0.28, z, 3.33, 0.93, 1.17, 0, 8, 4);
      }
    }
    g.flush('溪南茶园');
  }
  // The canopy is split spatially to keep individual groves frustum cullable.
  function woodlands() {
    const leaf = crownMaterial();
    leaf.name = '林冠 · 常绿阔叶林';
    leaf.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec3 w = (vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
      float low=sin(w.x*1.29+sin(w.y*1.73))*cos(w.z*2.36+sin(w.x*1.51));
      float fine=sin(w.z*11.81+cos(w.y*12.8)+sin(w.x*5.))*sin(w.y*7.48+cos(w.x*13.9));
      diffuseColor.rgb *= .82 + .37*low+.30*fine;
      `,
      );
    };
    const undergrowth = canopy(3847);
    undergrowth.translate(0, -0.32, 0).scale(2.77, 1.83, 2.77);
    const rock = new T.Object3D();
    const chunks = new Map();
    for (const [x0, z0, W, D, count] of [
      [640, 1118, 382, 384, 4060],
      [588, 1174, 117, 144, 1043],
      [790, 993, 1284, 750, 10000],
      [1449, 870, 1174, 1115, 4800],
      [0, 421, 1915, 1300, 6400],
      [-2021, 654, 2731, 1100, 4500],
      [1769, 1314, 331, 267, 1640],
    ]) {
      for (let i = 0; i < count; i++) {
        const x = x0 + (random() - 0.5) * W,
          z = z0 + (random() - 0.5) * D;
        if (
          (x > 540 && x < 648 && z > 1375) ||
          flats.some(([u, , v, w, d]) => Math.abs(u - x) < w + 7 && Math.abs(v - z) < d + 8)
        )
          continue;
        const r = riverAt(x, z);
        if ((r && r.gap < 8) || near(x, z)?.d < 13) continue;
        if (noise(x * 0.019, z * 0.019) + 0.56 * noise(x * 0.069, z * 0.069) < -0.42) continue;
        const y = height(x, z);
        if (y < -42 || Math.abs(height(x + 2, z + 1) - y) > (x0 === 588 ? 10 : 5.2)) continue;
        const sz = 2.7 + random() * 4.33,
          chunk = (x >> 8) + ',' + (z >> 8);
        if (!chunks.has(chunk)) chunks.set(chunk, []);
        rock.position.set(x, y + sz * 0.24, z);
        rock.rotation.set(random() * 0.48, random() * 6.28, random() * 0.39);
        rock.scale.set(sz, sz * (0.61 + 0.42 * random()), sz * (0.85 + random() * 0.47));
        rock.updateMatrix();
        chunks.get(chunk).push([
          rock.matrix.clone(),
          pick()
            .color.clone()
            .multiplyScalar(0.52 + 0.36 * random()),
        ]);
      }
    }
    for (const items of chunks.values()) {
      const o = new T.InstancedMesh(undergrowth, leaf, items.length);
      o.name = '山地阔叶林';
      o.receiveShadow = true;
      items.forEach(([t, c], i) => {
        o.setColorAt(i, c);
        o.setMatrixAt(i, t);
      });
      scene.add(o);
    }
  }
  return { tree, banks, woodlands };
}
