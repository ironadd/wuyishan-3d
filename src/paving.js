// Bisect neighbouring tangents at each landing, so slab noses interlock at bends.
export function pave(g, m, paths, random) {
  for (const path of paths) {
    const { sections, width, style } = path;
    const climb = style === 'climb';
    const bridge = style === 'bridge';
    const W = width,
      depth = climb ? 1.95 : bridge ? 0.27 : 1.35;
    const mitre = (a, b) => {
      const s = 1 + (a.dx * b.dx + a.dz * b.dz) / (a.run * b.run);
      return [(-a.dz / a.run - b.dz / b.run) / s, (a.dx / a.run + b.dx / b.run) / s];
    };
    let lastY = sections[0].y;
    const rails = [[], []];
    let since = 10;
    for (let k = 0; k < sections.length; k++) {
      const p = sections[k],
        prev = sections[k - 1] || p,
        next = sections[k + 1] || p;
      const n0 = mitre(prev, p),
        n1 = mitre(p, next);
      const step = p.dy / p.n,
        run = p.run / p.n;
      function side(i, f, y) {
        const t = i / p.n;
        const [x, , z] = p.edge(i);
        return [x + f * ((1 - t) * n0[0] + t * n1[0]), y, z + f * ((1 - t) * n0[1] + t * n1[1])];
      }
      for (let i = 0; i < p.n; i++) {
        const y = p.y + step * (i + 0.5);
        const a = side(i, -W, y),
          b = side(i, W, y),
          c = side(i + 1, W, y),
          d = side(i + 1, -W, y);
        g.quad(m.paving[Math.floor(random() * 4)], a, b, c, d, 1.32, run * 0.6);
        const low = (pt, h = y - depth) => [pt[0], h, pt[2]];
        g.quad(m.base, a, d, low(d), low(a), run * 0.59, depth * 0.65);
        g.quad(m.base, c, b, low(b), low(c), run * 0.59, depth * 0.65);
        if (Math.abs(lastY - y) > 0.0001 || (!i && !k)) {
          const other = !i && !k ? y - depth : lastY;
          g.quad(m.base, a, low(a, other), low(b, other), b, 2, 0.25);
          if (i || k) g.quad(m.base, low(a), low(b), low(b, lastY - depth), low(a, lastY - depth));
        }
        if (i === p.n - 1 && k === sections.length - 1) g.quad(m.base, d, c, low(c), low(d));
        g.quad(m.base, low(d), low(c), low(b), low(a), 1.3, run * 0.6);
        lastY = y;
        // End the rail before an intersection or on open forecourts.
        if (since >= (climb ? 1.24 : bridge ? 1.14 : 1.77) || (!i && p.run > 4)) {
          for (let s = 0; s < 2; s++) rails[s].push(side(i, (s ? 1 : -1) * (W - 0.09), y));
          since = 0;
        }
        since += Math.hypot(step, run);
      }
    }
    for (const row of rails) {
      let prior = null;
      for (const [x, y, z] of row) {
        if ((x > 1733 && x < 1857 && z < 1440) || Math.hypot(x - 1771, z - 1361) < 5.8) {
          prior = null;
          continue;
        }
        const iron = climb || style === 'wood';
        const top = iron ? 0.89 : 0.94;
        const size = iron ? 0.074 : bridge ? 0.185 : 0.144;
        const bar = iron ? m.iron : m.stoneRail;
        g.box(bar, x, y + top * 0.44, z, size, top * 1.2, size);
        if (!iron) {
          g.box(m.cap, x, y + top, z, size * 1.28, 0.069, size * 1.28);
          if (bridge || random() < 0.09)
            g.oval(m.stoneRail, x, y + top + 0.099, z, size * 0.48, 0.098, size * 0.48, 0, 7, 4);
        }
        if (prior) {
          const [u, v, w] = prior;
          const len = Math.hypot(x - u, z - w);
          if (len > 0.32 && len < 3.1) {
            for (const h of [top - 0.083, 0.4]) {
              const start = [u, v + h, w],
                end = [x, y + h, z];
              const mid = [(x + u) / 2, (y + v) / 2 + h - (iron ? 0.07 * len : 0), (z + w) / 2];
              g.tube(
                bar,
                iron ? [start, mid, end] : [start, end],
                iron ? 0.027 : h > 0.6 ? 0.062 : 0.043,
                iron ? 5 : 4,
              );
            }
            if (bridge)
              for (let j = 1; j < 5; j++)
                g.pillar(
                  m.stoneRail,
                  u + ((x - u) * j) / 5,
                  v + ((y - v) * j) / 5 + 0.6,
                  w + ((z - w) * j) / 5,
                  0.048,
                  0.043,
                  0.41,
                  6,
                );
          }
        }
        prior = [x, y, z];
      }
    }
    g.flush('武夷山径');
  }
}
