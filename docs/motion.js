/* Everything that moves: cars, sailboats, the crane and the train.
   They are drawn on a see-through layer over the still city. Each one is cut
   off where a building stands in front of it, using the outlines from city.js. */

function startMotion(city, canvas) {
  const CAR_SPACING = 18;   // smaller = more cars
  const CAR_SPEED = 1.15;   // in street widths a second
  const TRAIN_SPEED = 3.2;
  const TRAIN_CARS = 4;

  const { iso, mix, view: V, streets } = city;
  const ctx = canvas.getContext('2d');
  let seed = 4242;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // ---------- drawing ----------
  const shades = new Map();
  const shade = (c, t) => {
    const k = c + (t * 8 | 0);
    if (!shades.has(k)) shades.set(k, mix(c, '#26304f', (t * 8 | 0) / 8 * .32));
    return shades.get(k);
  };
  const fill = (points, c) => {
    ctx.beginPath();
    points.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  };
  const stroke = (a, b, c, w) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); };
  // A block turned to any direction (hx, hy), centered on x, y.
  function block(x, y, hx, hy, long, wide, z, h, c, top) {
    const a = long / 2, b = wide / 2;
    const at = (u, v) => [x + hx * u - hy * v, y + hy * u + hx * v];
    const q = [at(a, -b), at(a, b), at(-a, b), at(-a, -b)], n = [[hx, hy], [-hy, hx], [-hx, -hy], [hy, -hx]];
    for (let i = 0; i < 4; i++) if (n[i][0] + n[i][1] > .001) {
      const p = q[i], r = q[(i + 1) % 4];
      fill([iso(p[0], p[1], z), iso(r[0], r[1], z), iso(r[0], r[1], z + h), iso(p[0], p[1], z + h)], shade(c, Math.max(0, n[i][0])));
    }
    fill(q.map(p => iso(p[0], p[1], z + h)), top || mix(c, '#ffffff', .45));
  }

  // ---------- hiding things behind buildings ----------
  const CELL = 80, grid = new Map();
  city.solids.forEach(s => {
    const [x0, y0, x1, y1] = s.box;
    for (let i = Math.floor(x0 / CELL); i <= x1 / CELL; i++) for (let j = Math.floor(y0 / CELL); j <= y1 / CELL; j++) {
      const k = i + ',' + j;
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(s);
    }
  });
  // Runs paint() clipped to what can be seen of a thing whose far corner in the
  // city is (x1, y1, z1), and which covers the box b in the drawing.
  function behind(x1, y1, z1, b, paint) {
    const hits = new Set();
    for (let i = Math.floor(b[0] / CELL); i <= b[2] / CELL; i++) for (let j = Math.floor(b[1] / CELL); j <= b[3] / CELL; j++)
      for (const s of grid.get(i + ',' + j) || []) {
        if ((s.x >= x1 || s.y >= y1 || s.z >= z1) && s.box[0] < b[2] && s.box[2] > b[0] && s.box[1] < b[3] && s.box[3] > b[1]) hits.add(s);
      }
    if (!hits.size) return paint();
    ctx.save();
    for (const s of hits) {
      ctx.beginPath(); ctx.rect(b[0], b[1], b[2] - b[0], b[3] - b[1]);
      s.points.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
      ctx.clip('evenodd');
    }
    paint(); ctx.restore();
  }

  // ---------- traffic ----------
  // Cars keep right, stop at red lights, and turn right at the lake shore.
  const NEAR = .26, FAR = .74; // lane middles within a street
  const [I0, I1] = streets.columns, [J0, J1] = streets.rows;
  const routes = [];
  function route(points, stops) {
    // Round the corners, then measure along the way.
    const path = [points[0]];
    for (let i = 1; i < points.length - 1; i++) {
      const [p, c, n] = [points[i - 1], points[i], points[i + 1]], r = .24;
      const dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
      const u = dir(c, p), v = dir(c, n), a = [c[0] + u[0] * r, c[1] + u[1] * r], e = [c[0] + v[0] * r, c[1] + v[1] * r];
      for (let t = 0; t <= 1.001; t += .125) path.push([0, 1].map(k => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * c[k] + t * t * e[k]));
    }
    path.push(points.at(-1));
    const d = [0];
    for (let i = 1; i < path.length; i++) d.push(d[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const along = ([x, y]) => { // distance along the route of a point on it
      for (let i = 1; i < path.length; i++) {
        const [a, b] = [path[i - 1], path[i]], l = d[i] - d[i - 1], t = ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / l;
        if (t >= -.01 && t <= l + .01 && Math.abs((x - a[0]) * (b[1] - a[1]) - (y - a[1]) * (b[0] - a[0])) / l < .02) return d[i - 1] + t;
      }
      return -1;
    };
    routes.push({ path, d, length: d.at(-1), stops: stops.map(s => ({ at: along(s.p), axis: s.axis, shift: s.i * 2.3 + s.j * 4.1 })).filter(s => s.at >= 0).sort((a, b) => a.at - b.at) });
  }
  const cols = [], rows = [];
  for (let i = I0; i < I1; i++) cols.push(i);
  for (let j = J0; j < J1; j++) rows.push(j);
  const last = I1 - 1, shoreLane = 5 * last + 4 + NEAR;
  // In to the shore, along it for two blocks, and back out.
  for (const j of rows.slice(1, -2)) {
    const y1 = 5 * j + 4 + FAR, out = j + 2, y2 = 5 * out + 4 + NEAR;
    const edge = y => Math.max(y - 47, -46 - y);
    if (edge(y1) > 5 || edge(y2) > 5) continue;
    route([[edge(y1), y1], [shoreLane, y1], [shoreLane, y2], [edge(y2), y2]], [
      ...cols.map(i => ({ p: [5 * i + 3.92, y1], axis: 0, i, j })),
      ...[j + 1, out].map(k => ({ p: [shoreLane, 5 * k + 3.92], axis: 1, i: last, j: k })),
      ...cols.slice(0, -1).map(i => ({ p: [5 * i + 5.08, y2], axis: 0, i, j: out })),
    ]);
  }
  for (const i of cols) {
    const ends = x => [Math.max(x - 45, -45 - x), Math.min(x + 47, 70 - x)];
    const a = 5 * i + 4 + NEAR, b = 5 * i + 4 + FAR, [a0, a1] = ends(a), [b0, b1] = ends(b);
    if (a1 - a0 < 10) continue;
    route([[a, a0], [a, a1]], rows.map(j => ({ p: [a, 5 * j + 3.92], axis: 1, i, j })));
    route([[b, b1], [b, b0]], rows.map(j => ({ p: [b, 5 * j + 5.08], axis: 1, i, j })));
  }
  const PAINT = ['#e0523f', '#f2c14b', '#ffffff', '#3d78b8', '#ffffff', '#5b6b78', '#4f9f94'];
  const HALF = .25, cars = [];
  for (const r of routes) for (let d = R() * CAR_SPACING; d < r.length - 2; d += CAR_SPACING * (.5 + R())) cars.push({ r, d, v: CAR_SPEED, c: PAINT[R() * PAINT.length | 0], k: 1 });
  function locate(c) {
    const { path, d } = c.r;
    if (c.d < d[c.k - 1]) c.k = 1;
    while (c.k < d.length - 1 && c.d > d[c.k]) c.k++;
    const a = path[c.k - 1], b = path[c.k], l = d[c.k] - d[c.k - 1], t = c.d - d[c.k - 1];
    c.hx = (b[0] - a[0]) / l; c.hy = (b[1] - a[1]) / l; c.x = a[0] + c.hx * t; c.y = a[1] + c.hy * t;
  }
  // Each light: 6 seconds one way, 6 the other, with a pause between.
  const green = (s, t) => { const p = (((t + s.shift) % 15) + 15) % 15; return s.axis ? p >= 7.5 && p < 13.5 : p < 6; };
  // Never enter a crossing unless there is room to leave it.
  function blocked(c, stop) {
    const { path, d } = c.r, to = stop.at + 1.5;
    let k = c.k;
    while (k < d.length - 1 && to > d[k]) k++;
    const a = path[k - 1], b = path[k], t = (to - d[k - 1]) / (d[k] - d[k - 1]), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
    return cars.some(o => o !== c && o.v < .5 && Math.abs(o.x - x) + Math.abs(o.y - y) < .75 && o.hx * (b[0] - a[0]) + o.hy * (b[1] - a[1]) > 0);
  }
  function drive(dt, t) {
    for (const c of cars) {
      let top = CAR_SPEED;
      const nose = c.d + HALF, stop = c.r.stops.find(s => s.at >= nose - .03);
      if (stop && stop.at - nose < 1 && (!green(stop, t) || blocked(c, stop))) {
        const gap = stop.at - nose;
        if (gap > c.v * c.v / 8 - .02) top = Math.min(top, Math.sqrt(6 * Math.max(0, gap - .02)));
      }
      for (const o of cars) {
        if (o === c) continue;
        const dx = o.x - c.x, dy = o.y - c.y;
        if (dx > 2 || dx < -2 || dy > 2 || dy < -2) continue;
        const ahead = dx * c.hx + dy * c.hy;
        if (ahead > 0 && Math.abs(dx * c.hy - dy * c.hx) < .2 && o.hx * c.hx + o.hy * c.hy > .3) top = Math.min(top, Math.sqrt(6 * Math.max(0, ahead - 2 * HALF - .16)));
      }
      c.v = Math.min(c.v + 1.4 * dt, top);
      c.d += c.v * dt;
      if (c.d > c.r.length) { c.d = 0; c.k = 1; }
    }
    cars.forEach(locate);
  }
  function drawCar(c) {
    const [a, b] = iso(c.x, c.y);
    if (!seen(a, b, 20)) return;
    const w = .12 + .13 * Math.abs(c.hx), e = .12 + .13 * Math.abs(c.hy);
    behind(c.x + w, c.y + e, .27, [a - 17, b - 22, a + 17, b + 12], () => {
      block(c.x, c.y, c.hx, c.hy, .5, .24, .04, .13, c.c);
      block(c.x - c.hx * .02, c.y - c.hy * .02, c.hx, c.hy, .26, .18, .17, .1, '#dcebf5', c.c === '#ffffff' ? '#eef4f8' : mix(c.c, '#ffffff', .25));
    });
  }

  // ---------- train ----------
  const tx = city.trainX, t0 = Math.max(tx - 48, -46 - tx), t1 = Math.min(tx + 50, 72 - tx) + 12;
  let train = 11 - t0; // starts where people can see it
  function drawTrain() {
    for (let n = TRAIN_CARS - 1; n >= 0; n--) {
      const y = t0 + train - n * 2.4, [a, b] = iso(tx, y, 1.3);
      if (!seen(a, b, 90)) continue;
      behind(tx + .28, y + 1.15, 1.6, [a - 75, b - 60, a + 75, b + 60], () => {
        block(tx, y, 0, 1, 2.3, .56, 1.1, .5, '#d3d9df', '#eef1f4');
        const side = (u, w, z, h, c) => fill([iso(tx + .28, y + u, z), iso(tx + .28, y + u + w, z), iso(tx + .28, y + u + w, z + h), iso(tx + .28, y + u, z + h)], c);
        for (let i = 0; i < 7; i++) side(-1.02 + i * .3, .2, 1.32, .18, '#33485c');
        side(-1.15, 2.3, 1.12, .07, '#1f6fb5');
        fill([iso(tx - .18, y + 1.15, 1.32), iso(tx + .18, y + 1.15, 1.32), iso(tx + .18, y + 1.15, 1.52), iso(tx - .18, y + 1.15, 1.52)], '#33485c');
      });
    }
  }

  // ---------- boats ----------
  // Each sails a slow loop: middle x, middle y, reach along x and y, seconds, start.
  const boats = [
    [20.5, 11.5, 1.6, 3.2, 90, 0, '#e0523f'], [24, 4, 2.2, 4, 120, 2, '#f2c14b'], [18.8, 16.5, .8, 3, 100, 4, '#fffdf6'],
    [27, 12, 2.4, 4, 130, 1, '#3d78b8'], [31, 2, 2.5, 5, 140, 3, '#fffdf6'], [22, 23, 2, 3.5, 110, 5, '#f2c14b'], [29, 21, 2.6, 3, 120, 0, '#e0523f'],
    [26, -7, 2.5, 4, 130, 2, '#e0523f'], [20.5, -13, 1.8, 4, 110, 4, '#fffdf6'], [36, 10, 3, 5, 150, 1, '#f2c14b'], [18.8, 31, 1, 4, 100, 3, '#3d78b8'],
  ].map(([x, y, a, b, s, p, c]) => ({ x, y, a, b, s, p, c, sail: true })).concat([
    [23, 9, 3.6, 7, 62, 1, '#ffffff'], [27, 16, 5, 8, 75, 4, '#f2c14b'], [21.5, -9, 2.6, 6, 58, 2, '#e0523f'], [21, 27, 2.4, 5, 55, 3, '#ffffff'],
  ].map(([x, y, a, b, s, p, c]) => ({ x, y, a, b, s, p, c })));
  function drawBoat(o, t) {
    const w = t * 6.283 / o.s + o.p, x = o.x + o.a * Math.cos(w), y = o.y + o.b * Math.sin(w), [a, b] = iso(x, y);
    if (!seen(a, b, 70)) return;
    let hx = -o.a * Math.sin(w), hy = o.b * Math.cos(w);
    const l = Math.hypot(hx, hy) || 1; hx /= l; hy /= l;
    if (!o.sail) {
      const back = k => iso(x - hx * .55 - (hx + hy * k) * .8, y - hy * .55 - (hy - hx * k) * .8), stern = iso(x - hx * .5, y - hy * .5);
      stroke(stern, back(.35), '#ffffff99', 2); stroke(stern, back(-.35), '#ffffff99', 2);
      for (const [points, c] of city.motorboat(x, y, hx, hy, o.c)) fill(points, c);
      return;
    }
    // The sail narrows as the boat comes about, then fills on the other side.
    const across = (hx - hy) * .9, k = Math.sign(across || 1) * Math.max(.3, Math.min(1, Math.abs(across) * 1.6));
    ctx.save(); ctx.translate(a, b + Math.sin(t * 1.3 + o.p * 2) * 1.2); ctx.rotate(Math.sin(t * .9 + o.p) * .035);
    const hull = 14 + 8 * Math.abs(k);
    ctx.globalAlpha = .3; ctx.beginPath(); ctx.ellipse(0, 11, hull, 4, 0, 0, 7); ctx.fillStyle = '#1f6f94'; ctx.fill(); ctx.globalAlpha = 1;
    fill([[-hull, 0], [hull, 0], [hull - 8, 11], [-hull + 8, 11]], '#f7f3e8');
    fill([[0, -4], [0, -58], [24 * k, -4]], o.c); fill([[-3 * k, -4], [-3 * k, -48], [-20 * k, -4]], '#ffffff');
    stroke([-1.5 * k, 0], [-1.5 * k, -59], '#6b4a35', 1.5);
    ctx.restore();
  }

  // ---------- crane ----------
  function drawCrane({ at: [x, y] }, t) {
    const [a, b] = iso(x, y, 3);
    if (!seen(a, b, 180)) return;
    const Y = '#e8a92e', w = 2.35 + .75 * Math.sin(t * .22), hx = Math.cos(w), hy = Math.sin(w), z = 3.6;
    const arm = (r, h = z) => iso(x + hx * r, y + hy * r, h), reach = 2 + .55 * Math.sin(t * .37), low = 2.75 + .18 * Math.sin(t * .5);
    stroke(iso(x, y, z), iso(x, y, 4.15), Y, 3);
    block(x - hx * .95, y - hy * .95, hx, hy, .4, .3, 3.3, .32, '#8a939c');
    stroke(arm(-1), arm(3), Y, 4);
    stroke(iso(x, y, 4.15), arm(2.4), Y, 1.5); stroke(iso(x, y, 4.15), arm(-.95), Y, 1.5);
    stroke(arm(reach), arm(reach, low + .1), '#3b4652', 1.2);
    block(x + hx * reach, y + hy * reach, hx, hy, .4, .4, low - .2, .3, '#c05a45');
  }

  // ---------- the bakery's cupcake ----------
  function drawCupcake({ at }, t) {
    const [a, b] = iso(...at);
    if (!seen(a, b, 80)) return;
    const spin = t * .8;
    ctx.save(); ctx.translate(a, b);
    // paper cup, with pleats that travel around it
    const cup = () => { ctx.beginPath(); ctx.moveTo(-23, -26); ctx.lineTo(-16, 2); ctx.quadraticCurveTo(0, 11, 16, 2); ctx.lineTo(23, -26); ctx.closePath(); };
    cup(); ctx.fillStyle = '#8a5a3c'; ctx.fill();
    ctx.save(); cup(); ctx.clip();
    for (let i = 0; i < 12; i++) {
      const w = spin + i * Math.PI / 6;
      if (Math.cos(w) > 0) { const u = Math.sin(w), d = Math.cos(w) * 5; stroke([23 * u, -26 + d], [16 * u, 3 + d], '#b17d56', 1 + 2.4 * Math.cos(w)); }
    }
    ctx.restore();
    const layer = (y, rx, ry, c) => { ctx.beginPath(); ctx.ellipse(0, y, rx, ry, 0, 0, 7); ctx.fillStyle = c; ctx.fill(); };
    layer(-28, 28, 12, '#e98fa6'); layer(-38, 21, 10, '#f4abbd'); layer(-47, 13, 8, '#fbc8d4');
    // a ribbon of icing winding up
    ctx.beginPath();
    for (let i = 0, pen = false; i <= 90; i++) {
      const f = i / 90, w = spin + f * 15, r = 27 - 17 * f;
      if (Math.cos(w) < .05) { pen = false; continue; }
      const p = [r * Math.sin(w), -26 - 21 * f + Math.cos(w) * r * .36];
      if (pen) ctx.lineTo(...p); else ctx.moveTo(...p); pen = true;
    }
    ctx.strokeStyle = '#d9748f'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -56, 6, 0, 7); ctx.fillStyle = '#d23b3b'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -61); ctx.quadraticCurveTo(2 * Math.sin(spin), -68, 7 * Math.sin(spin), -70); ctx.strokeStyle = '#4e7d3f'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
  }

  // ---------- one frame ----------
  // Buildings rise a little when pointed at; what sits on them rises too.
  const raised = {};
  let hot = [];
  function onBuilding(o, draw) {
    const to = hot.includes(o.id) ? 7 : 0, now = raised[o.id] || 0;
    raised[o.id] = playing ? now + (to - now) * .25 : to;
    ctx.save(); ctx.translate(0, -raised[o.id]); draw(o, clock); ctx.restore();
  }
  let cam = null, vw = 0, vh = 0, frameBox = [0, 0, 0, 0], playing = false, hidden = false, clock = 0, last0 = 0, request = 0;
  const seen = (a, b, m) => a > frameBox[0] - m && a < frameBox[2] + m && b > frameBox[1] - m && b < frameBox[3] + m;
  function paint() {
    if (!cam || hidden) return;
    const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(vw * dpr), H = Math.round(vh * dpr);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    const s = cam.s * dpr;
    ctx.setTransform(s, 0, 0, s, W / 2 - cam.x * s, H / 2 - cam.y * s);
    frameBox = [cam.x - vw / 2 / cam.s, cam.y - vh / 2 / cam.s, cam.x + vw / 2 / cam.s, cam.y + vh / 2 / cam.s];
    cars.sort((a, b) => a.x + a.y - b.x - b.y).forEach(drawCar);
    drawTrain();
    for (const o of boats) drawBoat(o, clock);
    for (const o of city.moving.crane) onBuilding(o, drawCrane);
    for (const o of city.moving.cupcake) onBuilding(o, drawCupcake);
  }
  function advance(dt) {
    clock += dt; drive(dt, clock);
    train += TRAIN_SPEED * dt; if (train > t1 - t0) train = 0;
  }
  function loop(now) {
    request = 0;
    if (!playing || hidden) return;
    advance(Math.min(.05, Math.max(0, (now - last0) / 1000))); last0 = now;
    paint(); request = requestAnimationFrame(loop);
  }
  const start = () => { if (playing && !hidden && !request) { last0 = performance.now(); request = requestAnimationFrame(loop); } };
  cars.forEach(locate);
  for (let i = 0; i < 80; i++) drive(.1, clock += .1); // let traffic settle before anyone sees it

  return {
    look(c, w, h) { cam = c; vw = w; vh = h; paint(); },
    play(on) { playing = on; start(); },
    playing: () => playing,
    hide(h) { hidden = h; start(); },
    raise(ids) { hot = ids; if (!playing) paint(); },
    cars, advance, // for testing
  };
}
