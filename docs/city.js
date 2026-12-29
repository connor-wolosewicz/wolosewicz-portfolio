/* Draws the city. You should not need to change this file to add work:
   edit entries.js instead. drawCity(buildings) returns the SVG as text and
   the spot where each building's label goes. */

function drawCity(buildings) {
  // The part of the drawing that visitors can move around in, in drawing units.
  const VIEW = { x: -1000, y: -620, w: 3400, h: 2120 };
  const K = 40, CX = 7.6, CY = 7.4, OX = 735, OY = 470;
  // City position (x, y, height) to a point in the drawing.
  const iso = (x, y, z = 0) => [OX + ((x - CX) - (y - CY)) * K, OY + ((x - CX) + (y - CY)) * K / 2 - z * K];

  let out = '';
  const f1 = v => +v.toFixed(1);
  const ring = a => 'M' + a.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z';
  const mix = (a, b, t) => {
    const h = s => (s.length < 7 && (s = '#' + [...s.slice(1)].map(c => c + c).join('')), [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)));
    a = h(a); b = h(b);
    return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
  };
  const poly = (a, c, extra = '') => { out += `<path d="${ring(a)}" fill="${c}" ${extra}/>`; };
  const quad = (x, y, w, d, z = 0) => [iso(x, y, z), iso(x + w, y, z), iso(x + w, y + d, z), iso(x, y + d, z)];
  const flat = (x, y, w, d, c, z = 0) => poly(quad(x, y, w, d, z), c);
  // Repeatable random numbers, so the city looks the same on every visit.
  let seed = 7;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // ---------- parts ----------
  // Outlines of everything solid, so moving cars can pass behind buildings.
  const solids = [];
  function solid(x, y, z, points) {
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    solids.push({ x, y, z, points, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] });
  }
  const solidBox = (x, y, z, w, d, h) => solid(x, y, z, [iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y, z), iso(x + w, y, z + h), iso(x, y, z + h), iso(x, y + d, z + h)]);
  const leftWall = (x, y, w, d, z, u, v) => iso(x + u * w, y + d, z + v);
  const rightWall = (x, y, w, d, z, u, v) => iso(x + w, y + d - u * d, z + v);

  function box(x, y, z, w, d, h, c, win, o = {}) {
    poly([iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], c);
    poly([iso(x + w, y + d, z), iso(x + w, y, z), iso(x + w, y, z + h), iso(x + w, y + d, z + h)], mix(c, '#26304f', .3));
    poly(quad(x, y, w, d, z + h), o.top || mix(c, '#ffffff', .45));
    if (h > .09) solidBox(x, y, z, w, d, h);
    if (!win) return;
    const fh = o.fh || .42, rows = Math.floor((h - .12) / fh);
    for (const [wall, len] of [[leftWall, w], [rightWall, d]]) {
      const n = Math.max(1, Math.round(len / (o.fw || .36)));
      let all = '';
      for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
        const a = (i + .22) / n, b = (i + .78) / n, v = .12 + r * fh, t = v + fh * .58;
        R(); R(); // keeps the skyline identical to the approved picture
        all += ring([wall(x, y, w, d, z, a, v), wall(x, y, w, d, z, b, v), wall(x, y, w, d, z, b, t), wall(x, y, w, d, z, a, t)]);
      }
      if (all) out += `<path d="${all}" fill="${wall === leftWall ? win : mix(win, '#1d2b4a', .28)}"/>`;
    }
  }
  function gable(x, y, z, w, d, h, c) {
    const a = iso(x, y + d / 2, z + h), b = iso(x + w, y + d / 2, z + h);
    poly([iso(x, y, z), iso(x + w, y, z), b, a], mix(c, '#ffffff', .15));
    poly([iso(x + w, y, z), iso(x + w, y + d, z), b], '#e9dcc2');
    poly([iso(x, y + d, z), iso(x + w, y + d, z), b, a], c);
    solid(x, y, z, [iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y, z), b, a]);
    solid(x, y, z, [iso(x, y, z), iso(x + w, y, z), b, a]);
  }
  function tree(x, y, s = 1, c = '#4e9b57') {
    const [a, b] = iso(x, y), r = K * .26 * s;
    solid(x, y, 0, [...Array(10)].map((_, i) => [a + r * Math.cos(i * .628), b - r * 1.7 + r * Math.sin(i * .628)]));
    out += `<ellipse cx="${f1(a + r * .5)}" cy="${f1(b + r * .1)}" rx="${f1(r)}" ry="${f1(r * .45)}" fill="#0b1b2a" opacity=".18"/><path d="M${f1(a)} ${f1(b)}v${f1(-r)}" stroke="#7a5638" stroke-width="${f1(r * .24)}"/><circle cx="${f1(a)}" cy="${f1(b - r * 1.7)}" r="${f1(r)}" fill="${mix(c, '#1b4540', .25)}"/><circle cx="${f1(a - r * .2)}" cy="${f1(b - r * 1.9)}" r="${f1(r * .74)}" fill="${c}"/>`;
  }
  function dome(x, y, z, r, c) {
    const [a, b] = iso(x, y, z), q = r * K * 1.22;
    solid(x - r, y - r, z, [...Array(13)].map((_, i) => [a + q * Math.cos(i * Math.PI / 12), b - q * 1.05 * Math.sin(i * Math.PI / 12)]).concat([[a - q * .7, b + q * .36], [a, b + q * .5], [a + q * .7, b + q * .36]]));
    solid(x, y, z, [[a - 2, b], [a - 2, b - q * 1.5], [a + 2, b - q * 1.5], [a + 2, b]]);
    out += `<path d="M${a - q} ${b}A${q} ${q * 1.05} 0 0 1 ${a + q} ${b}A${q} ${q * .5} 0 0 1 ${a - q} ${b}" fill="${c}"/><path d="M${a + q * .15} ${b - q * 1.03}A${q} ${q * 1.05} 0 0 1 ${a + q} ${b}A${q} ${q * .5} 0 0 1 ${a + q * .25} ${b + q * .48}Q${a + q * .65} ${b - q * .4} ${a + q * .15} ${b - q * 1.03}" fill="${mix(c, '#1d2b4a', .28)}"/><rect x="${a - 2}" y="${b - q * 1.5}" width="4" height="${q * .5}" fill="#e8b84a"/>`;
  }
  function cylinder(x, y, z, r, h, c) {
    const [a, b] = iso(x, y, z), q = r * K * 1.22, t = b - h * K;
    solid(x - r, y - r, z, [[a - q, t], [a, t - q / 2], [a + q, t], [a + q, b], [a, b + q / 2], [a - q, b]]);
    out += `<path d="M${a - q} ${t}V${b}A${q} ${q / 2} 0 0 0 ${a + q} ${b}V${t}" fill="${c}"/><path d="M${a + q * .2} ${t}V${b + q * .49}A${q} ${q / 2} 0 0 0 ${a + q} ${b}V${t}" fill="${mix(c, '#26304f', .3)}"/><ellipse cx="${a}" cy="${t}" rx="${q}" ry="${q / 2}" fill="${mix(c, '#ffffff', .45)}"/>`;
  }
  // A motorboat centered on x, y and pointing along (hx, hy): a list of
  // [outline, color], back to front. The moving ones in motion.js use it too.
  function motorboat(x, y, hx, hy, c) {
    const shapes = [], at = ([u, v, z]) => iso(x + hx * u - hy * v, y + hy * u + hx * v, z);
    const both = half => [...half, ...half.filter(p => p[1]).reverse().map(([u, v, z]) => [u, -v, z])];
    const shaded = (c, a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nu = (a[1] - b[1]) / l, nv = (b[0] - a[0]) / l; return mix(c, '#26304f', .32 * Math.max(0, hx * nu - hy * nv)); };
    // Sides between a lower and an upper outline, only those facing the viewer.
    const sides = (low, high, color) => low.forEach((p, i) => {
      const k = (i + 1) % low.length, q = [p, low[k], high[k], high[i]].map(at);
      if (q.reduce((s, [a, b], n) => s + a * q[(n + 1) % 4][1] - q[(n + 1) % 4][0] * b, 0) > 0) shapes.push([q, shaded(color(i), low[k], p)]);
    });
    const motor = () => { const m = [[-.5, .05], [-.62, .05], [-.62, -.05], [-.5, -.05]], z = h => m.map(p => [...p, h]); sides(z(.04), z(.28), () => '#4a5563'); shapes.push([z(.28).map(at), '#6b7785']); };
    const rim = both([[.64, 0, .3], [.46, .12, .27], [.22, .21, .24], [-.1, .24, .22], [-.52, .2, .22]]);
    const water = both([[.48, 0, 0], [.34, .08, 0], [.14, .15, 0], [-.12, .18, 0], [-.48, .16, 0]]);
    if (hx + hy > 0) motor();
    sides(water, rim, () => c);
    shapes.push([rim.map(at), mix(c, '#ffffff', .45)]);
    shapes.push([both([[.52, 0, .28], [.38, .09, .26], [.18, .16, .24], [-.1, .19, .22], [-.46, .155, .22]]).map(at), '#ead9b8']);
    // the cabin, with a raked windshield
    const foot = both([[.3, .05, .25], [.16, .14, .24], [-.18, .14, .22]]), roof = both([[.12, .04, .43], [.05, .115, .43], [-.2, .115, .43]]);
    sides(foot, roof, i => i === 2 ? '#f6f8fa' : '#7fb2cc');
    shapes.push([roof.map(at), '#ffffff']);
    if (hx + hy <= 0) motor();
    return shapes;
  }
  const boat = (x, y, c) => { for (const [a, k] of motorboat(x + .55, y + .25, 1, 0, c)) poly(a, k); };
  function line(a, b, c, w) { out += `<path d="M${a.map(f1)}L${b.map(f1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; }
  // An upright post that cars can pass behind.
  function post(x, y, z0, z1, c, w) {
    const a = iso(x, y, z0), b = iso(x, y, z1);
    line(a, b, c, w); solid(x, y, z0, [[a[0] - w / 2, a[1]], [a[0] + w / 2, a[1]], [b[0] + w / 2, b[1]], [b[0] - w / 2, b[1]]]);
  }

  // ---------- building styles ----------
  // Each has a label spot, and draws itself on a 4 by 4 lot. "ground" is the lot's color.
  const GRASS = '#8cc06a';
  // The four plain styles are white when a building is blank, painted otherwise.
  const plain = b => b.blank
    ? { wall: '#fbf8f1', win: null, leaf: '#f4efe4' }
    : { wall: b.color, win: mix(b.color, '#ffffff', .72), leaf: undefined };
  const moving = { crane: [], cupcake: [] }; // drawn in motion.js, on top of these buildings
  const STYLES = {
    tower: {
      label: [1.1, 1.1, 4.1],
      draw(x, y, b) {
        const p = plain(b);
        for (const [a, c, w, d, h] of [[.3, .3, 1.5, 1.5, 3.6], [2.2, .3, 1.5, 1.5, 2.4], [.3, 2.2, 1.5, 1.5, 2.1], [2.2, 2.2, 1.5, 1.5, 1.3]]) box(x + a, y + c, 0, w, d, h, p.wall, p.win);
      },
    },
    campus: {
      label: [2, 1.4, 1.9],
      draw(x, y, b) {
        const p = plain(b);
        box(x + .4, y + .5, 0, 3.1, 1.5, 1.5, p.wall, p.win); box(x + .4, y + 2.4, 0, 1.2, 1.1, .8, p.wall, p.win);
        for (const t of [2.2, 2.9, 3.6]) tree(x + t, y + 3.3, .85, p.leaf);
      },
    },
    studio: {
      label: [1.95, 1.95, 2.7],
      draw(x, y, b) {
        const p = plain(b);
        box(x + .5, y + .5, 0, 2.9, 2.9, .95, p.wall, p.win); box(x + .9, y + .9, .95, 2, 2, 1.4, p.wall, p.win);
        if (!b.blank) for (const t of [[.4, 3.7], [3.7, 3.6]]) tree(x + t[0], y + t[1], .85, p.leaf);
        if (b.blank) { // a crane, while it is under construction. Its arm moves: see motion.js
          const Y = '#e8a92e', m = [x + 3.65, y + 1];
          for (const s of [-.07, .07]) post(m[0] + s, m[1] - s, 0, 3.6, Y, 2.5);
          for (let z = .2; z < 3.5; z += .3) line(iso(m[0] - .07, m[1] + .07, z), iso(m[0] + .07, m[1] - .07, z + .3), Y, 1.5);
          moving.crane.push({ id: b.id, at: m });
        }
      },
    },
    lot: {
      label: [2, 2, 1.1],
      draw(x, y, b) {
        const p = plain(b);
        if (!b.blank) { box(x + .7, y + .7, 0, 2.6, 2.6, 1.6, p.wall, p.win); for (const t of [.6, 2, 3.4]) tree(x + t, y + 3.7, .8); return; }
        out += `<path d="${ring(quad(x + .6, y + .6, 2.8, 2.8))}" fill="none" stroke="#5b6b78" stroke-width="2.5" stroke-dasharray="9 7"/>`;
        line(iso(x + 2, y + 2), iso(x + 2, y + 2, 1), '#8f6636', 5);
        poly([iso(x + 1.4, y + 2, .65), iso(x + 2.6, y + 2, .65), iso(x + 2.6, y + 2, 1.05), iso(x + 1.4, y + 2, 1.05)], '#fffdf6', 'stroke="#8f6636" stroke-width="2"');
      },
    },
    townhall: {
      ground: GRASS, label: [2, 1.8, 3.4],
      draw(x, y) {
        flat(x + 1.6, y + 2.8, .8, 1.2, '#eee6d2');
        box(x + .4, y + .9, 0, 3.2, 1.9, 1.1, '#f3ead6', '#7d9cb4', { fw: .4, fh: .5 }); box(x + 1.2, y + 1, 1.1, 1.6, 1.6, .6, '#f3ead6', '#7d9cb4');
        cylinder(x + 2, y + 1.8, 1.7, .55, .4, '#f3ead6'); dome(x + 2, y + 1.8, 2.1, .6, '#4f9f94');
        for (const t of [.4, 1.2, 2.9, 3.6]) tree(x + t, y + 3.5, .8);
      },
    },
    garden: {
      ground: GRASS, label: [1.3, 1.3, 4.35],
      draw(x, y) {
        const o = { top: '#5fae5c' }, tiers = [[0, 3, 1.2], [1.2, 2.3, 1.3], [2.5, 1.5, 1.4]];
        for (const [z, w, h] of tiers) box(x + .4, y + .4, z, w, w, h, '#efe9dc', '#86b3bd', o);
        for (const p of [[.7, 3, 1.2], [1.5, 3, 1.2], [2.4, 3, 1.2], [3, 2.4, 1.2], [3, 1.5, 1.2], [3, .8, 1.2], [.8, 2.3, 2.5], [1.6, 2.3, 2.5], [2.3, 1.6, 2.5], [2.3, .9, 2.5], [.8, 1.4, 3.9], [1.4, .8, 3.9], [1.4, 1.5, 3.9]]) {
          const [a, b] = iso(x + p[0], y + p[1], p[2]);
          out += `<circle cx="${a}" cy="${b - 5}" r="9" fill="#3f8a4c"/><circle cx="${a - 2}" cy="${b - 7}" r="6" fill="#6fbf62"/>`;
        }
        for (const u of [.12, .5, .88]) for (const [z, w, h] of tiers) line(leftWall(x + .4, y + .4, w, w, z, u, h), leftWall(x + .4, y + .4, w, w, z, u, h * .35), '#5fae5c', 6);
        tree(x + 3.7, y + 3.6); tree(x + .5, y + 3.75, .8);
      },
    },
    maptower: {
      ground: '#cfe0cb', label: [2, 2, 6.25],
      draw(x, y) {
        box(x + .5, y + .5, 0, 3, 3, .8, '#58975f', '#dcefd8'); box(x + .9, y + .9, .8, 2.2, 2.2, 4.1, '#73b57b', '#e2f3e4', { fw: .44 });
        const z = 4.9, m = (a, b, w, d, c) => flat(x + .9 + a, y + .9 + b, w, d, c, z);
        m(.1, .1, 2, 2, '#f6efd9'); m(.1, 1.3, 1.2, .8, '#7cc6da'); m(.2, .2, .8, .8, '#8cc06a'); m(1.5, .3, .5, .6, '#e7a65b'); m(1.15, .1, .12, 2, '#e0523f'); m(.1, 1.1, 2, .12, '#fff');
        const [a, b] = iso(x + 2.1, y + 1.9, z), k = 1.25;
        out += `<path d="M${a} ${b}C${a - 6 * k} ${b - 14 * k} ${a - 15 * k} ${b - 20 * k} ${a - 15 * k} ${b - 31 * k}A${15 * k} ${15 * k} 0 0 1 ${a + 15 * k} ${b - 31 * k}C${a + 15 * k} ${b - 20 * k} ${a + 6 * k} ${b - 14 * k} ${a} ${b}" fill="#e0523f"/><circle cx="${a}" cy="${b - 31 * k}" r="${6 * k}" fill="#fff"/>`;
      },
    },
    library: {
      ground: GRASS, label: [2, 2, 2.7],
      draw(x, y) {
        box(x + .2, y + .4, 0, 3.5, 2.9, .18, '#c7d3e2'); box(x + .35, y + .55, .18, 3.1, 2.3, 1.35, '#bcd0e8', '#5d86b5', { fw: .52, fh: 1.15 });
        for (let i = 0; i < 7; i++) box(x + .42 + i * .46, y + 3, .18, .16, .16, 1.35, '#ffffff');
        box(x + .25, y + .45, 1.53, 3.35, 2.85, .2, '#f4f8fc'); gable(x + .25, y + .45, 1.73, 3.35, 2.85, .85, '#3d78b8');
        for (let i = 0; i < 3; i++) flat(x + 1.2, y + 3.3 + i * .16, 1.5, .14, i % 2 ? '#e9eef5' : '#c3cedd');
        tree(x + .35, y + 3.75, .8); tree(x + 3.6, y + 3.75, .8);
      },
    },
    office: {
      ground: '#d9e2d6', label: [1.4, 1.1, 4.15],
      draw(x, y) {
        const c = '#4f9f94';
        flat(x + 1.5, y + 3.1, .8, .9, '#eee6d2');
        box(x + .4, y + .5, 0, 3, 2.6, .8, '#efe9dc', '#5b8f94', { fw: .5, fh: .62 });
        box(x + .6, y + .7, .8, 2.6, 2.2, 2.1, c, '#d6efe9', { fw: .37, fh: .5 });
        box(x + .5, y + .6, 2.9, 2.8, 2.4, .1, '#efe9dc');
        box(x + 1.4, y + 3.1, .5, 1, .4, .07, '#2f6f68');
        // rooftop water tank, as on old Chicago lofts
        for (const [a, b] of [[1, 1], [1.5, 1], [1, 1.5], [1.5, 1.5]]) line(iso(x + a, y + b, 3), iso(x + a, y + b, 3.4), '#5a4634', 2.5);
        cylinder(x + 1.25, y + 1.25, 3.35, .34, .5, '#a8743f');
        const [a, b] = iso(x + 1.25, y + 1.25, 3.85), q = .34 * K * 1.22 + 2;
        out += `<path d="M${a - q} ${b}A${q} ${q / 2} 0 0 0 ${a + q} ${b}L${a} ${b - 15}Z" fill="#7a5638"/>`;
        box(x + 2.2, y + 1.6, 3, .7, .8, .3, '#b7bcc2');
        for (const t of [.4, 1, 2.9, 3.6]) tree(x + t, y + 3.6, .8);
      },
    },
    airport: {
      ground: '#c3c9cf', label: [1.1, .9, 2.5],
      draw(x, y) {
        flat(x, y, 4, .25, GRASS); flat(x, y, .25, 4, GRASS);
        box(x + .4, y + .45, 0, 3.2, .95, .75, '#f3ead6', '#6fa9c4', { fw: .32, fh: .6 });
        box(x + .35, y + .4, .75, 3.3, 1.05, .1, '#e9b949');
        cylinder(x + 1.1, y + .9, .8, .2, .95, '#f3ead6'); cylinder(x + 1.1, y + .9, 1.75, .36, .3, '#5b8fae'); cylinder(x + 1.1, y + .9, 2.05, .4, .07, '#e9b949');
        out += `<path d="${[0, 1, 2, 3, 4].map(i => ring(quad(x + .5 + i * .65, y + 3.72, .4, .07))).join('')}" fill="#fff"/>`;
        // the plane
        const P = (a, b, z) => iso(x + a, y + b, z), W = '#ffffff', S = '#c9d2dc';
        poly([P(.5, 2.4, 0), P(3.5, 2.4, 0), P(3.5, 2.95, 0), P(.5, 2.95, 0)], '#0b1b2a', 'opacity=".14"');
        poly([P(1.75, 2.5, .3), P(2.3, 2.5, .3), P(1.75, 1.5, .36), P(1.5, 1.5, .36)], S);
        poly([P(.62, 2.5, .5), P(.95, 2.5, .5), P(.7, 2.1, .54), P(.52, 2.1, .54)], S);
        box(x + .7, y + 2.5, .16, 2.3, .34, .34, W);
        poly([P(3, 2.84, .16), P(3.4, 2.72, .24), P(3.4, 2.72, .36), P(3, 2.84, .5)], W);
        poly([P(3, 2.84, .16), P(3, 2.5, .16), P(3, 2.5, .5), P(3, 2.84, .5)], S);
        poly([P(3, 2.84, .5), P(3, 2.5, .5), P(3.4, 2.62, .36), P(3.4, 2.72, .36)], '#eef2f6');
        poly([P(3, 2.84, .16), P(3.4, 2.72, .24), P(3.4, 2.72, .36), P(3, 2.84, .5)], W);
        poly([P(3, 2.5, .5), P(3.4, 2.62, .36), P(3.4, 2.72, .24), P(3, 2.84, .16)], '#dbe2e9', 'opacity=".5"');
        poly([P(2.8, 2.84, .36), P(3.05, 2.82, .36), P(3.05, 2.82, .45), P(2.8, 2.84, .45)], '#3b5a78');
        out += `<path d="${[...Array(8)].map((_, i) => ring([P(1 + i * .2, 2.84, .34), P(1.09 + i * .2, 2.84, .34), P(1.09 + i * .2, 2.84, .42), P(1 + i * .2, 2.84, .42)])).join('')}" fill="#3b5a78"/>`;
        poly([P(.72, 2.67, .5), P(1.2, 2.67, .5), P(.78, 2.67, 1.08), P(.56, 2.67, 1.08)], '#d9694f');
        poly([P(1.75, 2.84, .24), P(2.35, 2.84, .24), P(1.75, 3.85, .32), P(1.48, 3.85, .32)], '#e6ebf0', 'stroke="#c0cad4"');
        poly([P(.65, 2.84, .46), P(.98, 2.84, .46), P(.72, 3.25, .5), P(.54, 3.25, .5)], '#e6ebf0', 'stroke="#c0cad4"');
      },
    },
    bakery: {
      ground: '#ecdcc8', label: [2, 1.9, 3.15],
      draw(x, y, b) {
        box(x + .5, y + .5, 0, 2.9, 2.5, 1.4, '#e8a08c', '#fff3dc', { fw: .72, fh: 1.05 });
        box(x + .42, y + .42, 1.4, 3.06, 2.66, .14, '#fbf1e2');
        // striped awning
        for (let i = 0; i < 10; i++) poly([iso(x + .5 + i * .29, y + 3, 1.2), iso(x + .79 + i * .29, y + 3, 1.2), iso(x + .79 + i * .29, y + 3.5, .92), iso(x + .5 + i * .29, y + 3.5, .92)], i % 2 ? '#fffaf0' : '#c8453c');
        moving.cupcake.push({ id: b.id, at: [x + 2, y + 1.8, 1.54] });
        for (const t of [.35, 3.65]) tree(x + t, y + 3.6, .8);
      },
    },
    theater: {
      ground: '#ead9b0', label: [1.6, 1.5, 2.4],
      draw(x, y) {
        box(x + .4, y + .4, 0, 2.6, 2.8, 1.5, '#e9b949', '#fff3cf', { fw: .6, fh: .7 }); box(x + .8, y + .7, 1.5, 1.6, 1.7, .8, '#e9b949');
        poly([iso(x + .8, y + 3.2, .75), iso(x + 2.6, y + 3.2, .75), iso(x + 2.6, y + 3.75, .65), iso(x + .8, y + 3.75, .65)], '#c8453c');
        for (let i = 0; i < 8; i++) { const p = iso(x + .9 + i * .24, y + 3.75, .62); out += `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#fff6c8"/>`; }
        tree(x + 3.6, y + 3.6, .8); tree(x + 3.5, y + .5, .8);
      },
    },
  };

  // The boardwalk and piers are scenery: nothing to click.
  function pier() {
    const wood = '#c2955f', dark = '#8a6238', top = '#d9b27c', y0 = -4.05, y1 = 9.45, x1 = 16.15, docks = [1.2, 3, 4.8];
    // Every leg is the same length and thickness, evenly spaced, and a pier leaves from every other one.
    const leg = (x, y, up) => line(iso(x, y, up), iso(x, y, -.25), dark, 3);
    for (let k = 0; k <= 15; k++) { const y = y0 + k * .9; if (!docks.some(d => Math.abs(d + .15 - y) < .1)) leg(x1, y, 0); }
    box(15.02, y0, 0, x1 - 15.02, y1 - y0, .15, wood, null, { top });
    let planks = '';
    for (let y = y0 + .2; y < y1; y += .2) planks += 'M' + iso(15.02, y, .15).map(f1) + 'L' + iso(x1, y, .15).map(f1);
    out += `<path d="${planks}" stroke="#b98a5a" stroke-width=".8" opacity=".7"/>`;
    const lamp = y => {
      const [a, b] = iso(16, y, .95);
      line(iso(16, y, .15), [a, b], '#33424f', 2); out += `<circle cx="${a}" cy="${b}" r="4" fill="#fff3c4" stroke="#33424f"/>`;
    };
    const bench = y => { box(15.35, y, .15, .16, .6, .1, '#4f7f78'); };
    lamp(-3.2); bench(-2.4); lamp(-1.4); bench(-.6); lamp(.6);
    box(15.12, 2.2, .15, .75, 1.2, .7, '#f3ead6', '#3f9fc4'); gable(15.04, 2.12, .85, .91, 1.36, .4, '#2f7f9f');
    lamp(4.2); bench(5.6); lamp(6.4); bench(7.4); lamp(8.8);
    for (const y of docks) {
      box(x1, y, .03, 3, .3, .12, wood, null, { top });
      for (const x of [17.1, 18.05, 19]) leg(x, y + .32, .3);
    }
    boat(17, .5, '#ffffff'); boat(18.1, 1.7, '#e0523f'); boat(16.7, 2.3, '#ffffff'); boat(17.4, 3.5, '#f2c14b'); boat(17, 5.3, '#ffffff');
  }

  // ---------- ordinary city blocks ----------
  const PAINTS = ['#d8c3a5', '#c9cdd4', '#c98f73', '#b9c7cf', '#d9b48b', '#a9b4c2', '#e2d6c3'];
  const BRICKS = ['#a4523d', '#8f4636', '#b5654a', '#c9b79c', '#7f4a3c', '#bfb5a4', '#9c5a44']; // brick and greystone

  // A row of attached Chicago homes: flat roof and cornice, stone-trimmed bay
  // windows, raised front door with a stoop. "side" runs the row the other way.
  // With "rear" the homes face the street behind them, so we see their back
  // walls and wooden porches.
  function rowhomes(x, y, side, rear) {
    const n = 6, w = .56, deep = 1.05, floors = R() < .45 ? 3 : 2, h = .3 + floors * .4;
    const P = side ? (u, v, z) => iso(x + v, y + u, z) : (u, v, z) => iso(x + u, y + v, z);
    // Faces toward the viewer: a front (along the row), an end, and a top.
    const dark = c => mix(c, '#26304f', .3), lit = side ? dark : c => c, end = side ? c => c : dark;
    const front = (u, v, z, a, t) => ring([P(u, v, z), P(u + a, v, z), P(u + a, v, z + t), P(u, v, z + t)]);
    const flank = (u, v, z, d, t) => ring([P(u, v - d, z), P(u, v, z), P(u, v, z + t), P(u, v - d, z + t)]);
    const top = (u, v, z, a, d) => ring([P(u, v - d, z), P(u + a, v - d, z), P(u + a, v, z), P(u, v, z)]);
    const draw = (d, c) => { out += `<path d="${d}" fill="${c}"/>`; };
    const V = deep, stone = '#e6dcc6', homes = [...Array(n)].map(() => BRICKS[R() * 7 | 0]), u = i => i * w;
    const each = f => homes.map((c, i) => f(u(i), c)).join('');
    homes.forEach((c, i) => draw(front(u(i), V, 0, w, h), lit(c)));
    draw(flank(n * w, V, 0, V, h), end(homes[n - 1]));
    draw([.25, .62].map(k => [...Array(floors)].map((_, f) => flank(n * w, V - V * k + .1, .34 + f * .4, .14, .2)).join('')).join(''), end('#8fb0c4'));
    draw(top(0, V, h, n * w, V), '#8b8d90');
    draw(each(a => top(a + .2, V - .4, h + .01, .2, .22)), '#b9bcbf');
    if (side) solidBox(x, y, 0, V, n * w, h); else solidBox(x, y, 0, n * w, V, h);
    if (rear) {
      const levels = [...Array(floors)].map((_, f) => f), wood = '#b98d5e';
      draw(each(a => levels.map(f => front(a + .34, V, .2 + f * .4, .13, .22)).join('')), lit('#a9c8d8'));
      draw(each(a => levels.map(f => front(a + .1, V, .1 + f * .4, .13, .3)).join('')), lit('#5a4436'));
      draw(each(a => levels.map(f => top(a + .04, V + .16, .1 + f * .4, .26, .16)).join('')), '#d8b588');
      draw(each(a => levels.map(f => front(a + .04, V + .16, .05 + f * .4, .26, .05) + front(a + .04, V + .16, .2 + f * .4, .26, .025)).join('')
        + front(a + .04, V + .16, 0, .025, h - .1) + front(a + .275, V + .16, 0, .025, h - .1)), lit(wood));
      // a roof over the top porch, resting on the posts
      draw(each(a => top(a + .015, V + .19, h - .1, .31, .19)), '#9a9c9f');
      draw(each(a => front(a + .015, V + .19, h - .15, .31, .05)), lit(wood)); draw(each(a => flank(a + .325, V + .19, h - .15, .19, .05)), end(wood));
      draw(front(0, V, h, n * w, .04), lit('#d3c6b0')); // plain back edge; the cornice faces the street
      draw(top(0, .09, h + .04, n * w, .09), '#f3ecdc');
      return;
    }
    // doors, then the windows above them
    draw(each(a => front(a + .06, V, .16, .14, .3)), lit('#2c4a45'));
    draw(each(a => [...Array(floors - 1)].map((_, f) => front(a + .06, V, .7 + f * .4, .13, .22)).join('')), lit('#a9c8d8'));
    // bays
    homes.forEach((c, i) => draw(front(u(i) + .27, V + .1, 0, .27, h - .12), lit(mix(c, '#ffffff', .12))));
    draw(each(a => flank(a + .54, V + .1, 0, .1, h - .12)), end('#8a5a4a'));
    draw(each(a => top(a + .27, V + .1, h - .12, .27, .1)), stone);
    draw(each(a => [...Array(floors)].map((_, f) => front(a + .31, V + .1, .24 + f * .4, .08, .24) + front(a + .42, V + .1, .24 + f * .4, .08, .24)).join('')), lit('#a9c8d8'));
    // stoops and cornice
    draw(each(a => front(a + .04, V + .2, 0, .18, .14)), lit('#c9c0ae')); draw(each(a => flank(a + .22, V + .2, 0, .2, .14)), end('#c9c0ae')); draw(each(a => top(a + .04, V + .2, .14, .18, .2)), '#ded6c5');
    draw(front(0, V + .03, h - .08, n * w, .12), lit(stone)); draw(flank(n * w, V + .03, h - .08, V, .12), end(stone));
    draw(top(0, V + .03, h + .04, n * w, .09) + ring([P(n * w - .06, 0, h + .04), P(n * w, 0, h + .04), P(n * w, V, h + .04), P(n * w - .06, V, h + .04)]), '#f3ecdc');
  }

  // A sidewalk all the way around, with yards inside it.
  function yards(x, y) { flat(x, y, 4, 4, '#d9d3c4'); flat(x + .28, y + .28, 3.44, 3.44, '#9cc476'); }

  // Two rows back to back across an alley, each facing its own street.
  function rowhomeBlock(x, y) {
    yards(x, y);
    const side = R() < .4, at = (u, v, s) => side ? tree(x + v, y + u, s) : tree(x + u, y + v, s);
    if (side) flat(x + 1.86, y, .26, 4, '#8f949b'); else flat(x, y + 1.86, 4, .26, '#8f949b');
    for (const u of [.6, 2, 3.4]) at(u, .13, .6);
    if (side) rowhomes(x + .55, y + .32, true, true); else rowhomes(x + .32, y + .55, false, true);
    if (side) rowhomes(x + 2.33, y + .32, true); else rowhomes(x + .32, y + 2.33, false);
    for (const u of [.9, 2, 3.1]) at(u, 3.87, .6);
  }
  // Four houses, two on each street, with front walks to the sidewalk.
  function houses(x, y) {
    yards(x, y);
    const roofs = ['#b9573f', '#5b7285', '#a8743f', '#7d5a62'];
    for (const [a, b] of [[.45, .75], [2.3, .75], [.45, 2.25], [2.3, 2.25]]) {
      const streetSide = b > 2, door = x + a + .5;
      if (streetSide) flat(door + .02, y + b + 1, .2, 3.72 - b - 1, '#e6dfcf'); else flat(door + .02, y + .28, .2, b - .28, '#e6dfcf');
      box(x + a, y + b, 0, 1.25, 1, .62, ['#f0e2c4', '#dfe5e4', '#e9cfb4'][R() * 3 | 0], '#7f9fb3', { fw: .5, fh: .6 });
      if (streetSide) {
        const f = (u, z, w, h, c) => poly([iso(u, y + b + 1, z), iso(u + w, y + b + 1, z), iso(u + w, y + b + 1, z + h), iso(u, y + b + 1, z + h)], c);
        f(door - .03, 0, .31, .5, '#fffaf0'); f(door, 0, .25, .46, '#8c3f33');
        box(door - .05, y + b + 1, 0, .35, .16, .06, '#d5ccba');
      }
      gable(x + a - .08, y + b - .08, .62, 1.41, 1.16, .5, roofs[R() * 4 | 0]);
      tree(x + a + 1.5, y + b + (streetSide ? 1.2 : .1), .7);
    }
  }
  function park(x, y, kind = R() < .5 ? 'pond' : 'lawn') {
    flat(x, y, 4, 4, '#d9d3c4'); flat(x + .2, y + .2, 3.6, 3.6, '#7fb85f');
    if (kind === 'ballfield') {
      flat(x + 1.9, y + 1.9, 1.6, 1.6, '#d2a679'); flat(x + 2.15, y + 2.15, .95, .95, '#7fb85f');
      for (const p of [[2, 2], [3.2, 2], [2, 3.2], [3.2, 3.2]]) flat(x + p[0], y + p[1], .1, .1, '#ffffff');
      for (const p of [[.5, .6], [1.3, .5], [2.2, .5], [3.2, .6], [.5, 1.5], [1.2, 1.3], [.5, 2.5], [.7, 3.4]]) tree(x + p[0], y + p[1], .95);
      return;
    }
    flat(x + .2, y + 1.85, 3.6, .3, '#e6dcc0'); flat(x + 1.85, y + .2, .3, 3.6, '#e6dcc0');
    const [a, b] = iso(x + 2, y + 2);
    if (kind === 'pond') out += `<ellipse cx="${a}" cy="${b}" rx="50" ry="25" fill="#e6dcc0"/><ellipse cx="${a}" cy="${b}" rx="38" ry="19" fill="#5fb3d3"/><ellipse cx="${a - 6}" cy="${b - 3}" rx="18" ry="7" fill="#8fd2e4"/>`;
    for (const p of [[.5, .5], [1.4, .4], [3.4, .6], [2.7, 1.2], [.6, 1.4], [.5, 2.7], [3.5, 2.6], [1.3, 3.5], [2.7, 3.3], [3.6, 3.6]]) tree(x + p[0], y + p[1], .8 + R() * .3);
  }
  function towers(x, y, low, range) {
    for (const [a, b] of [[.15, .15], [2.1, .15], [.15, 2.1], [2.1, 2.1]]) {
      const h = low + R() * range, c = PAINTS[R() * 7 | 0];
      box(x + a, y + b, 0, 1.7, 1.7, h, c, '#7fa6bd');
      if (R() < .5) box(x + a + .35, y + b + .35, h, .7, .6, .3, '#b7bcc2');
      else if (h > 3) box(x + a + .3, y + b + .3, h, 1.1, 1.1, .8, c, '#7fa6bd');
    }
  }
  // Parks that stay put: two in town, and two beside the lakefront airport.
  const PARKS = { '-1,2': 'pond', '-1,3': 'ballfield', '1,4': 'pond', '2,5': 'ballfield' };
  // Towers downtown, rowhomes all around, with parks and a few houses.
  function ordinaryBlock(i, j) {
    seed = 90000 + i * 131 + j * 977 + 17; R(); R();
    const x = 5 * i, y = 5 * j, s = i + j;
    if (PARKS[[i, j]]) return park(x, y, PARKS[[i, j]]);
    if (s >= 4 || s < -6 || (i < 0 && j > 1) || i < -5) {
      const kind = ((i * 7 + j * 11) % 13 + 13) % 13;
      if (kind === 3 || kind === 9) park(x, y); else if (kind === 6) houses(x, y); else rowhomeBlock(x, y);
    } else if (s < -4) towers(x, y, 1.4, 2.4);
    else if (s < 0) towers(x, y, 2.5, 4.2);
    else if (s < 2) towers(x, y, 1.2, 2.6);
    else towers(x, y, .9, 1.3);
  }

  // The "L": raised tracks over one street. The train is in motion.js.
  const L_STREET = -2;
  function elevated(j) {
    const x = 5 * L_STREET + 4, y = 5 * j, steel = '#8a7a63';
    for (const t of [.3, 2, 3.7]) for (const a of [.08, .92]) post(x + a, y + t, 0, .95, steel, 3); // clear of the crossings
    box(x + .06, y, .95, .88, 5, .1, steel, null, { top: '#a99a82' });
    for (const a of [.3, .68]) line(iso(x + a, y, 1.06), iso(x + a, y + 5, 1.06), '#5f646b', 1.5);
  }

  // ---------- put the city together ----------
  const A = -50, B = 65, SHORE = 15, I0 = -10, I1 = 3, J0 = -10, J1 = 13;
  out += `<rect x="${VIEW.x}" y="${VIEW.y}" width="${VIEW.w}" height="${VIEW.h}" fill="#9cc476"/>`;
  flat(SHORE + .9, A, 60, B - A + 20, '#3f9fc4'); flat(SHORE + .9, A, .5, B - A + 20, '#7cc6da'); flat(SHORE, A, .9, B - A + 20, '#efdcab');
  seed = 99;
  let waves = '';
  for (let i = 0; i < 420; i++) { const x = SHORE + 1.8 + R() * 38, y = -42 + R() * 90, [a, b] = iso(x, y); waves += `M${f1(a)} ${f1(b)}q7 -4 14 0t14 0`; }
  out += `<path d="${waves}" fill="none" stroke="#8fd2e4" stroke-width="1.8" opacity=".8"/>`;
  let blocks = '', dashes = '';
  for (let i = I0; i < I1; i++) for (let j = J0; j < J1; j++) blocks += ring(quad(5 * i, 5 * j, 4, 4));
  flat(A, A, SHORE - A, B - A, '#5d6675');
  out += `<path d="${blocks}" fill="#d9d3c4"/>`;
  const crossing = t => ((t % 5) + 5) % 5 === 4;
  for (let i = I0; i < I1; i++) for (let t = A; t < B; t++) if (!crossing(t)) dashes += ring(quad(5 * i + 4.47, t + .25, .06, .5));
  for (let j = J0; j < J1; j++) for (let t = A; t < SHORE; t++) if (!crossing(t)) dashes += ring(quad(t + .25, 5 * j + 4.47, .5, .06));
  out += `<path d="${dashes}" fill="#f0e6c4"/>`;

  const labels = {};
  function landmark(b) {
    const st = STYLES[b.style] || STYLES.tower, [x, y] = [b.lot[0] * 5, b.lot[1] * 5], l = st.label;
    out += `<g class="b" data-id="${b.id}">`;
    flat(x, y, 4, 4, b.blank ? '#e0d8c8' : st.ground || GRASS);
    out += `<path class="edge" d="${ring(quad(x - .1, y - .1, 4.2, 4.2))}" fill="none" stroke="#fffdf6" stroke-width="4" stroke-linejoin="round"/>`;
    out += '<g class="rise">'; st.draw(x, y, b); out += '</g></g>';
    const [lx, ly] = iso(x + l[0], y + l[1], l[2]);
    const [gx, gy] = iso(x + 2, y + 2, l[2] / 2);
    labels[b.id] = { x: lx, y: ly, cx: gx, cy: gy };
  }

  const byLot = {};
  for (const b of buildings) byLot[b.lot] = b;
  const lots = [];
  for (let i = I0; i < I1; i++) for (let j = J0; j < J1; j++) lots.push([i, j]);
  lots.sort((a, b) => a[0] + a[1] - b[0] - b[1] || a[0] - b[0]); // back to front
  for (const [i, j] of lots) {
    const [sx, sy] = iso(5 * i + 2, 5 * j + 2);
    if (sx < VIEW.x - 220 || sx > VIEW.x + VIEW.w + 220 || sy < VIEW.y - 200 || sy > VIEW.y + VIEW.h + 330) continue;
    const b = byLot[[i, j]];
    if (b) landmark(b); else ordinaryBlock(i, j);
    if (i === L_STREET) elevated(j);
  }
  pier();

  return {
    view: VIEW, labels, iso, mix, motorboat, solids, moving, trainX: 5 * L_STREET + 4.5,
    streets: { shore: SHORE, columns: [I0, I1], rows: [J0, J1] },
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${VIEW.w}" height="${VIEW.h}" viewBox="${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}" aria-hidden="true">${out}</svg>`,
  };
}
