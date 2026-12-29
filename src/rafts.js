import * as T from 'three';
import { river, onBank } from './river.js';
import { noise, smooth } from './height.js';
import { workshop } from './geometry.js';

export function boats(scene, m, seed) {
  const group = new T.Group(),
    g = workshop(group);
  // Small tip rise and bindings keep the individual stalks readable from the seats.
  const stalk = m.timber.clone();
  stalk.name = '毛竹';
  stalk.color.setHex(0xc49a51);
  const newer = stalk.clone();
  newer.color.setHex(0xd7b56b);
  const tie = m.iron.clone();
  tie.name = '捆扎';
  for (let i = -9; i <= 9; i++) {
    const x = i * 0.127,
      len = 8.12 - 0.094 * Math.abs(i) + seed() * 0.18;
    const bow = -len * 0.53,
      stern = len * 0.47;
    const points = [
      [x, 0.391, bow],
      [x, 0.251, bow + 0.41],
      [x, 0.177, bow + 0.89],
      [x, 0.096, -1.5],
      [x, 0.096, 2.7],
      [x, 0.153, stern],
    ];
    g.tube(i % 3 ? stalk : newer, points, 0.068, 7);
    for (let k = 0; k < 9; k++) {
      const z = -2.81 + 0.651 * k + seed() * 0.16,
        y = z < -1.5 ? 0.096 + (-z - 1.5) * 0.047 : 0.096;
      g.at(x, y, z, 0, () =>
        g.tube(
          m.timber,
          [
            [0, 0, -0.015],
            [0, 0, 0.015],
          ],
          0.071,
          6,
        ),
      );
    }
  }
  for (const z of [-2.48, -1.12, 0.68, 2.58]) {
    g.box(m.frame, 0, 0.193, z, 2.47, 0.082, 0.131);
    for (let i = -9; i <= 9; i += 3) g.box(tie, i * 0.125, 0.127, z, 0.053, 0.244, 0.145);
  }
  for (const z of [1.87, 0.53, -0.83])
    for (const x of [-0.64, 0, 0.64]) {
      for (const s of [-1, 1]) {
        for (const t of [-1, 1])
          g.pillar(m.timber, x + s * 0.252, 0.395, z + t * 0.23, 0.032, 0.029, 0.5, 6);
        g.tube(
          stalk,
          [
            [x + s * 0.252, 0.368, z + 0.23],
            [x + s * 0.252, 1.12, z + 0.31],
          ],
          0.033,
          6,
        );
      }
      for (let j = 0; j < 5; j++) g.box(newer, x, 0.66, z - 0.209 + j * 0.105, 0.56, 0.042, 0.088);
      for (let j = 0; j < 3; j++)
        g.box(stalk, x, 0.815 + j * 0.114, z + 0.264 + j * 0.011, 0.56, 0.089, 0.037);
    }
  g.tube(
    stalk,
    [
      [-1, 0.218, -2.78],
      [-1.06, 0.23, 3.07],
    ],
    0.031,
    7,
  );
  g.flush('九曲竹筏');
  group.name = '竹筏';
  for (let i = 0; i < river.length - 1; i++) {
    const p = river[i];
    if (i % 51 !== 19 && ![464, 1184, 1240, 1452, 1459, 1464, 1470, 1479].includes(i)) continue;
    const boat = group.clone();
    const d = (i % 2 ? 1 : -1) * (0.25 + seed() * 0.37) * p.w;
    boat.position.fromArray(onBank(p, d, 0.012));
    boat.rotation.y = Math.atan2(-p.tx, -p.tz);
    scene.add(boat);
  }
  const player = group.clone();
  player.visible = false;
  if (typeof window !== 'undefined') scene.add(player);
  return function ride(foot, heading) {
    player.visible = !!foot;
    if (!foot) return;
    player.position.set(foot.x, foot.y - 0.25, foot.z);
    player.rotation.y = heading + Math.PI;
  };
}
export function water(scene) {
  const pos = [],
    uv = [],
    color = [],
    ix = [],
    n = 22;
  const deep = new T.Color(0x125652),
    edge = new T.Color(0x75946a);
  const time = { value: 0 },
    rgb = new T.Color();
  for (let i = 0; i < river.length; i++) {
    const p = river[i];
    for (let j = 0; j <= n; j++) {
      const t = (j * 2) / n - 1;
      const [x, y, z] = onBank(p, t * (p.w + 6));
      const ripples = Math.sin(p.s * 1.17 + t * 2) * 0.015 + noise(x * 1.6, z * 1.6) * 0.031;
      pos.push(x, y + ripples, z);
      uv.push(t * 6, p.s / 9);
      rgb.copy(deep).lerp(edge, smooth(0.41, 1, Math.abs(t)) * 0.78);
      rgb.multiplyScalar(0.84 + 0.28 * noise(x / 27, z / 20) + 0.14 * noise(x * 0.45, z * 0.36));
      color.push(rgb.r, rgb.g, rgb.b);
      if (i && j) {
        const d = i * (n + 1) + j;
        ix.push(d - n - 2, d - n - 1, d, d - n - 2, d, d - 1);
      }
    }
  }
  const geo = new T.BufferGeometry();
  for (const [key, a, k] of [
    ['position', pos, 3],
    ['color', color, 3],
    ['uv', uv, 2],
  ])
    geo.setAttribute(key, new T.Float32BufferAttribute(a, k));
  geo.setIndex(ix);
  geo.computeVertexNormals();
  const mat = new T.MeshStandardMaterial({
    name: '九曲溪 · 碧水',
    vertexColors: true,
    roughness: 0.14,
    metalness: 0.26,
    side: T.DoubleSide,
  });
  mat.onBeforeCompile = (s) => {
    s.uniforms.flow = time;
    s.fragmentShader =
      'uniform float flow;\n' +
      s.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
 #include <normal_fragment_maps>
 vec3 a=(vec4(-vViewPosition,0.) * viewMatrix).xyz+cameraPosition;
 a.x += sin(a.z*.16+flow*.17)*1.19+sin(a.z*.87+a.x*.75)*.29;
 a.z += .34*cos(a.x*.42+a.z*.19)+.81*sin(a.x*.64-a.z*.32+flow*.21);
 float b=sin(a.x*2.43+a.z*1.6-flow*2.8+sin(a.z*3.31+flow));
 float d=sin(a.x*6.75-a.z*3.42+flow*1.1+sin(1.51*a.x-flow));
 float c=sin(5.18*a.z+1.03*a.x-flow*2.34+2.43*b);
 vec3 drift=mat3(viewMatrix)*vec3(.039*b+.016*c,0.,.035*c+.021*d);
 normal=normalize(normal+drift);
 float fres=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.048,.146,.134),.47*fres);
 `,
      );
  };
  const o = new T.Mesh(geo, mat);
  o.name = '九曲溪 · 星村至武夷宫';
  o.receiveShadow = true;
  scene.add(o);
  return (t) => {
    time.value = t;
  };
}
