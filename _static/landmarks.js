// landmarks.js — line-art strip of Indonesian landmarks, drawn live in SVG.
// Ported from the line-art-animation skill's lib/ (ink.ts, motion.ts) to plain JS so the
// page needs no build step. Pale ink on night paper; the strip drifts left like a
// window view. Pointer movement is wind. ?debug exposes window.__step(seconds).

const NS = 'http://www.w3.org/2000/svg';
const f = (n) => n.toFixed(2);
const PEN = 1.3;       // scene pen (≈1 px at the strip's display size)
const FINE = 0.6;      // detail pen: panel lines, hatching

/* ---------- ink primitives ---------- */
function el(tag, attrs = {}, parent) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, String(attrs[k]));
  if (parent) parent.appendChild(n);
  return n;
}
const pen = (p, w = PEN, d = '') => el('path', { d, fill: 'none', stroke: 'currentColor', 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p);
const shape = (p, d = '', w = PEN) => el('path', { d, class: 'pp', stroke: 'currentColor', 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, p);
const blot = (p, d = '') => el('path', { d, fill: 'currentColor', stroke: 'none' }, p);
const paint = (p, colourVar, d = '', w = PEN) => el('path', { d, fill: `var(${colourVar})`, stroke: 'currentColor', 'stroke-width': w, 'stroke-linejoin': 'round' }, p);

function inkDefs(svg, id = 'lm') {
  const defs = el('defs', {}, svg);
  const flt = el('filter', { id: `${id}-edge`, x: '-2%', y: '-2%', width: '104%', height: '104%' }, defs);
  el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.6', numOctaves: 1, seed: 7, result: 'n' }, flt);
  el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: 0.45, xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' }, flt);
  el('feGaussianBlur', { in: 'd', stdDeviation: 0.12 }, flt);
  const glow = el('radialGradient', { id: `${id}-glow` }, defs);
  el('stop', { offset: '0%', 'stop-color': 'var(--lm-light)', 'stop-opacity': 0.9 }, glow);
  el('stop', { offset: '35%', 'stop-color': 'var(--lm-light)', 'stop-opacity': 0.28 }, glow);
  el('stop', { offset: '100%', 'stop-color': 'var(--lm-light)', 'stop-opacity': 0 }, glow);
  return { filter: `url(#${id}-edge)`, glow: `url(#${id}-glow)` };
}

/* ---------- motion ---------- */
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const wobble = (t, k = 1) => Math.sin(t * 1.3 * k) * 0.6 + Math.sin(t * 2.7 * k + 1.7) * 0.3 + Math.sin(t * 5.1 * k + 4.1) * 0.1;
function spring(stiffness = 40, damping = 6, x = 0) {
  return { x, v: 0, step(target, dt) { this.v += (stiffness * (target - this.x) - damping * this.v) * dt; this.x += this.v * dt; return this.x; }, kick(v) { this.v += v; } };
}
function pendulum(stiffness = 10, damping = 1.1, a = 0) {
  return { a, v: 0, step(force, dt) { this.v += (-this.a * stiffness + force - this.v * damping) * dt; this.a += this.v * dt; return this.a; }, kick(v) { this.v += v; } };
}
function seeded(seed = 11) {
  let s = seed;
  return (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + ((s - 1) / 2147483646) * (b - a); };
}
function pointerWind(target, base = 0.3) {
  let aim = base, lastX = null, lastT = 0;
  const w = {
    value: base,
    step(t) {
      aim = lerp(aim, base + 0.25 * Math.sin(t * 0.21) + 0.15 * Math.sin(t * 0.67), 0.012);
      w.value = lerp(w.value, aim, 0.05);
      return w.value;
    },
  };
  target.addEventListener('pointermove', (e) => {
    const now = performance.now();
    if (lastX !== null) aim = clamp(aim + ((e.clientX - lastX) / Math.max(8, now - lastT)) * 0.8, -2.4, 2.4);
    lastX = e.clientX; lastT = now;
  });
  return w;
}

/* A gently bowed line, so nothing is ruler-straight. */
const bowed = (x1, y1, x2, y2, bow = 0.6) => {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1;
  return `M${f(x1)} ${f(y1)} Q${f(mx - (dy / l) * bow)} ${f(my + (dx / l) * bow)} ${f(x2)} ${f(y2)}`;
};

/* ---------- shared scenery ---------- */

/** Palm: trunk as two open strokes, fronds on a pendulum fed by the wind. */
function palm(g, x, h, lean, R) {
  const root = el('g', {}, g);
  const tx = x + lean, ty = -h;
  pen(root, PEN, `M${f(x - 1.6)} 0 Q${f(x - 1.2 + lean * 0.3)} ${f(-h * 0.5)} ${f(tx - 0.9)} ${f(ty + 1)}`);
  pen(root, PEN, `M${f(x + 1.6)} 0 Q${f(x + 1.4 + lean * 0.3)} ${f(-h * 0.5)} ${f(tx + 0.7)} ${f(ty + 2)}`);
  // bark: short ticks alternating sides, not full rings (rings read as a ladder)
  let side = 1;
  for (let y = -5; y > -h + 7; y -= R(4.5, 7)) {
    const cx = x + lean * (-y / h) * 0.6 + 0.2 * lean * (-y / h);
    pen(root, FINE, bowed(cx + side * 1.4, y, cx + side * 0.1, y - 1.1, 0.2));
    side = -side;
  }
  const crown = el('g', {}, root);
  const fronds = [];
  const angles = [-158, -128, -96, -64, -30, -8];
  for (const a of angles) fronds.push({ node: pen(crown, PEN), a, len: R(15, 21), droop: R(0.35, 0.6) });
  const sway = pendulum(6, 1.4);
  return {
    update(t, wind, dt) {
      const s = sway.step(wind * 0.5 + wobble(t * 0.7 + x) * 0.25, dt);
      for (const fr of fronds) {
        const a = ((fr.a + s * 14) * Math.PI) / 180;
        const ex = tx + Math.cos(a) * fr.len, ey = ty + Math.sin(a) * fr.len * 0.55 + fr.len * fr.droop;
        const cx = tx + Math.cos(a) * fr.len * 0.55, cy = ty + Math.sin(a) * fr.len * 0.55 - 2;
        fr.node.setAttribute('d', `M${f(tx)} ${f(ty)} Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}`);
      }
    },
  };
}

/** Street lamp with a warm glow (light lives on the screen-blended glow layer). */
function lamp(g, glowG, glowUrl, x, h) {
  pen(g, PEN, `M${f(x)} 0 Q${f(x + 0.4)} ${f(-h / 2)} ${f(x)} ${f(-h)}`);
  pen(g, PEN, `M${f(x)} ${f(-h)} Q${f(x + 3)} ${f(-h - 3)} ${f(x + 6)} ${f(-h - 1)}`);
  shape(g, `M${f(x + 3.6)} ${f(-h - 1.2)} L${f(x + 8.4)} ${f(-h - 1.2)} L${f(x + 7.4)} ${f(-h + 2.4)} L${f(x + 4.6)} ${f(-h + 2.4)} Z`, FINE * 1.4);
  const glow = el('circle', { cx: f(x + 6), cy: f(-h + 3), r: 16, fill: glowUrl }, glowG);
  return { update(t) { glow.setAttribute('opacity', f(0.55 + 0.08 * wobble(t * 2 + x))); } };
}

/** Ground line that runs into the gaps, so the strip reads as one continuous street. */
function ground(g, x0, x1, R) {
  pen(g, PEN, bowed(x0, 0, x1, 0, -0.8));
  for (let x = x0 + 6; x < x1 - 4; x += R(9, 15)) pen(g, FINE, bowed(x, 2.5, x + R(3, 6), 2.6, 0.2));
}

/** Rows of little wave arcs between x0 and x1; drifts with time and wind. */
function water(g, x0, x1, rows = [2.5, 7]) {
  const nodes = rows.map(() => pen(g, FINE * 1.4));
  return {
    update(t, wind) {
      rows.forEach((y, i) => {
        const step = 9 + i * 2, ph = ((t * (5 + i * 3) + wind * 4) % step + step) % step;
        let d = '';
        for (let x = x0 + ph - step; x < x1 - 4; x += step) {
          if (x < x0) continue;
          const lift = 1.1 + 0.35 * Math.sin(x * 0.21 + t * 1.7 + i);
          d += `M${f(x)} ${f(y)} q2.3 ${f(-lift)} 4.6 0 `;
        }
        nodes[i].setAttribute('d', d);
      });
    },
  };
}

/** Rounded tree: trunk as two open strokes, a bumpy paper canopy that leans in the wind. */
function tree(g, x, h, r, R) {
  const root = el('g', {}, g);
  pen(root, PEN, `M${f(x - 1.8)} 0 Q${f(x - 1)} ${f(-h * 0.5)} ${f(x - 1.2)} ${f(-h + r * 0.5)}`);
  pen(root, PEN, `M${f(x + 1.8)} 0 Q${f(x + 1.2)} ${f(-h * 0.45)} ${f(x + 1.1)} ${f(-h + r * 0.5)}`);
  const crown = el('g', {}, root);
  const cy = -h, pts = [];
  for (let k = 0; k < 11; k++) {
    const a = (k / 11) * Math.PI * 2, rr = r * R(0.88, 1.1);
    pts.push([x + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.86]);
  }
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k], q = pts[(k + 1) % pts.length];
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    const ox = mx - x, oy = my - cy, l = Math.hypot(ox, oy) || 1;
    d += ` Q${f(mx + (ox / l) * r * 0.32)} ${f(my + (oy / l) * r * 0.32)} ${f(q[0])} ${f(q[1])}`;
  }
  shape(crown, d + 'Z');
  for (let k = 0; k < 3; k++) {
    const ax = x + R(-r * 0.45, r * 0.3), ay = cy + R(-r * 0.3, r * 0.35);
    pen(crown, FINE, `M${f(ax)} ${f(ay)} q${f(r * 0.18)} ${f(-r * 0.16)} ${f(r * 0.36)} 0`);
  }
  const lean = spring(8, 2.4);
  return { update(t, wind, dt) { const a = lean.step(wind * 1.6 + wobble(t * 0.5 + x) * 0.6, dt); crown.setAttribute('transform', `rotate(${f(a)} ${f(x)} ${f(-h + r)})`); } };
}

