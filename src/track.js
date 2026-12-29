// The same centre lines define the stair meshes, grading masks and tour camera.
export function alignment(points, width = 1.58, style = 'stone') {
  if (style === 'stone') {
    const corners = [points[0]];
    for (let i = 1; i < points.length - 1; i++) {
      const a = points[i - 1],
        b = points[i],
        c = points[i + 1];
      const U = b[0] - a[0],
        V = b[2] - a[2],
        X = c[0] - b[0],
        Z = c[2] - b[2];
      const u = Math.hypot(U, V),
        v = Math.hypot(X, Z);
      const dot = (U * X + V * Z) / (u * v);
      const pad = Math.min(1.7, u * 0.21, v * 0.21);
      if (dot < 0.63 && (b[1] !== a[1] || b[1] !== c[1])) {
        corners.push([b[0] - (pad * U) / u, b[1], b[2] - (pad * V) / u], b, [
          b[0] + (pad * X) / v,
          b[1],
          b[2] + (pad * Z) / v,
        ]);
      } else corners.push(b);
    }
    points = [...corners, points.at(-1)];
  }
  const sections = [],
    walk = [],
    labels = [];
  let distance = 0;
  for (let k = 1; k < points.length; k++) {
    const [x, y, z, label] = points[k - 1],
      [X, Y, Z] = points[k];
    const run = Math.hypot(X - x, Z - z),
      rise = Y - y;
    if (run < 0.01) throw new Error('Overlapping control points');
    if (label) labels.push([label, [x, y, z]]);
    const n = Math.max(1, Math.ceil(Math.abs(rise) / 0.168), Math.ceil(run / 1.5));
    const edge = (i, h = y + (rise * i) / n) => [x + ((X - x) * i) / n, h, z + ((Z - z) * i) / n];
    const piece = { x, y, z, dx: X - x, dy: rise, dz: Z - z, run, n, width, style, distance, edge };
    sections.push(piece);
    if (k === 1) walk.push([x, y, z]);
    for (let i = 0; i < n; i++) walk.push(edge(i + 0.5));
    walk.push([X, Y, Z]);
    distance += Math.hypot(run, rise);
  }
  if (points.at(-1)[3]) labels.push([points.at(-1)[3], points.at(-1).slice(0, 3)]);
  return { sections, walk, labels, width, style };
}

export function trail(name, ...parts) {
  const walk = [],
    stops = [];
  for (const item of parts) {
    const reverse = Array.isArray(item),
      p = reverse ? item[0] : item;
    const path = reverse ? p.walk.slice().reverse() : p.walk;
    if (walk.length && !walk.at(-1).every((n, i) => Math.abs(n - path[0][i]) < 0.01))
      throw Error('Route break ' + name);
    walk.push(...path.slice(walk.length ? 1 : 0));
    for (const stop of reverse ? p.labels.slice().reverse() : p.labels)
      if (stops.at(-1)?.[0] !== stop[0]) stops.push(stop);
  }
  return { walk, name, stops, start: stops[0][0], end: stops.at(-1)[0] };
}

export function spatial(paths, margin = 20) {
  const cells = new Map();
  const cell = (x, z) => Math.floor(x / 16) + 65536 * Math.floor(z / 16);
  for (const p of paths)
    for (const s of p.sections) {
      const endX = s.x + s.dx,
        endZ = s.z + s.dz;
      for (let x = Math.min(s.x, endX) - margin; x <= Math.max(s.x, endX) + margin + 16; x += 16)
        for (let z = Math.min(s.z, endZ) - margin; z <= Math.max(s.z, endZ) + margin + 16; z += 16) {
          const key = cell(x, z);
          if (!cells.has(key)) cells.set(key, []);
          cells.get(key).push(s);
        }
    }
  return function nearest(x, z, alt = null) {
    let best = margin ** 2,
      found = null;
    const list = cells.get(cell(x, z));
    if (!list) return null;
    for (const s of list) {
      const u = x - s.x,
        v = z - s.z;
      const t = Math.min(1, Math.max(0, (u * s.dx + v * s.dz) / s.run ** 2));
      const d = (u - t * s.dx) ** 2 + (v - t * s.dz) ** 2;
      const y = s.y + s.dy * t;
      const score = d + (alt == null ? 0 : (y - alt) ** 2);
      if (score < best) {
        best = score;
        found = {
          d: Math.sqrt(d),
          y,
          width: s.width,
          style: s.style,
          t,
          s,
          dx: u - t * s.dx,
          dz: v - t * s.dz,
        };
      }
    }
    return found;
  };
}