/* Cubic Bezier helpers for curved bodies (shark, crocodile). */
const bez = (P, s) => {
  const u = 1 - s;
  return [0, 1].map((k) => u * u * u * P[0][k] + 3 * u * u * s * P[1][k] + 3 * u * s * s * P[2][k] + s * s * s * P[3][k]);
};
function frame(P, s) {
  const a = bez(P, Math.max(0, s - 0.01)), b = bez(P, Math.min(1, s + 0.01));
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  return { c: bez(P, s), t: [dx / l, dy / l], n: [-dy / l, dx / l] };
}
const at = (P, wf, s, side, extra = 0) => { const F = frame(P, s), w = wf(s) * side + extra * side; return [F.c[0] + F.n[0] * w, F.c[1] + F.n[1] * w]; };
const poly = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${f(p[0])} ${f(p[1])}`).join('');
function outline(P, wf, capLen, n = 30) {
  const L = [], Rr = [];
  for (let i = 0; i <= n; i++) { const s = i / n; L.push(at(P, wf, s, 1)); Rr.push(at(P, wf, s, -1)); }
  const end = frame(P, 1), tip = [end.c[0] + end.t[0] * capLen, end.c[1] + end.t[1] * capLen];
  return `${poly(L)} Q${f(tip[0])} ${f(tip[1])} ${f(Rr[n][0])} ${f(Rr[n][1])}${poly(Rr.slice().reverse()).replace('M', 'L')}Z`;
}

function caption(g, x, text) {
  const t = el('text', { x: f(x), y: 16, 'text-anchor': 'middle', class: 'lm-caption' }, g);
  t.textContent = text;
}

/* ---------- landmarks ----------
   Each draws in its own space: centred on x = 0, ground on y = 0, up is negative.
   Returns { width, update(t, wind, dt) }. */

function monas(g, glowG, D, R) {
  const W = 300;
  ground(g, -W / 2 - GAP / 2, W / 2 + GAP / 2, R);

  const trees = [palm(g, -118, 54, -4, R), palm(g, -100, 44, 3, R), palm(g, 108, 58, 5, R), palm(g, 126, 42, -2, R)];
  const lamps = [lamp(g, glowG, D.glow, -86, 30), lamp(g, glowG, D.glow, 80, 30)];

  // plinth
  shape(g, 'M-72 0 L-69 -5 Q0 -6.2 69 -5 L72 0 Z');
  // the cup (cawan): flares outward as it rises, slightly concave walls
  shape(g, 'M-50 -5 Q-55 -17 -68 -26 L-69 -29.5 Q0 -31.5 69 -29.5 L68 -26 Q55 -17 50 -5 Z');
  pen(g, FINE, 'M-63 -24.2 Q0 -26 63 -24.2');
  pen(g, FINE, 'M-53.5 -12 Q0 -13.4 53.5 -12');
  for (let x = -44; x <= 44; x += 8) pen(g, FINE, bowed(x * 1.02, -13.6, x * 1.16, -23.6, 0.2));
  // stair opening at the centre of the cup
  shape(g, 'M-7 -5 L-7 -11 Q0 -12.2 7 -11 L7 -5 Z', FINE * 1.5);

  // the shaft: tapers from 20 wide to 12, panel seams down its length
  shape(g, 'M-10 -30.5 Q-8.2 -96 -6.2 -160 L6.2 -160 Q8.2 -96 10 -30.5 Z');
  pen(g, FINE, 'M-3.4 -31 Q-2.8 -96 -2.1 -158').setAttribute('opacity', '.55');
  pen(g, FINE, 'M3.4 -31 Q2.8 -96 2.1 -158').setAttribute('opacity', '.55');
  // observation deck with a row of windows
  shape(g, 'M-12 -159.5 L-12.6 -167.5 Q0 -168.6 12.6 -167.5 L12 -159.5 Z');
  for (let x = -9; x <= 9; x += 3.6) blot(g, `M${f(x - 0.8)} -165.4 h1.6 v3.4 h-1.6 Z`);
  // flame dish
  shape(g, 'M-3.6 -168 L-6 -171.6 Q0 -172.6 6 -171.6 L3.6 -168 Z', PEN);

  // the gold flame (the strip's one flat accent), with its own glow
  const glow = el('circle', { cx: 0, cy: -182, r: 34, fill: D.glow }, glowG);
  const flame = paint(g, '--lm-gold', '', PEN);
  const tongue = pen(g, FINE);
  const flare = spring(30, 5);
  // birds: a small loop that circles the flame
  const birds = [0, 1, 2].map((i) => ({ node: pen(g, FINE * 1.6), phase: i * 2.1, r: 26 + i * 7 }));

  const hit = el('rect', { x: -75, y: -200, width: 150, height: 200, fill: 'transparent', class: 'lm-hit' }, g);
  el('title', {}, hit).textContent = 'Monas, Jakarta';
  hit.addEventListener('pointerdown', () => flare.kick(26));

  caption(g, 0, 'MONAS · JAKARTA');

  return {
    width: W,
    update(t, wind, dt) {
      trees.forEach((p) => p.update(t, wind, dt));
      lamps.forEach((l) => l.update(t));
      const fl = flare.step(0, dt);
      const h = 20 + 1.6 * wobble(t * 3.2) + fl * 0.5;
      const lean = clamp(wind * 2.4, -5, 5) + 1.2 * wobble(t * 2.1 + 3);
      const b = -172;
      const tipX = lean, tipY = b - h;
      flame.setAttribute('d',
        `M-5.2 ${f(b)} C-8.5 ${f(b - h * 0.35)} ${f(-3 + lean * 0.4)} ${f(b - h * 0.6)} ${f(-1.5 + lean * 0.7)} ${f(b - h * 0.78)}` +
        ` Q${f(tipX - 0.6)} ${f(tipY + 2)} ${f(tipX)} ${f(tipY)}` +
        ` Q${f(tipX + 2.4)} ${f(b - h * 0.62)} ${f(4 + lean * 0.5)} ${f(b - h * 0.52)}` +
        ` C${f(7.8 + lean * 0.2)} ${f(b - h * 0.3)} 6.4 ${f(b - 2)} 5.2 ${f(b)} Z`);
      tongue.setAttribute('d', `M0.4 ${f(b - 1.5)} Q${f(-1.8 + lean * 0.3)} ${f(b - h * 0.35)} ${f(0.6 + lean * 0.55)} ${f(b - h * 0.6)}`);
      glow.setAttribute('opacity', f(clamp(0.62 + 0.1 * wobble(t * 4) + fl * 0.02, 0, 1)));
      glow.setAttribute('r', f(34 + fl * 0.6));
      for (const bd of birds) {
        const a = t * 0.35 + bd.phase;
        const x = Math.cos(a) * bd.r * 1.6, y = -150 + Math.sin(a) * bd.r * 0.35;
        const flap = Math.sin(t * 9 + bd.phase * 3) * 1.8;
        bd.node.setAttribute('d', `M${f(x - 3)} ${f(y - flap)} Q${f(x - 1.4)} ${f(y - 1)} ${f(x)} ${f(y + 0.4)} Q${f(x + 1.4)} ${f(y - 1)} ${f(x + 3)} ${f(y - flap)}`);
      }
    },
  };
}

/* Borobudur — square galleries, three round terraces of latticed stupas, Merapi behind.
   Moving: mist drifting through the terraces, a thin wisp from the volcano. Click: Merapi puffs. */
function borobudur(g, glowG, D, R) {
  const W = 380;
  ground(g, -W / 2 - GAP / 2, W / 2 + GAP / 2, R);

  // far layer: Merapi in diluted ink, with its smoke
  const far = el('g', { opacity: 0.42 }, g);
  pen(far, PEN, 'M44 -46 Q92 -122 122 -152 Q129 -157 137 -152 Q160 -120 184 -70');
  pen(far, FINE, 'M112 -138 q4 10 2 22 M146 -136 q-3 12 1 24');
  const peak = [129, -156];
  const puffs = Array.from({ length: 10 }, () => ({ node: el('circle', { r: 0, fill: 'none', stroke: 'currentColor', 'stroke-width': FINE * 1.6 }, far), age: -1, k: 1 }));
  let nextWisp = 0;
  const emit = (k) => { const p = puffs.find((q) => q.age < 0); if (p) { p.age = 0; p.k = k; p.dx = R(-2, 2); } };

  const trees = [tree(g, -176, 34, 12, R), tree(g, -156, 26, 9, R), tree(g, 162, 30, 11, R)];

  // foot + five square galleries
  shape(g, 'M-152 0 L-150 -8 Q0 -9 150 -8 L152 0 Z');
  for (let i = 0; i < 5; i++) {
    const hw = 136 - 13 * i, y0 = -8 - 9 * i, y1 = y0 - 9;
    shape(g, `M${-hw} ${y0} L${-hw} ${y1 + 0.4} Q0 ${y1 - 0.7} ${hw} ${y1 + 0.4} L${hw} ${y0} Z`);
    for (let x = -hw + 4; x < hw - 3; x += R(5.5, 7.5)) if (Math.abs(x) > 6) pen(g, FINE, `M${f(x)} ${f(y0 - 2)} L${f(x + 0.2)} ${f(y1 + 2.2)}`).setAttribute('opacity', '.55');
    for (let x = -hw + 6; x <= hw - 6; x += 12) if (Math.abs(x) > 8) pen(g, FINE, `M${f(x - 1.6)} ${f(y1)} Q${f(x - 1.6)} ${f(y1 - 3.2)} ${f(x)} ${f(y1 - 3.9)} Q${f(x + 1.6)} ${f(y1 - 3.2)} ${f(x + 1.6)} ${f(y1)}`);
  }
  // central stairway cut through the galleries
  shape(g, 'M-4.5 0 L-4.5 -53 L4.5 -53 L4.5 0 Z', FINE * 1.6);
  for (let y = -3; y > -52; y -= 3) pen(g, FINE, `M-4 ${y} L4 ${y}`);

  // three round terraces, back row first so the front row overlaps
  const stupa = (x, y) => {
    shape(g, `M${f(x - 3.7)} ${f(y)} Q${f(x - 4)} ${f(y - 6.2)} ${f(x)} ${f(y - 7.6)} Q${f(x + 4)} ${f(y - 6.2)} ${f(x + 3.7)} ${f(y)} Z`, PEN * 0.9);
    pen(g, FINE * 0.8, `M${f(x - 2.4)} ${f(y - 1.4)} L${f(x + 1)} ${f(y - 5.6)} M${f(x + 2.4)} ${f(y - 1.4)} L${f(x - 1)} ${f(y - 5.6)}`);
    pen(g, FINE * 1.2, `M${f(x)} ${f(y - 7.6)} L${f(x)} ${f(y - 10.4)}`);
  };
  const rows = [[62, 9], [50, 7], [38, 5]];
  for (let k = 2; k >= 0; k--) {
    const [hw, n] = rows[k], yb = -53 - 8 * k;
    shape(g, `M${-hw - 6} ${yb} L${-hw - 6} ${yb - 2.6} Q0 ${yb - 3.2} ${hw + 6} ${yb - 2.6} L${hw + 6} ${yb} Z`, PEN * 0.9);
    for (let j = 0; j < n; j++) stupa(-hw + (2 * hw * j) / (n - 1), yb - 2.6);
  }
  // main stupa and spire
  shape(g, 'M-17 -77 Q-18.5 -94 0 -99 Q18.5 -94 17 -77 Z');
  shape(g, 'M-5 -98.6 L-5 -104 L5 -104 L5 -98.6 Z', PEN * 0.9);
  pen(g, PEN, 'M0 -104 Q0.4 -111 0 -119');
  for (const y of [-108, -112, -115.5]) pen(g, FINE, `M-1.8 ${y} L1.8 ${y}`);

  // mist strands in front
  const mist = Array.from({ length: 4 }, (_, i) => ({ node: pen(g, FINE * 1.7), y: -14 - i * 9.5, len: R(60, 96), x: R(-W / 2, W / 2), v: R(3, 6) }));
  mist.forEach((m) => { m.node.setAttribute('stroke-dasharray', '16 5 6 5'); });

  const hit = el('rect', { x: -150, y: -160, width: 330, height: 160, fill: 'transparent', class: 'lm-hit' }, g);
  el('title', {}, hit).textContent = 'Borobudur, Magelang';
  hit.addEventListener('pointerdown', () => { for (let i = 0; i < 5; i++) emit(1.6 + i * 0.15); });
  caption(g, 0, 'BOROBUDUR · MAGELANG');

  return {
    width: W,
    update(t, wind, dt) {
      trees.forEach((tr) => tr.update(t, wind, dt));
      if (t > nextWisp) { emit(0.8); nextWisp = t + 2.6; }
      for (const p of puffs) {
        if (p.age < 0) continue;
        p.age += dt;
        const life = 5 * p.k;
        if (p.age > life) { p.age = -1; p.node.setAttribute('r', 0); continue; }
        const u = p.age / life;
        p.node.setAttribute('cx', f(peak[0] + p.dx + wind * 9 * u + 6 * u));
        p.node.setAttribute('cy', f(peak[1] - 30 * u * p.k));
        p.node.setAttribute('r', f((1.6 + 5 * u) * p.k));
        p.node.setAttribute('opacity', f((1 - u) * 0.9));
      }
      for (const m of mist) {
        m.x += (m.v + wind * 3) * dt;
        const span = W + m.len;
        if (m.x > W / 2) m.x -= span; if (m.x < -W / 2 - m.len) m.x += span;
        const u = clamp((m.x + W / 2) / (W - m.len), 0, 1);
        const y = m.y + 0.8 * wobble(t * 0.4 + m.y);
        m.node.setAttribute('d', `M${f(m.x)} ${f(y)} Q${f(m.x + m.len / 4)} ${f(y - 1.6)} ${f(m.x + m.len / 2)} ${f(y)} T${f(m.x + m.len)} ${f(y)}`);
        m.node.setAttribute('opacity', f(0.5 * Math.sin(Math.PI * u)));
      }
    },
  };
}

/* Surabaya — Sura (shark) and Buaya (crocodile) twisting around each other on a pedestal in a fountain,
   jaws open at each other. Moving: water jets flow and bend in the wind, jaws breathe.
   Click: the jets surge and both jaws snap shut. */
const crs = (p) => {
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d;
};
const turn = (v, deg) => { const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
const rotUV = (p, h, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - h[0], y = p[1] - h[1]; return [h[0] + x * c - y * s, h[1] + x * s + y * c]; };
// head frame at the end of a spine: u runs along the (turned) head direction, v toward the animal's back
function headFrame(P, wf, dorsal, deg) {
  const F = frame(P, 1), d = turn(F.t, deg), nd = turn(F.n, deg).map((k) => k * dorsal);
  const O = F.c, w = wf(1);
  return { w, p: (u, v) => [O[0] + d[0] * u + nd[0] * v, O[1] + d[1] * u + nd[1] * v] };
}
const teethPath = (H, pts, dir) => pts.map(([u, v]) => { const a = H.p(u - 0.9, v), b = H.p(u, v + dir * 1.7), c = H.p(u + 0.9, v); return `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(c[0])} ${f(c[1])}`; }).join('');

function surabaya(g, glowG, D, R) {
  const W = 260;
  ground(g, -W / 2 - GAP / 2, W / 2 + GAP / 2, R);

  // fountain basin wall
  shape(g, 'M-86 0 L-86 -7 Q0 -8.2 86 -7 L86 0 Z');
  for (let x = -80; x < 80; x += 9) pen(g, FINE, `M${x} -1.5 L${x + 5} -1.5`).setAttribute('opacity', '.5');

  // pedestal
  shape(g, 'M-29 -7 L-29 -12 L29 -12 L29 -7 Z');
  shape(g, 'M-22 -12 L-22 -37 L22 -37 L22 -12 Z');
  shape(g, 'M-27.5 -37 L-27 -42 Q0 -43 27 -42 L27.5 -37 Z');
  shape(g, 'M-12 -18 L-12 -31 L12 -31 L12 -18 Z', FINE * 1.4);
  for (const y of [-21.5, -24.5, -27.5]) pen(g, FINE, `M-8 ${y} L${f(R(4, 8))} ${y}`);

  // outlined limb: a wide ink stroke with a paper stroke inside it
  const limb = (d, w = 4.6) => {
    pen(g, w, d);
    el('path', { d, fill: 'none', stroke: 'var(--paper)', 'stroke-width': w - PEN * 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  };

  /* ---- Buaya, the crocodile (behind) ---- */
  const CP = [[-30, -44], [58, -54], [62, -150], [24, -156]];
  const CD = 1; // side of the spine its back is on
  const cw = (s) => (s < 0.55 ? lerp(0.9, 7.6, Math.pow(s / 0.55, 0.75)) : s < 0.86 ? 7.6 : lerp(7.6, 6, (s - 0.86) / 0.14));
  const leg = (s, along, len) => {
    const F = frame(CP, s), o = F.n.map((k) => -k * CD), hip = at(CP, cw, s, -CD, -2);
    const knee = [hip[0] + o[0] * len + F.t[0] * along, hip[1] + o[1] * len + F.t[1] * along];
    const foot = [knee[0] + o[0] * 2.5 - F.t[0] * along * 0.9, knee[1] + o[1] * 2.5 - F.t[1] * along * 0.9];
    limb(`M${f(hip[0])} ${f(hip[1])} Q${f(knee[0])} ${f(knee[1])} ${f(foot[0])} ${f(foot[1])}`);
    let toes = '';
    for (const a of [-30, 0, 30]) { const v = turn(o, a + (along > 0 ? -70 : 70) * CD); toes += `M${f(foot[0])} ${f(foot[1])}l${f(v[0] * 2.6)} ${f(v[1] * 2.6)}`; }
    pen(g, PEN, toes);
  };
  // far legs first, so the body covers their hips
  leg(0.46, -3, 6); leg(0.8, 3, 6);
  // body: belly edge from the neck to the tail tip, then a scaly ridged back up to the neck (left open for the head)
  const N = 46, belly = [], back = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    belly.push(at(CP, cw, s, -CD));
    const ridge = s > 0.04 && s < 0.97 ? (i % 2 ? (s < 0.55 ? 2.2 : 1.4) : 0) : 0;
    back.push(at(CP, cw, s, CD, ridge));
  }
  shape(g, crs(belly.reverse()) + crs(back).replace('M', 'L'));
  // osteoderm rows along the back, belly bands, tail rings
  for (let s = 0.32; s < 0.95; s += 0.045) { const p = at(CP, cw, s, CD, -2.6); blot(g, `M${f(p[0] - 0.7)} ${f(p[1])}a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0`); }
  let bands = '';
  for (let s = 0.36; s < 0.95; s += 0.04) { const a = at(CP, cw, s, -CD), b = at(CP, cw, s, -CD, -2.6); bands += `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`; }
  pen(g, FINE, bands).setAttribute('opacity', '.7');
  for (let s = 0.08; s < 0.5; s += 0.06) { const a = at(CP, cw, s, 1, -0.4), b = at(CP, cw, s, -1, -0.4); pen(g, FINE * 0.8, `M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])}`).setAttribute('opacity', '.5'); }
  // near legs over the body
  leg(0.5, -3, 7); leg(0.84, 3, 6.5);
  // head: lower jaw (swings), then skull with eye knob and nostril bump
  const CH = headFrame(CP, cw, CD, 6);
  const cJaw = shape(g), cHead = shape(g), cTeeth = pen(g, FINE * 1.2), cTeethLo = pen(g, FINE * 1.2);
  {
    const w = CH.w, up = [[0, w], [5, w + 0.4], [8, w + 3.2], [11.5, w + 3], [13.5, w + 0.4], [20, 3.4], [28, 2.7], [31, 3.7], [33.5, 3.1], [35.5, 1.1], [34.8, -0.6], [26, -0.7], [14, -0.5], [6, -1.4], [0, -w]];
    cHead.setAttribute('d', crs(up.map(([u, v]) => CH.p(u, v))));
    cTeeth.setAttribute('d', teethPath(CH, [11, 14, 17, 20, 23, 26, 29, 32].map((u) => [u, -0.6]), -1));
    const eye = CH.p(10.4, w + 1.4), nos = CH.p(32.6, 2.4);
    blot(g, `M${f(eye[0] - 1.1)} ${f(eye[1])}a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0 -2.2 0`);
    blot(g, `M${f(nos[0] - 0.6)} ${f(nos[1])}a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0`);
    const brow = [CH.p(8.4, w + 2.2), CH.p(10.6, w + 3), CH.p(12.6, w + 2.2)];
    pen(g, FINE, `M${f(brow[0][0])} ${f(brow[0][1])}Q${f(brow[1][0])} ${f(brow[1][1])} ${f(brow[2][0])} ${f(brow[2][1])}`);
    g.insertBefore(cJaw, cHead);
  }
  const crocJaw = (gape) => {
    const w = CH.w, h = [5, -1.2];
    const lo = [[8, -w + 0.4], [18, -3.8], [30, -2.8], [34.5, -1.6], [33.4, -0.6], [22, -0.7], [10, -0.8], h].map((p) => rotUV(p, h, -gape));
    cJaw.setAttribute('d', crs([[0, -w], ...lo].map(([u, v]) => CH.p(u, v))));
    const t = [12, 15, 18, 21, 24, 27, 30].map((u) => rotUV([u, -0.7], h, -gape));
    cTeethLo.setAttribute('d', teethPath(CH, t, 1));
  };

  /* ---- Sura, the shark (in front) ---- */
  const SP = [[34, -62], [-42, -40], [-60, -130], [-26, -136]];
  const SD = -1;
  const sw = (s) => (s < 0.12 ? lerp(1.4, 2.6, s / 0.12) : s < 0.62 ? lerp(2.6, 9, Math.pow((s - 0.12) / 0.5, 0.7)) : lerp(9, 7.2, (s - 0.62) / 0.38));
  const fin = (s0, s1, side, h, back, bow = 2) => {
    const a = at(SP, sw, s0, side, -0.8), b = at(SP, sw, s1, side, -0.8), F = frame(SP, (s0 + s1) / 2), n = F.n.map((k) => k * side);
    const tip = [(a[0] + b[0]) / 2 + n[0] * h - F.t[0] * back, (a[1] + b[1]) / 2 + n[1] * h - F.t[1] * back];
    const c1 = [(b[0] + tip[0]) / 2 + n[0] * bow * 0.3 + F.t[0] * bow, (b[1] + tip[1]) / 2 + n[1] * bow * 0.3 + F.t[1] * bow];
    const c2 = [(a[0] + tip[0]) / 2 - n[0] * bow * 0.2 + F.t[0] * bow * 0.6, (a[1] + tip[1]) / 2 - n[1] * bow * 0.2 + F.t[1] * bow * 0.6];
    shape(g, `M${f(b[0])} ${f(b[1])}Q${f(c1[0])} ${f(c1[1])} ${f(tip[0])} ${f(tip[1])}Q${f(c2[0])} ${f(c2[1])} ${f(a[0])} ${f(a[1])}`);
  };
  // crescent tail: tall upper lobe on the back side, shorter lower lobe
  {
    const F = frame(SP, 0.03), bk = F.t.map((k) => -k), nd = F.n.map((k) => k * SD);
    const a = at(SP, sw, 0.05, SD), b = at(SP, sw, 0.05, -SD), c = F.c;
    const up = [c[0] + bk[0] * 15 + nd[0] * 13, c[1] + bk[1] * 15 + nd[1] * 13];
    const lo = [c[0] + bk[0] * 7 - nd[0] * 9, c[1] + bk[1] * 7 - nd[1] * 9];
    const notch = [c[0] + bk[0] * 4.5, c[1] + bk[1] * 4.5];
    shape(g, `M${f(a[0])} ${f(a[1])}Q${f(a[0] + bk[0] * 6 + nd[0] * 7)} ${f(a[1] + bk[1] * 6 + nd[1] * 7)} ${f(up[0])} ${f(up[1])}Q${f(notch[0] + nd[0] * 4)} ${f(notch[1] + nd[1] * 4)} ${f(notch[0])} ${f(notch[1])}Q${f(notch[0] - nd[0] * 3)} ${f(notch[1] - nd[1] * 3)} ${f(lo[0])} ${f(lo[1])}Q${f(b[0] + bk[0] * 3 - nd[0] * 4)} ${f(b[1] + bk[1] * 3 - nd[1] * 4)} ${f(b[0])} ${f(b[1])}`);
  }
  fin(0.52, 0.68, SD, 16, 8, 3);      // first dorsal
  fin(0.2, 0.25, SD, 4, 2.5, 1);     // second dorsal
  fin(0.22, 0.27, -SD, 3.6, 2.2, 1); // anal
  fin(0.4, 0.46, -SD, 4.5, 3, 1);    // pelvic
  {
    const sb = [], st = [];
    for (let i = 0; i <= 40; i++) { const s = i / 40; sb.push(at(SP, sw, s, -SD)); st.push(at(SP, sw, s, SD)); }
    shape(g, crs(sb.reverse()) + crs(st).replace('M', 'L'));
  }
  // countershading line, gill slits
  const cs = [];
  for (let s = 0.1; s <= 1.001; s += 0.05) cs.push(at(SP, sw, s, -SD, -0.42 * sw(s)));
  pen(g, FINE, crs(cs)).setAttribute('opacity', '.75');
  let gills = '';
  for (const s of [0.87, 0.9, 0.93, 0.96]) { const a = at(SP, sw, s, SD, -0.3 * sw(s)), b = at(SP, sw, s, -SD, -0.45 * sw(s)), m = at(SP, sw, s - 0.02, SD, -1 * sw(s)); gills += `M${f(a[0])} ${f(a[1])}Q${f(m[0])} ${f(m[1])} ${f(b[0])} ${f(b[1])}`; }
  pen(g, FINE * 1.2, gills);
  // head: lower jaw (swings), then pointed snout with the mouth underneath
  const SH = headFrame(SP, sw, SD, -4);
  const sJaw = shape(g), sHead = shape(g), sTeeth = pen(g, FINE * 1.2), sTeethLo = pen(g, FINE * 1.2);
  {
    const w = SH.w, up = [[0, w], [6, w - 0.5], [13, w - 2.4], [19, 2.4], [22.5, 0.2], [21.5, -1.8], [17, -3], [10, -3.4], [4, -4.6], [0, -w]];
    sHead.setAttribute('d', crs(up.map(([u, v]) => SH.p(u, v))));
    sTeeth.setAttribute('d', teethPath(SH, [7, 9.4, 11.8, 14.2, 16.6].map((u) => [u, -3.3]), -1));
    const eye = SH.p(14.5, 1.8);
    blot(g, `M${f(eye[0] - 1.15)} ${f(eye[1])}a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0`);
    g.insertBefore(sJaw, sHead);
  }
  // pectoral fin last: it sweeps back over the belly
  fin(0.8, 0.88, -SD, 13, 8, 2.5);
  const sharkJaw = (gape) => {
    const w = SH.w, h = [3.5, -4.6];
    const lo = [[5, -w + 0.3], [12, -5], [16.5, -3.8], [15.6, -3.2], [9, -3.6], h].map((p) => rotUV(p, h, -gape));
    sJaw.setAttribute('d', crs([[0, -w], ...lo].map(([u, v]) => SH.p(u, v))));
    sTeethLo.setAttribute('d', teethPath(SH, [8, 10.4, 12.8, 15].map((u) => rotUV([u, -3.6], h, -gape)), 1));
  };

  // jets: dashed arcs that flow from the rim toward the pedestal
  const jets = [-78, -62, -46, 46, 62, 78].map((x) => {
    const n = pen(g, FINE * 1.5);
    n.setAttribute('stroke-dasharray', '1.6 3.4');
    return { n, x, land: x > 0 ? 30 : -30, h: R(16, 24) };
  });
  const splash = jets.map(() => pen(g, FINE));
  const surge = spring(14, 3.2);
  const snap = spring(26, 4.5);

  const hit = el('rect', { x: -90, y: -182, width: 180, height: 182, fill: 'transparent', class: 'lm-hit' }, g);
  el('title', {}, hit).textContent = 'Suro and Boyo monument, Surabaya';
  hit.addEventListener('pointerdown', () => { surge.kick(5); snap.kick(9); });
  caption(g, 0, 'SURA & BUAYA · SURABAYA');

  return {
    width: W,
    update(t, wind, dt) {
      const s = surge.step(0, dt);
      const shut = clamp(snap.step(0, dt), 0, 1);
      crocJaw((0.34 + 0.05 * Math.sin(t * 0.9)) * (1 - shut));
      sharkJaw((0.42 + 0.06 * Math.sin(t * 0.9 + 2)) * (1 - shut));
      jets.forEach((j, i) => {
        const H = j.h * (1 + Math.max(-0.4, s) * 0.55) + 1.2 * wobble(t * 2 + i);
        const mx = (j.x + j.land) / 2 + wind * 4;
        j.n.setAttribute('d', `M${j.x} -7.5 Q${f(mx)} ${f(-7.5 - 2 * H)} ${f(j.land + wind * 2)} -8`);
        j.n.setAttribute('stroke-dashoffset', f(-t * 22));
        const lx = j.land + wind * 2, k = Math.abs(Math.sin(t * 7 + i * 1.3));
        splash[i].setAttribute('d', `M${f(lx - 2 - k)} ${f(-9 - k * 1.5)} L${f(lx - 0.6)} -8.2 M${f(lx + 2 + k)} ${f(-9 - k * 1.5)} L${f(lx + 0.6)} -8.2`);
      });
    },
  };
}

/* Bali — candi bentar split gate between two penjor, a frangipani tree.
   Moving: penjor tips and their hanging sampian swing in the wind. Click: frangipani flowers fall. */
function bali(g, glowG, D, R) {
  const W = 300;
  ground(g, -W / 2 - GAP / 2, W / 2 + GAP / 2, R);

  // frangipani tree (kamboja): crooked branches, leaf clusters, flowers
  const kx = -118;
  pen(g, PEN, `M${kx - 2} 0 Q${kx - 3} -14 ${kx + 1} -26 Q${kx + 4} -34 ${kx + 12} -44`);
  pen(g, PEN, `M${kx + 2} 0 Q${kx + 2} -12 ${kx + 4} -22 Q${kx + 8} -30 ${kx + 15} -41`);
  pen(g, PEN, `M${kx + 1} -24 Q${kx - 8} -32 ${kx - 14} -46`);
  pen(g, PEN, `M${kx - 2} -20 Q${kx - 12} -26 ${kx - 22} -30`);
  const tips = [[kx + 14, -46], [kx - 14, -48], [kx - 23, -32]];
  const flower = (x, y, s = 1) => {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
      const px = x + Math.cos(a) * 2.2 * s, py = y + Math.sin(a) * 2.2 * s;
      shape(g, `M${f(x)} ${f(y)} Q${f(px + Math.cos(a + 1) * 1.6 * s)} ${f(py + Math.sin(a + 1) * 1.6 * s)} ${f(px)} ${f(py)} Z`, FINE);
    }
    blot(g, `M${f(x - 0.6)} ${f(y)} a0.6 0.6 0 1 0 1.2 0 a0.6 0.6 0 1 0 -1.2 0`);
  };
  for (const [x, y] of tips) {
    for (let k = 0; k < 4; k++) {
      const a = -Math.PI / 2 + (k - 1.5) * 0.6;
      const ex = x + Math.cos(a) * 9, ey = y + Math.sin(a) * 7;
      shape(g, `M${f(x)} ${f(y)} Q${f((x + ex) / 2 - Math.sin(a) * 2.2)} ${f((y + ey) / 2 + Math.cos(a) * 2.2)} ${f(ex)} ${f(ey)} Q${f((x + ex) / 2 + Math.sin(a) * 2.2)} ${f((y + ey) / 2 - Math.cos(a) * 2.2)} ${f(x)} ${f(y)}Z`, FINE * 1.3);
    }
    flower(x + 1, y - 3);
  }
  // falling flowers (pool)
  const petals = Array.from({ length: 8 }, () => ({ node: el('g', { visibility: 'hidden' }, g), age: -1 }));
  petals.forEach((p) => {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      el('path', { d: `M0 0 Q${f(Math.cos(a + 0.9) * 2.6)} ${f(Math.sin(a + 0.9) * 2.6)} ${f(Math.cos(a) * 2.3)} ${f(Math.sin(a) * 2.3)} Z`, class: 'pp', stroke: 'currentColor', 'stroke-width': FINE }, p.node);
    }
  });
  let nextIdle = 3;
  const drop = () => { const p = petals.find((q) => q.age < 0); if (!p) return; const tip = tips[(Math.random() * tips.length) | 0]; p.age = 0; p.x = tip[0] + R(-4, 4); p.y = tip[1]; p.spin = R(-90, 90); p.ph = R(0, 6); p.node.setAttribute('visibility', 'visible'); };

  // the split gate: right half drawn once, mirrored for the left
  const half = (parent) => {
    const j = () => R(-0.25, 0.25);
    const P = [[9, 0], [50, 0], [50, -6], [46, -6], [45, -12], [43 + j(), -40], [47, -42], [47, -46.5], [40.5, -48.5], [38.5 + j(), -70], [42.5, -72], [42.5, -76.5], [35.5, -78.5], [33 + j(), -98], [37, -100], [37, -104.5], [30, -106.5], [27 + j(), -122], [31, -124], [31, -128.5], [23, -130.5], [20 + j(), -144], [22, -146], [16, -152]];
    shape(parent, `${poly(P)} Q12 -158 9 -163 Z`);
    for (const y of [-12, -42, -46.5, -72, -76.5, -100, -104.5, -124, -128.5, -146]) {
      const xr = y > -42 ? 45 : y > -72 ? 46.5 : y > -100 ? 42 : y > -124 ? 36.5 : y > -146 ? 30.5 : 21.5;
      pen(parent, FINE, `M9.6 ${y} L${f(xr)} ${y}`);
    }
    // brick courses and carved flame-curls (karang) at each band
    for (let y = -16; y > -150; y -= R(5, 7)) {
      const xr = y > -40 ? 41 : y > -70 ? 37 : y > -98 ? 31.5 : y > -122 ? 25.5 : 18.5;
      const x0 = R(11, 16);
      if (xr - x0 > 6) pen(parent, FINE * 0.8, `M${f(x0)} ${f(y)} L${f(R(x0 + 4, xr))} ${f(y)}`).setAttribute('opacity', '.5');
    }
    for (const [x, y] of [[47, -44], [42.5, -74], [37, -102], [31, -126]]) pen(parent, FINE * 1.2, `M${x} ${y} q3.4 -0.4 3 -3.4 q-0.4 -2.2 -2.4 -1.4`);
  };
  half(el('g', {}, g));
  half(el('g', { transform: 'scale(-1 1)' }, g));
  for (let k = 0; k < 4; k++) pen(g, FINE * 1.2, `M${-9 + k * 0.4} ${-3 * k - 3} L${9 - k * 0.4} ${-3 * k - 3}`);

  // penjor: arching bamboo, fringe, a swinging sampian at the tip
  const penjor = [-1, 1].map((dir) => {
    const x0 = dir * 68;
    const shaft = [pen(g, PEN), pen(g, PEN)];
    const fringe = pen(g, FINE);
    const string = pen(g, FINE);
    const orn = shape(g, '', FINE * 1.3);
    shape(g, `M${x0 - 4} -40 L${x0 - 4} -46 L${x0 + 4} -46 L${x0 + 4} -40 Z`, FINE * 1.4);
    pen(g, FINE * 1.3, `M${x0 - 5.6} -45.6 L${x0} -50 L${x0 + 5.6} -45.6`);
    return { dir, x0, shaft, fringe, string, orn, tip: spring(9, 2.2), hang: pendulum(9, 1.2) };
  });

  const hit = el('rect', { x: -140, y: -170, width: 280, height: 170, fill: 'transparent', class: 'lm-hit' }, g);
  el('title', {}, hit).textContent = 'Candi bentar gate, Bali';
  hit.addEventListener('pointerdown', () => { for (let i = 0; i < 5; i++) drop(); penjor.forEach((p) => p.hang.kick(2.2)); });
  caption(g, 0, 'CANDI BENTAR · BALI');

  return {
    width: W,
    update(t, wind, dt) {
      if (t > nextIdle) { drop(); nextIdle = t + R(4, 7); }
      for (const p of penjor) {
        const sx = p.tip.step(wind * 3.2 + wobble(t * 0.6 + p.dir) * 1.2, dt);
        const tx = p.x0 - p.dir * 26 + sx, ty = -156 + Math.abs(sx) * 0.3;
        const c1x = p.x0 + p.dir * 1.5 + sx * 0.2, top = [p.x0 + sx * 0.5, -150];
        for (const [k, node] of p.shaft.entries()) {
          const o = (k ? 1 : -1) * 1.1;
          node.setAttribute('d', `M${f(p.x0 + o)} 0 Q${f(c1x + o)} -90 ${f(top[0] + o)} ${f(top[1])} Q${f(p.x0 - p.dir * 6 + sx * 0.8)} ${f(-168 + o)} ${f(tx)} ${f(ty + o * 0.5)}`);
        }
        let fr = '';
        for (let k = 0; k < 7; k++) {
          const u = k / 7;
          const fx = lerp(top[0], tx, u) - p.dir * 2, fy = lerp(-160, ty, u) + 2 - 4 * Math.sin(Math.PI * u);
          fr += `M${f(fx)} ${f(fy)} q${f(wind * 0.8 + p.dir * 0.4)} 3 ${f(wind * 1.2)} ${f(5 + (k % 2) * 2)} `;
        }
        p.fringe.setAttribute('d', fr);
        const a = p.hang.step(wind * 0.9 - sx * 0.3, dt);
        const ex = tx + Math.sin(a) * 11, ey = ty + Math.cos(a) * 11;
        p.string.setAttribute('d', `M${f(tx)} ${f(ty)} L${f(ex)} ${f(ey)}`);
        p.orn.setAttribute('d', `M${f(ex)} ${f(ey)} Q${f(ex - 4)} ${f(ey + 5)} ${f(ex + Math.sin(a) * 9)} ${f(ey + 12)} Q${f(ex + 4)} ${f(ey + 5)} ${f(ex)} ${f(ey)}Z`);
      }
      for (const p of petals) {
        if (p.age < 0) continue;
        p.age += dt;
        p.y += 9 * dt;
        p.x += (wind * 6 + Math.sin(p.age * 2.4 + p.ph) * 5) * dt;
        if (p.y > -1) { p.age = -1; p.node.setAttribute('visibility', 'hidden'); continue; }
        p.node.setAttribute('transform', `translate(${f(p.x)} ${f(p.y)}) rotate(${f(p.spin * p.age)}) scale(${f(0.8 + 0.2 * Math.cos(p.age * 3))} 1)`);
      }
    },
  };
}

/* Palembang — Jembatan Ampera over the Musi. Moving: a ketek boat chugs under the bridge,
   lamp reflections shiver on the water. Click: a chase of lights runs along the girders. */
function palembang(g, glowG, D, R) {
  const W = 380;
  // banks + river
  ground(g, -W / 2 - GAP / 2, -150, R);
  ground(g, 150, W / 2 + GAP / 2, R);
  pen(g, PEN, 'M-150 0 Q-146 3 -140 3.5 M150 0 Q146 3 140 3.5');
  const river = water(g, -140, 140, [3.5, 7.5]);

  // approach ramps and deck
  shape(g, 'M-176 0 L-120 -24 L-120 -28 Q-150 -16 -182 0 Z', PEN);
  shape(g, 'M176 0 L120 -24 L120 -28 Q150 -16 182 0 Z', PEN);
  shape(g, 'M-122 -24 L-122 -29 Q0 -30.4 122 -29 L122 -24 Q0 -25 -122 -24 Z');
  for (let x = -118; x < 120; x += 6) pen(g, FINE, `M${x} -29.6 L${x} -33`).setAttribute('opacity', '.65');
  pen(g, FINE * 1.3, 'M-120 -33 Q0 -34.2 120 -33');
  // piers
  for (const x of [-100, -55, 55, 100]) shape(g, `M${x - 4} 3 L${x - 3.4} -24 L${x + 3.4} -24 L${x + 4} 3 Z`, PEN);

  // towers with X-bracing
  for (const x of [-55, 55]) {
    shape(g, `M${x - 9} -29 L${x - 8} -132 L${x + 8} -132 L${x + 9} -29 Z`);
    shape(g, `M${x - 5} -36 L${x - 4.6} -126 L${x + 4.6} -126 L${x + 5} -36 Z`, FINE * 1.5);
    for (let y = -36; y > -124; y -= 15) pen(g, FINE, `M${x - 4.8} ${y} L${x + 4.6} ${y - 15} M${x + 4.8} ${y} L${x - 4.6} ${y - 15}`);
    shape(g, `M${x - 11} -132 L${x - 10} -138 L${x + 10} -138 L${x + 11} -132 Z`, PEN);
    shape(g, `M${x - 6} -138 L${x} -144 L${x + 6} -138 Z`, FINE * 1.5);
  }
  // twin girders with a Warren truss
  shape(g, 'M-47 -112 L-47 -118 Q0 -119 47 -118 L47 -112 Q0 -113 -47 -112 Z', PEN);
  shape(g, 'M-47 -100 L-47 -104 Q0 -104.8 47 -104 L47 -100 Q0 -100.8 -47 -100 Z', PEN);
  let tr = '';
  for (let x = -44; x < 44; x += 8) tr += `M${x} -104 L${x + 4} -112 L${x + 8} -104 `;
  pen(g, FINE, tr);
  const lights = [];
  for (let k = 0; k < 11; k++) {
    const x = -40 + k * 8;
    blot(g, `M${x - 0.9} -98.6 a0.9 0.9 0 1 0 1.8 0 a0.9 0.9 0 1 0 -1.8 0`);
    lights.push(el('circle', { cx: x, cy: -98.6, r: 6, fill: D.glow, opacity: 0.35 }, glowG));
  }
  // deck lamps (lifted onto the deck) with reflections on the water
  const deckG = el('g', { transform: 'translate(0 -33)' }, g), deckGlow = el('g', { transform: 'translate(0 -33)' }, glowG);
  const lamps = [-92, -20, 30, 92].map((x) => lamp(deckG, deckGlow, D.glow, x, 14));
  const refl = [-86, -14, 36, 98].map((x) => ({ x, node: el('path', { fill: 'none', stroke: 'var(--lm-light)', 'stroke-width': 1, 'stroke-linecap': 'round', opacity: 0.55 }, glowG) }));

  // ketek boat
  const boat = el('g', {}, g);
  shape(boat, 'M-15 -2 Q-13 3 -6 3.5 L9 3.5 Q14 3 16 -1 L16 -2.6 Q0 -2 -15 -3.4 Z');
  shape(boat, 'M-6 -2.6 L-5.4 -9 Q1 -10.4 7 -9 L7.6 -2.4 Z', FINE * 1.4);
  pen(boat, FINE, 'M-3 -3 L-3 -8.6 M4.5 -3 L4.5 -8.6');
  pen(boat, FINE * 1.4, 'M-15 -3 L-19 0.5');
  const puff = [0, 1, 2].map(() => el('circle', { r: 0, fill: 'none', stroke: 'currentColor', 'stroke-width': FINE }, g));
  const wake = pen(g, FINE * 1.2);

  let chase = -10;
  const hit = el('rect', { x: -130, y: -150, width: 260, height: 150, fill: 'transparent', class: 'lm-hit' }, g);
  el('title', {}, hit).textContent = 'Ampera Bridge, Palembang';
  hit.addEventListener('pointerdown', () => { chase = 0; });
  caption(g, 0, 'JEMBATAN AMPERA · PALEMBANG');

  return {
    width: W,
    update(t, wind, dt) {
      river.update(t, wind);
      lamps.forEach((l) => l.update(t));
      refl.forEach((r, i) => {
        let d = '';
        for (let k = 0; k < 3; k++) { const y = 3.5 + k * 2.6, w = 6 - k * 1.5, j = Math.sin(t * 6 + i * 2 + k * 1.7) * 1.4; d += `M${f(r.x - w / 2 + j)} ${y} L${f(r.x + w / 2 + j)} ${y} `; }
        r.node.setAttribute('d', d);
      });
      if (chase >= 0) chase += dt;
      if (chase > 4) chase = -10;
      lights.forEach((c, k) => {
        const pos = chase >= 0 ? (chase * 7) % 14 - 1.5 : -99;
        const hot = Math.exp(-((k - pos) ** 2) / 1.2);
        c.setAttribute('opacity', f(0.32 + 0.08 * wobble(t * 3 + k) + hot * 0.7));
        c.setAttribute('r', f(6 + hot * 4));
      });
      const period = 34, u = ((t / period) % 1);
      const bx = lerp(-150, 150, u), by = 1.5 + 0.5 * Math.sin(t * 2.3);
      const fade = clamp(Math.min(u, 1 - u) * 12, 0, 1);
      boat.setAttribute('transform', `translate(${f(bx)} ${f(by)}) rotate(${f(1.4 * wobble(t * 1.4))})`);
      boat.setAttribute('opacity', f(fade));
      wake.setAttribute('d', `M${f(bx - 18)} 4 q-6 1.2 -14 0.6 M${f(bx - 20)} 6.6 q-5 0.8 -10 0.2`);
      wake.setAttribute('opacity', f(fade * 0.7));
      puff.forEach((p, k) => {
        const a = ((t * 0.9 + k / 3) % 1);
        p.setAttribute('cx', f(bx - 19 - a * 6 + wind * 3 * a));
        p.setAttribute('cy', f(-1 - a * 9));
        p.setAttribute('r', f(0.8 + a * 2.4));
        p.setAttribute('opacity', f((1 - a) * fade * 0.8));
      });
    },
  };
}

/* Makassar — a pinisi schooner off Losari. Moving: sails fill with the wind, the hull rolls
   on the swell, the pennant streams. Click: a bigger wave rocks her. */
function makassar(g, glowG, D, R) {
  const W = 320;
  // Losari promenade on the left, sea to the right
  ground(g, -W / 2 - GAP / 2, -118, R);
  shape(g, 'M-122 0 L-122 -6 L-112 -6 L-110 4 Z', PEN);
  const promLamp = lamp(g, glowG, D.glow, -140, 26);
  ground(g, 146, W / 2 + GAP / 2, R);
  pen(g, PEN, 'M146 0 Q140 3 132 4');
  const sea = water(g, -108, 136, [3.5, 8]);

  const ship = el('g', {}, g);
  // masts, bowsprit, rigging (behind sails)
  pen(ship, PEN * 1.1, 'M-28 -18 Q-27.6 -84 -28 -150');
  pen(ship, PEN * 1.1, 'M16 -19 Q16.4 -88 16 -158');
  pen(ship, PEN, 'M-60 -21 L-110 -36');
  pen(ship, FINE, 'M-28 -150 L-110 -36 M16 -158 L-28 -150 M16 -158 L60 -26 M-28 -150 L-66 -22').setAttribute('opacity', '.6');

  // sails: paper shapes whose free edges bulge with the wind
  const sail = (pts, bulgeEdge) => ({ node: shape(ship, '', PEN * 0.9), seam: pen(ship, FINE), pts, bulgeEdge });
  const sails = [
    sail([[-30, -140], [-110, -36], [-52, -40]], 2),
    sail([[-30, -122], [-94, -31], [-46, -36]], 2),
    sail([[-30, -104], [-78, -27], [-41, -33]], 2),
    sail([[-28, -30], [-28, -112], [8, -119], [6, -31]], 3),
    sail([[16, -30], [16, -122], [54, -130], [56, -31]], 3),
    sail([[-28, -114], [-28, -146], [4, -121]], 2),
    sail([[16, -124], [16, -155], [49, -132]], 2),
  ];
  const pennant = paint(ship, '--lm-gold', '', FINE * 1.2);

  // hull: long sheer rising to the bow, high stern
  shape(ship, 'M-76 -23 Q-62 -4 -36 0.5 L42 0.5 Q60 -4 68 -27 L60 -28.5 Q26 -19.5 -18 -19.2 Q-52 -19 -76 -23 Z');
  pen(ship, FINE, 'M-70 -15 Q-30 -9 50 -12 M-62 -8 Q-20 -3.6 56 -6').setAttribute('opacity', '.6');
  shape(ship, 'M36 -23 L36 -33 L61 -33 L61 -27.6 Q50 -24 36 -23 Z', PEN * 0.9);
  for (const x of [41, 47, 53]) blot(ship, `M${x} -31 h2.6 v3 h-2.6 Z`);
  for (let x = -66; x < 36; x += 5) pen(ship, FINE, `M${x} ${f(-20.4 - (x < -40 ? (x + 40) * -0.05 : 0))} l0 -3.2`).setAttribute('opacity', '.7');
  pen(ship, FINE * 1.3, 'M-68 -24.5 Q-30 -22 36 -23.6');

  const roll = pendulum(3.2, 0.9);
  const fill = spring(6, 2.4, 1);
  const hit = el('rect', { x: -115, y: -165, width: 190, height: 170, fill: 'transparent', class: 'lm-hit' }, g);
  el('title', {}, hit).textContent = 'Pinisi schooner, Makassar';
  hit.addEventListener('pointerdown', () => { roll.kick(0.5); fill.kick(3); });
  caption(g, 0, 'PINISI · MAKASSAR');

  return {
    width: W,
    update(t, wind, dt) {
      sea.update(t, wind);
      promLamp.update(t);
      const a = roll.step(0.12 * wobble(t * 0.55) + 0.03 * wind, dt);
      const bob = 1.3 * wobble(t * 0.7 + 2);
      ship.setAttribute('transform', `translate(${f(bob * 0.4)} ${f(bob)}) rotate(${f((a * 180) / Math.PI * 0.35)})`);
      const b = fill.step(1 + clamp(wind, -1, 2.4) * 0.5, dt);
      for (const s of sails) {
        const P = s.pts, n = P.length;
        let d = `M${f(P[0][0])} ${f(P[0][1])}`;
        for (let k = 1; k <= n; k++) {
          const p = P[k - 1], q = P[k % n];
          if (k === s.bulgeEdge || (n === 3 && k === 3)) {
            const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
            const bulge = (4 + b * 3) * (n === 4 ? 1 : 0.7);
            d += ` Q${f(mx + (dy / l) * bulge)} ${f(my - (dx / l) * bulge)} ${f(q[0])} ${f(q[1])}`;
          } else d += ` L${f(q[0])} ${f(q[1])}`;
        }
        s.node.setAttribute('d', d + 'Z');
        // cloth seams run luff-parallel, bowing a little as the sail fills
        let sd = '';
        if (n === 4) {
          for (const u of [0.36, 0.68]) {
            const a0 = [lerp(P[0][0], P[3][0], u), lerp(P[0][1], P[3][1], u)], a1 = [lerp(P[1][0], P[2][0], u), lerp(P[1][1], P[2][1], u)];
            sd += `M${f(a0[0])} ${f(a0[1] - 1)} Q${f((a0[0] + a1[0]) / 2 + b * u * 2.2)} ${f((a0[1] + a1[1]) / 2)} ${f(a1[0])} ${f(a1[1] + 1)} `;
          }
        } else {
          const m = [(P[1][0] + P[2][0]) / 2, (P[1][1] + P[2][1]) / 2];
          sd = `M${f(lerp(P[0][0], m[0], 0.08))} ${f(lerp(P[0][1], m[1], 0.08))} Q${f((P[0][0] + m[0]) / 2 + b)} ${f((P[0][1] + m[1]) / 2)} ${f(lerp(P[0][0], m[0], 0.92))} ${f(lerp(P[0][1], m[1], 0.92))}`;
        }
        s.seam.setAttribute('d', sd);
      }
      let pd = 'M16 -158', top = '';
      for (let k = 1; k <= 6; k++) { const x = 16 + k * 3.2 * (0.6 + Math.min(1.4, Math.abs(wind) * 0.4 + 0.5)), y = -158 + Math.sin(t * 7 - k * 0.9) * k * 0.35; pd += ` L${f(x)} ${f(y - 1.4 + k * 0.2)}`; top = ` L${f(x)} ${f(y + 1.4 - k * 0.2)}` + top; }
      pennant.setAttribute('d', pd + top.replace(/^ L/, ' L') + ' L16 -155 Z');
    },
  };
}

/* ---------- strip ---------- */
const LANDMARKS = [borobudur, monas, surabaya, bali, palembang, makassar];
const GAP = 40;          // units between landmarks
const SPEED = 14;        // units per second the view drifts
const HEIGHT = 240;      // viewBox height; ground sits at y = 210

function mount(host) {
  const svg = el('svg', { class: 'lm-svg', 'aria-hidden': 'true', preserveAspectRatio: 'xMinYMid meet' }, host);
  const D = inkDefs(svg);
  const row = el('g', { filter: D.filter }, svg);
  const glowRow = el('g', { class: 'lm-glow' }, svg);
  const R = seeded(23);

  // Build the row twice so it can loop seamlessly.
  const items = [];
  const copy2 = [];
  let rowW = 0;
  for (let copy = 0; copy < 2; copy++) {
    let x = copy * rowW;
    let w0 = 0;
    for (const make of LANDMARKS) {
      const g = el('g', {}, row);
      const gg = el('g', {}, glowRow);
      const lm = make(g, gg, D, seeded(R(1, 9999) | 0));
      const cx = x + lm.width / 2;
      g.setAttribute('transform', `translate(${f(cx)} 210)`);
      gg.setAttribute('transform', `translate(${f(cx)} 210)`);
      items.push(lm);
      if (copy === 1) copy2.push(g, gg);
      x += lm.width + GAP;
      w0 += lm.width + GAP;
    }
    if (copy === 0) rowW = w0;
  }

  let vw = 1000;
  const fit = () => {
    const r = host.getBoundingClientRect();
    vw = Math.max(320, (HEIGHT * r.width) / Math.max(1, r.height));
    svg.setAttribute('viewBox', `0 0 ${f(vw)} ${HEIGHT}`);
  };
  fit();
  new ResizeObserver(fit).observe(host);

  const wind = pointerWind(host);
  // only one copy of the row is ever needed when it fills the view; otherwise hold still
  const draw = (t, dt) => {
    const w = wind.step(t);
    const scroll = rowW > 0 ? (t * SPEED) % rowW : 0;
    const scrolling = vw < rowW;
    const off = scrolling ? -scroll : (vw - rowW + GAP) / 2;
    copy2.forEach((g) => g.setAttribute('visibility', scrolling ? 'visible' : 'hidden'));
    row.setAttribute('transform', `translate(${f(off)} 0)`);
    glowRow.setAttribute('transform', `translate(${f(off)} 0)`);
    for (const it of items) it.update(t, w, dt);
  };
  window.__landmarks = { items, rowW };
  return draw;
}

/* ---------- loop: ?t=1.25 freezes, ?debug steps exactly ---------- */
function run(draw, host) {
  const q = new URLSearchParams(location.search);
  if (q.has('debug')) {
    let t = 0;
    draw(t, 1 / 60);
    window.__step = (s = 1) => { for (let i = 0, n = Math.round(s * 60); i < n; i++) draw((t += 1 / 60), 1 / 60); return t; };
    return;
  }
  const frozen = q.has('t') ? Number(q.get('t')) : null;
  const still = frozen !== null || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t0 = performance.now();
  let prev = 0, visible = true, running = false;
  const tick = (now) => {
    const t = frozen ?? (now - t0) / 1000;
    draw(t, Math.min(0.05, Math.max(0, t - prev))); prev = t;
    if (!still && visible) requestAnimationFrame(tick); else running = false;
  };
  const start = () => { if (!running) { running = true; requestAnimationFrame(tick); } };
  // pause when off-screen (performance rule), resume on return
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !still) start(); }).observe(host);
  start();
}

const host = document.getElementById('landmarks');
if (host) run(mount(host), host);
