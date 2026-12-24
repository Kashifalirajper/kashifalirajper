// Scrap to Supercar: a wreck on a small workshop floor that swaps its rusty panels for a glossy supercar, while the mechanic watches.
// Modelled as the job looks when it is done: new car on its wheels, old panels on the heap. src/stage/toys/scrap-to-supercar.ts winds it back.
import * as THREE from "three";
import { rrect } from "./kit.mjs";

const PAINT = "#1F46C8", CREAM = "#FFF1D6", INK = "#231F33", GLASS = "#1B2440", STEEL = "#AEB6C8", YELLOW = "#FFC73A", TEAL = "#1FB5A6", TEAL_DK = "#13897F", RUST = "#8A4726", MUD = "#5F4330", PRIMER = "#D3B7A6", MAROON = "#A23B3B", MUSTARD = "#E9B23C", SAGE = "#93AE9C", SKIN = "#E0A070", HAIR = "#4A2B1C";
const FLOOR = 0.24, O = [0.22, FLOOR, 0.1], A = 0.2; // the car: where it stands and how far its nose points at us

// ---- the body as a formula: x runs from tail to nose, a from the far sill (-1) over the top (0) to the near sill (1) ----
const END = 2.12, WHEELS = [1.28, -1.3], WR = 0.42, ARCH = 0.5;
/** Smooth line through [x, y] points. */
const curve = (pts) => (x) => {
  let i = pts.findIndex((p) => x < p[0]) - 1; if (i === -2) i = pts.length - 2; i = Math.max(0, Math.min(pts.length - 2, i));
  const s = (j) => { const a = pts[Math.max(0, j - 1)], b = pts[Math.min(pts.length - 1, j + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); };
  const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], h = x1 - x0, t = Math.min(1, Math.max(0, (x - x0) / h)), u = 1 - t;
  return y0 * (1 + 2 * t) * u * u + s(i) * h * t * u * u + y1 * (3 - 2 * t) * t * t - s(i + 1) * h * u * t * t;
};
const deck = curve([[-2.12, 1.06], [-1.7, 1.1], [-0.9, 1.0], [0, 0.94], [0.8, 0.89], [1.4, 0.76], [2.12, 0.52]]);
const wide = curve([[-2.12, 1.04], [-1.3, 1.2], [-0.35, 1.04], [0.45, 1.03], [1.28, 1.15], [2.12, 1.0]]);
const swell = (x) => 0.28 * Math.exp(-(((x - 1.2) / 0.48) ** 2)) + 0.22 * Math.exp(-(((x + 1.3) / 0.5) ** 2));
const close = (x) => (1 - Math.min(1, Math.abs(x / END)) ** 6) ** (1 / 5);
const sill = (x) => { for (const w of WHEELS) { const d = Math.abs(x - w); if (d <= ARCH) return WR + Math.sqrt(ARCH * ARCH - d * d); } return 0.24; };
const N = 3;
const ring = (x, f) => { // f is the angle down from the top
  const c = close(x), w = wide(x) * c, mid = 0.55, s = Math.sin(f) ** (2 / N), cos = Math.cos(f), y = Math.abs(cos) ** (2 / N);
  return [w * s, cos > 0 ? mid + (deck(x) - mid) * c * y + swell(x) * c * Math.exp(-(((s - 0.74) / 0.22) ** 2)) * Math.min(1, cos * 2.5) : mid - (mid - 0.12) * c * y];
};
const shell = (x, a) => {
  const k = Math.abs(a), f0 = Math.asin(0.85 ** (N / 2)); let f;
  if (k <= 0.7) f = Math.asin(((k / 0.7) * 0.85) ** (N / 2));
  else { let lo = f0, hi = 2.9; const y = sill(x); for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (ring(x, m)[1] > y) lo = m; else hi = m; } f = f0 + ((lo - f0) * (k - 0.7)) / 0.3; }
  const [z, y] = ring(x, f); return [x, y, Math.sign(a) * z];
};
/** The same body after a hard life. */
const bent = (x, a) => { const [, y, z] = shell(x, a), d = 0.022 * Math.sin(x * 6.1 + a * 9) + 0.02 * Math.sin(x * 11 - a * 14); return [x, y + d, z + d * Math.sign(a) * Math.min(1, Math.abs(a) * 3)]; };
const roof = curve([[-1.95, 1.02], [-1.45, 1.2], [-0.85, 1.38], [-0.25, 1.46], [0.25, 1.38], [0.7, 1.12], [1.08, 0.86]]);
const cabW = curve([[-1.95, 0.5], [-1.2, 0.8], [-0.4, 0.94], [0.4, 0.93], [1.08, 0.74]]);
const cabin = (x, a) => { const k = Math.min(1.2, Math.abs(a)), f = (k * Math.PI) / 2, c = Math.max(0, Math.cos(f)) ** 0.62; return [x, 0.84 + (roof(x) - 0.84) * c, Math.sign(a) * cabW(x) * Math.sin(f) ** 0.62 * (1 - 0.3 * c)]; };

const normal = (f, x, a) => {
  const e = 2e-3, p = f(x + e, a), q = f(x - e, a), r = f(x, a + e), s = f(x, a - e), u = [r[0] - s[0], r[1] - s[1], r[2] - s[2]], v = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n);
  return l < 1e-8 ? [Math.sign(x), 0, 0] : n.map((c) => c / l);
};
/** A sheet of formula `f` over a grid. `hole` leaves cells out, `lift` raises it off the surface, `inside` turns it to face inwards. */
const sheet = (k, f, xs, as, color, { lift = 0, hole, inside, ...o } = {}) => {
  const pos = [], nor = [], idx = [], L = as.length;
  for (const x of xs) for (const a of as) { const p = f(x, a), n = normal(f, x, a); pos.push(...p.map((c, i) => c + n[i] * lift)); nor.push(...(inside ? n.map((c) => -c) : n)); }
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < L - 1; j++) {
    if (hole?.((xs[i] + xs[i + 1]) / 2, (as[j] + as[j + 1]) / 2)) continue;
    const q = i * L + j; if (inside) idx.push(q, q + L, q + 1, q + 1, q + L, q + L + 1); else idx.push(q, q + 1, q + L, q + 1, q + L + 1, q + L);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  k.add(g, color, { mat: "gloss", ...o });
};
/** A soft-edged stain that hugs the surface. */
const stain = (k, f, x, a, rx, ra, color, lift = 0.02) => {
  const pos = [], nor = [], idx = [], n = 12, q0 = k.rnd(0, 6), r = Array.from({ length: n }, (_, i) => 0.95 + 0.16 * Math.sin((i / n) * 12.566 + q0) + 0.13 * Math.sin((i / n) * 18.85 + q0 * 2));
  const put = (px, pa) => { const p = f(px, pa), m = normal(f, px, pa); pos.push(...p.map((c, i) => c + m[i] * lift)); nor.push(...m); };
  put(x, a);
  for (const q of [0.55, 1]) for (let i = 0; i < n; i++) { const t = (i / n) * 6.283; put(x + Math.cos(t) * rx * r[i] * q, a + Math.sin(t) * ra * r[i] * q); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(0, 1 + j, 1 + i, 1 + i, 1 + j, 1 + n + i, 1 + j, 1 + n + j, 1 + n + i); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  k.add(g, color);
};
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const both = (l) => [...l.map((a) => -a).reverse(), ...(l[0] ? [0] : []), ...l].filter((a, i, all) => !i || a !== all[i - 1]);
const archX = (w, q) => q.flatMap((s) => (s ? [w - s * ARCH, w + s * ARCH] : [w]));
const sorted = (l) => [...new Set(l.map((x) => +x.toFixed(4)))].sort((a, b) => a - b);
const DOOR = [-0.52, 0.56], BONNET = [1.04, 1.76];
const inDoor = (x, a) => x > DOOR[0] && x < DOOR[1] && a > 0.7 && a < 0.94;
const inBonnet = (x, a) => x > BONNET[0] && x < BONNET[1] && Math.abs(a) < 0.48;
const inCabin = (x, a) => Math.abs(x) < 0.7 && Math.abs(a) < 0.6;
const inWindow = (x, a) => x > DOOR[0] && x < DOOR[1] && a > 0.44;

/** Draws the piece as it sits on the car. */
const onCar = (k, fn) => k.group({ at: O, rot: [0, -A, 0] }, fn);

const wheel = (k) => { // faces +z
  k.lathe([[0, -0.12], [0.26, -0.12], [0.38, -0.17], [0.42, -0.08], [0.42, 0.1], [0.37, 0.18], [0.28, 0.18]], INK, { rot: [Math.PI / 2, 0, 0], sides: 20 });
  k.lathe([[0, 0.06], [0.25, 0.09], [0.27, 0.2], [0.3, 0.19]].reverse(), "#7F88A3", { rot: [Math.PI / 2, 0, 0], sides: 16, mat: "gloss" });
  const star = Array.from({ length: 20 }, (_, i) => { const q = Math.floor(i / 4) * 1.2566, [t, r] = [[-0.14, 0.27], [0.14, 0.27], [0.4, 0.11], [0.8566, 0.11]][i % 4]; return new THREE.Vector2(Math.sin(-q - t) * r, Math.cos(-q - t) * r); });
  k.add(new THREE.ShapeGeometry(new THREE.Shape(star)), CREAM, { at: [0, 0, 0.17], mat: "gloss" });
  k.lathe([[0.09, 0], [0.07, 0.05], [0, 0.07]], YELLOW, { at: [0, 0, 0.16], rot: [Math.PI / 2, 0, 0], sides: 9, mat: "gloss" });
};
/** Flat lettering: only the front faces of k.text, since nobody sees the sides. */
const print = (k, str, size, at, rot) => {
  k.text(str, size, 0.01, INK, { at, rot, bevel: 0, curve: 2 });
  const { geo } = k.nodes.get(k.cur).parts.at(-1), n = geo.attributes.normal, i = geo.index.array, f = new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler(...rot)).transformDirection(k.m), keep = [];
  for (let j = 0; j < i.length; j += 3) if (f.x * n.getX(i[j]) + f.y * n.getY(i[j]) + f.z * n.getZ(i[j]) > 0.9) keep.push(i[j], i[j + 1], i[j + 2]);
  geo.setIndex(keep);
};
/** A plain little block, for things too small to need round edges. */
const block = (k, w, h, d, color, o) => k.add(new THREE.BoxGeometry(w, h, d), color, o);

export default function scrapToSupercar(k) {
  // ---- the floor: cream tiles with a hazard strip along the front ----
  k.extrude(rrect(5.6, 4.0, 0.7), FLOOR - 0.04, "#26355C", { rot: [-Math.PI / 2, 0, 0], bevel: 0.05, curve: 4 });
  k.add(new THREE.ShapeGeometry(rrect(5.3, 3.7, 0.56), 4), "#EADFCB", { at: [0, FLOOR - 0.02, 0], rot: [-Math.PI / 2, 0, 0] });
  const flat = (w, d, x, z, color) => k.add(new THREE.PlaneGeometry(w, d, Math.ceil(w), Math.ceil(d)), color, { at: [x, FLOOR, z], rot: [-Math.PI / 2, 0, 0] });
  for (const x of [-1.8, -0.9, 0, 0.9, 1.8]) flat(0.03, 3.3, x, -0.18, "#CDBFA6");
  for (const z of [-0.9, 0, 0.9]) flat(5.2, 0.03, 0, z, "#CDBFA6");
  k.add(new THREE.PlaneGeometry(4.6, 0.26, 5, 1), YELLOW, { at: [0, FLOOR, 1.6], rot: [-Math.PI / 2, 0, 0] });
  for (let i = 0; i < 11; i++) { const x = -2.08 + i * 0.41, g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([x, 0, 1.73, x + 0.2, 0, 1.73, x + 0.32, 0, 1.47, x + 0.12, 0, 1.47], 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); k.add(g, INK, { at: [0, FLOOR + 0.025, 0] }); }

  // scrap heap: the bottom of the pile, the old panels land on top
  k.group({ at: [-1.95, FLOOR, -1.25] }, () => {
    k.box(1.15, 0.62, 0.95, RUST, { at: [0.05, 0, -0.05], rot: [0, 0.15, 0], r: 0.1, seg: 1 });
    k.box(0.75, 0.44, 0.6, TEAL_DK, { at: [0.34, 0.5, -0.1], rot: [0.1, -0.3, 0.12], r: 0.09 });
    k.box(0.6, 0.4, 0.6, MAROON, { at: [-0.34, 0.5, 0.05], rot: [-0.1, 0.5, -0.1], r: 0.09 });
    k.lathe([[0.2, -0.1], [0.32, -0.12], [0.36, 0], [0.32, 0.12], [0.2, 0.1]], INK, { at: [-0.5, 0.34, 0.48], rot: [1.25, 0, 0.2], sides: 14 });
    k.tube([[-0.5, 0.5, -0.4], [-0.7, 1.3, -0.45], [-0.5, 1.75, -0.4], [-0.2, 1.7, -0.35]], 0.065, STEEL, { sides: 5, seg: 8, mat: "metal" });
  });

  // tyre stack
  for (const i of [0, 1]) k.lathe([[0.2, 0], [0.38, 0], [0.45, 0.07], [0.45, 0.23], [0.38, 0.3], [0.2, 0.3], [0.2, 0.02]], i ? "#3A3448" : INK, { at: [-2.15 + i * 0.05, FLOOR + i * 0.29, 1.2], sides: 16 });

  // bricks the wreck rests on
  for (let i = 0; i < 2; i++) k.box(0.46, 0.13, 0.24, "#C65A3C", { at: [0.95, FLOOR + i * 0.125, 1.1], rot: [0, i * 0.35 - 0.3, 0], r: 0.025 });

  // tool chest
  k.group({ at: [1.25, FLOOR, -1.55], rot: [0, 0.12, 0] }, () => {
    k.box(1.0, 1.5, 0.62, "#D8413A", { r: 0.08, seg: 1, edge: 2, mat: "gloss" });
    for (const [y, h] of [[0.16, 0.42], [0.62, 0.32], [0.98, 0.2], [1.22, 0.18]]) { block(k, 0.86, h, 0.08, "#EE5A4C", { at: [0, y + h / 2, 0.3], mat: "gloss" }); block(k, 0.4, 0.05, 0.06, CREAM, { at: [0, y + h - 0.08, 0.34] }); }
    k.cyl(0.16, 0.13, 0.28, TEAL, { at: [0.26, 1.48, 0], sides: 14 });
  });

  // shop crane: post, brace, jib over the engine bay, hook
  const P = [2.3, FLOOR, -1.4], B = [1.55, 3.3, 0.37], len = Math.hypot(B[0] - P[0], B[2] - P[2]), dir = Math.atan2(B[0] - P[0], B[2] - P[2]);
  k.group({ at: P, rot: [0, dir, 0] }, () => {
    k.box(0.6, 0.16, 0.7, INK, { r: 0.05 });
    k.box(0.26, 3.05, 0.26, YELLOW, { at: [0, 0.1, 0], r: 0.06, edge: 4, mat: "gloss" });
    for (let i = 0; i < 3; i++) block(k, 0.285, 0.16, 0.285, INK, { at: [0, 0.58 + i * 0.36, 0] });
    k.box(0.24, 0.26, len + 0.5, YELLOW, { edge: 3, at: [0, 3.0, len / 2], r: 0.06, mat: "gloss" });
    k.cyl(0.07, 0.07, 1.25, STEEL, { at: [0, 2.05, 0.08], rot: [0.72, 0, 0], sides: 10, mat: "metal" });
    k.cyl(0.17, 0.17, 0.32, "#D8413A", { at: [-0.16, 2.98, len], rot: [0, 0, -Math.PI / 2], sides: 14, mat: "gloss" });
    k.cyl(0.03, 0.03, 0.24, INK, { at: [0, 2.68, len], sides: 6 });
    k.torus(0.1, 0.035, INK, { at: [0, 2.6, len], arc: 4.4, rot: [0, 0, 2.4], sides: 5, seg: 10 });
  });

  // ---- the car ----
  // chassis: frame, bay, seats, three wheels
  k.node("tub", O, () => onCar(k, () => {
    block(k, 3.5, 0.2, 1.3, INK, { at: [0.02, 0.34, 0] });
    k.box(1.3, 0.22, 1.86, "#33405F", { at: [-0.02, 0.22, 0], r: 0.06, edge: 2 });
    for (const s of [-1, 1]) block(k, 1.1, 0.14, 0.12, YELLOW, { at: [1.4, 0.49, s * 0.42] }); // front rails
    k.box(0.3, 0.26, 1.0, STEEL, { at: [1.86, 0.3, 0], r: 0.05, mat: "metal" }); // radiator
    block(k, 0.12, 0.5, 1.6, "#33405F", { at: [0.86, 0.61, 0] }); // firewall
    k.box(0.9, 0.5, 1.2, "#33405F", { at: [-1.4, 0.42, 0], r: 0.1, seg: 1 }); // boot
    for (const x of WHEELS) { block(k, 0.1, 0.1, 1.7, STEEL, { at: [x, WR, 0], mat: "metal" }); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) if (x > 0) k.torus(0.1, 0.045, YELLOW, { at: [x, 0.54 + i * 0.12, s * 0.66], rot: [Math.PI / 2, 0.15, 0], sides: 4, seg: 8 }); }
    for (const s of [-1, 1]) { k.box(0.56, 0.2, 0.62, CREAM, { at: [-0.12, 0.4, s * 0.42], r: 0.08 }); k.box(0.2, 0.72, 0.62, CREAM, { at: [-0.46, 0.44, s * 0.42], rot: [0, 0, 0.22], r: 0.09 }); }
    k.box(0.2, 0.2, 1.6, INK, { at: [0.72, 0.74, 0], r: 0.07, edge: 2 }); // dashboard
    k.torus(0.2, 0.035, INK, { at: [0.5, 0.9, 0.42], rot: [0, Math.PI / 2 - 0.35, 0], sides: 4, seg: 11 });
    for (const [x, s] of [[1.28, -1], [-1.3, -1], [-1.3, 1]]) k.group({ at: [x, WR, s * 0.96], rot: [0, s < 0 ? Math.PI : 0, 0] }, () => wheel(k));
  }));

  // new shell: glossy, twin stripes, glass, tail
  const AS = [0.14, 0.3, 0.48, 0.6, 0.7, 0.77, 0.85, 0.94, 1], ends = [2.12, 2.11, 2.07, 1.98, 1.86];
  const XS = sorted([...ends, -2.12, -2.1, -2.0, -1.88, ...DOOR, ...BONNET, ...steps(DOOR[0], DOOR[1], 4), ...WHEELS.flatMap((w) => archX(w, [1.02, 1, 0.92, 0.72, 0.4, 0]))]);
  const CX = sorted([...steps(-1.95, DOOR[0], 5), ...steps(DOOR[0], DOOR[1], 4), ...steps(DOOR[1], 1.08, 3)]), CA = both([0, 0.12, 0.26, 0.44, 0.62, 0.8, 1]);
  const lip = (f, s, color, x0 = -2.04, x1 = 2.04, r = 0.035) => k.tube(sorted([x0, x1, -0.72, -0.3, 0.2, 0.7, ...WHEELS.flatMap((w) => archX(w, [1.01, 0.99, 0.9, 0.66, 0.35, 0]))]).filter((x) => x >= x0 && x <= x1).map((x) => { const p = f(x, s); return [p[0], p[1], p[2]]; }), r, color, { sides: 3, seg: Math.round((x1 - x0) * 8), mat: "gloss" });
  const stripes = (f, x0, x1, n, lift = 0.03) => { for (const s of [-1, 1]) sheet(k, f, steps(x0, x1, n), s > 0 ? [0.05, 0.12, 0.2] : [-0.2, -0.12, -0.05], CREAM, { lift }); };
  k.node("shell", [O[0], O[1] + 0.5, O[2]], () => onCar(k, () => {
    sheet(k, shell, XS, both(AS), PAINT, { hole: (x, a) => inDoor(x, a) || inBonnet(x, a) || inCabin(x, a) });
    sheet(k, shell, sorted([2.0, ...BONNET, ...DOOR, -2.0, ...WHEELS.flatMap((w) => archX(w, [1, 0.75, 0]))]), both([0.48, 0.6, 0.7, 0.94, 0.99]), INK, { lift: -0.03, inside: true, hole: (x, a) => inDoor(x, a) || inBonnet(x, a) || inCabin(x, a) });
    for (const s of [-1, 1]) lip(shell, s, PAINT);
    // cabin: painted, with glass laid into it and a dark lining
    sheet(k, cabin, CX, CA, PAINT, { hole: inWindow });
    sheet(k, cabin, [-1.2, -0.85, ...DOOR, 0.9], both([0.2, 0.44, 0.7, 1]), INK, { lift: -0.05, inside: true, hole: inWindow });
    sheet(k, cabin, steps(0.4, 1.0, 5), steps(-0.62, 0.62, 8), GLASS, { lift: 0.02 }); // windscreen
    sheet(k, cabin, steps(-1.62, -0.98, 4), steps(-0.4, 0.4, 6), GLASS, { lift: 0.02 }); // rear window
    sheet(k, cabin, steps(-0.46, 0.5, 3), steps(-0.95, -0.56, 3), GLASS, { lift: 0.02 }); // far side window
    for (const s of [-1, 1]) sheet(k, cabin, steps(-1.05, -0.62, 3), s > 0 ? steps(0.6, 0.93, 3) : steps(-0.93, -0.6, 3), GLASS, { lift: 0.02 }); // quarter windows
    stripes(cabin, -0.9, 0.36, 7); stripes(shell, BONNET[1] + 0.02, 1.98, 3, 0.042); stripes(shell, -2.06, -1.72, 4);
    // air intakes behind the doors
    for (const s of [-1, 1]) sheet(k, shell, [-0.78, -0.72, -0.66, -0.6], s > 0 ? steps(0.74, 0.9, 3) : steps(-0.9, -0.74, 3), INK, { lift: 0.022 });
    // face: a grinning grille and the name plate
    const grin = new THREE.Shape(); grin.moveTo(-0.62, 0.1); grin.quadraticCurveTo(0, -0.02, 0.62, 0.1); grin.quadraticCurveTo(0.56, -0.16, 0.3, -0.17); grin.lineTo(-0.3, -0.17); grin.quadraticCurveTo(-0.56, -0.16, -0.62, 0.1);
    k.extrude(grin, 0.12, INK, { at: [2.02, 0.5, 0], rot: [0, Math.PI / 2, 0], bevel: 0.03, curve: 4 });
    k.box(0.16, 0.09, 1.7, CREAM, { at: [2.0, 0.17, 0], r: 0.04, edge: 3, mat: "gloss" });
    block(k, 0.06, 0.24, 1.02, CREAM, { at: [2.13, 0.38, 0] });
    print(k, "SUPERCAR", 0.17, [2.165, 0.32, 0], [0, Math.PI / 2, 0]);
    // tail: wing, lamps, pipes
    k.box(0.42, 0.08, 2.0, CREAM, { edge: 3, at: [-1.96, 1.3, 0], rot: [0, 0, -0.14], r: 0.035, mat: "gloss" });
    for (const s of [-1, 1]) {
      block(k, 0.26, 0.34, 0.08, PAINT, { at: [-1.86, 1.13, s * 0.62], rot: [0, 0, 0.2], mat: "gloss" });
      k.box(0.48, 0.22, 0.07, PAINT, { at: [-1.96, 1.23, s * 1.0], r: 0.03, mat: "gloss" });
      block(k, 0.08, 0.14, 0.5, "#FF4A3D", { at: [-2.09, 0.83, s * 0.6], mat: "glow" });
      k.lathe([[0.07, 0.1], [0.075, 0.32], [0.11, 0.32], [0.11, 0]].reverse(), STEEL, { at: [-1.98, 0.34, s * 0.32], rot: [0, 0, Math.PI / 2], sides: 10, mat: "metal" });
    }
    for (const s of [-1, 1]) k.sphere(0.1, PAINT, { at: [0.68, 1.06, s * 1.0], squash: [0.8, 0.75, 1.4], detail: 7, mat: "gloss" }); // mirrors
  }), { occlude: false });

  const load = (name, at, rot, s, from, fn) => k.node(name, at, () => k.group({ at, rot, scale: s }, () => k.group({ at: from.map((c) => -c) }, fn)), { reach: 0.9 });
  const OX = sorted([...ends.filter((_, i) => i % 2 === 0).map((x) => -x), -1.95, 0.62, ...steps(DOOR[0], DOOR[1], 3), ...archX(-1.3, [1.02, 0.99, 0.87, 0.55, 0])]), FX = sorted([0.62, ...BONNET, ...ends, ...archX(1.28, [1.02, 0.99, 0.87, 0.55, 0])]), OA = both([0.24, 0.48, 0.6, 0.7, 0.82, 0.94, 1]);
  // old tail and cabin: primer, rust and mud
  load("oldRear", [-1.9, 1.5, -1.2], [0.1, 0.45, 0.14], 0.6, [-0.8, 0.8, 0], () => {
    sheet(k, bent, OX, OA, PRIMER, { hole: (x, a) => inDoor(x, a) || inCabin(x, a), mat: "clay" });
    for (const s of [-1, 1]) lip(bent, s, RUST, -2.04, 0.62, 0.045);
    sheet(k, cabin, sorted([...steps(-1.95, DOOR[0], 5), ...steps(DOOR[0], DOOR[1], 3), 0.82, 1.08]), CA.filter((_, i) => i % 2 === 0), PRIMER, { hole: inWindow, mat: "clay" });
    sheet(k, cabin, [-1.2, -0.85, ...DOOR, 0.9], both([0.2, 0.44, 0.7, 1]), INK, { lift: -0.05, inside: true, hole: inWindow });
    sheet(k, cabin, steps(0.4, 1.0, 4), steps(-0.6, 0.6, 6), "#5B6472", { lift: 0.02 });
    k.tube([[0, 0, 0], [0.1, 0.16, 0.06], [0.05, 0.24, 0.22], [0.16, 0.36, 0.3]].map(([x, y, z]) => { const p = cabin(0.86 - y * 1.1, -0.3 + z * 1.3); return [p[0] + 0.03, p[1] + 0.02, p[2] + x * 0.1]; }), 0.016, CREAM, { sides: 4, seg: 5, tension: 0 }); // crack in the windscreen
    sheet(k, cabin, steps(-1.6, -0.98, 3), steps(-0.4, 0.4, 4), "#5B6472", { lift: 0.02 });
    for (const [f, x, a, rx, ra, c] of [[shell, -1.3, 0.62, 0.34, 0.16, RUST], [shell, -1.86, 0.45, 0.16, 0.3, MUD], [shell, -1.75, 0.86, 0.2, 0.12, RUST], [shell, -1.4, -0.5, 0.3, 0.2, RUST], [cabin, -0.35, 0.12, 0.36, 0.22, RUST], [cabin, -0.8, -0.3, 0.24, 0.2, MUD], [cabin, -0.82, 0.76, 0.12, 0.16, RUST]]) stain(k, f, x, a, rx, ra, c, f === shell ? 0.05 : 0.025);
    block(k, 0.08, 0.14, 0.4, MAROON, { at: [-2.09, 0.83, 0.6] });
  });
  // old front: one lamp left, the other hanging out, and a name plate too
  load("oldFront", [-1.98, 2.35, -1.2], [0.25, -0.75, 0.3], 0.6, [1.35, 0.65, 0], () => {
    sheet(k, bent, FX, OA, SAGE, { hole: inBonnet, mat: "clay" });
    sheet(k, shell, steps(0.7, 1.95, 4), both([0.55, 0.8]), INK, { lift: -0.09, inside: true, hole: (x, a) => Math.abs(a) < 0.6 });
    for (const s of [-1, 1]) lip(bent, s, RUST, 0.62, 2.04, 0.045);
    for (const [x, a, rx, ra, c] of [[1.05, 0.72, 0.24, 0.1, RUST], [1.62, 0.66, 0.16, 0.12, MUD], [1.9, 0.3, 0.1, 0.24, RUST], [1.3, -0.62, 0.3, 0.12, RUST], [0.74, 0.88, 0.08, 0.1, MUD]]) stain(k, shell, x, a, rx, ra, c, 0.05);
    k.box(0.12, 0.2, 1.0, INK, { at: [2.08, 0.42, 0], r: 0.05 });
    k.box(0.14, 0.12, 1.9, STEEL, { edge: 3, at: [2.06, 0.26, 0], rot: [0.09, 0, 0], r: 0.05, mat: "metal" });
    k.group({ at: [2.2, 0.36, -0.1], rot: [0, Math.PI / 2, 0.16] }, () => { block(k, 0.66, 0.24, 0.05, "#E2C98F", {}); print(k, "SCRAP", 0.17, [0, -0.06, 0.03], [0, 0, 0]); });
    for (const s of [-1, 1]) k.torus(0.17, 0.045, STEEL, { at: [1.98, 0.62, s * 0.7], rot: [0, Math.PI / 2, 0], sides: 5, seg: 12, mat: "metal" });
    k.sphere(0.15, CREAM, { at: [2.0, 0.62, -0.7], squash: [0.5, 1, 1], detail: 12, mat: "gloss" });
    k.sphere(0.13, INK, { at: [1.96, 0.62, 0.7], squash: [0.4, 1, 1], detail: 10 });
    k.tube([[2.0, 0.62, 0.7], [2.2, 0.6, 0.76], [2.24, 0.42, 0.72], [2.22, 0.3, 0.78]], 0.025, "#D8413A", { sides: 4, seg: 8 });
    k.sphere(0.15, CREAM, { at: [2.24, 0.2, 0.78], squash: [0.7, 1, 1], detail: 12, mat: "gloss" });
  });
  // old door: from some other car
  load("oldDoor", [-2.45, 1.35, -0.75], [-0.3, 0.1, 0.35], 0.66, [0, 1.4, 0], () => {
    sheet(k, bent, steps(DOOR[0], DOOR[1], 5), [0.7, 0.76, 0.82, 0.88, 0.94], MUSTARD, { lift: 0.03, mat: "clay" });
    sheet(k, bent, steps(DOOR[0], DOOR[1], 3), [0.7, 0.82, 0.94], RUST, { lift: -0.04, inside: true, mat: "clay" });
    sheet(k, cabin, steps(DOOR[0] + 0.02, DOOR[1] - 0.02, 4), [0.44, 0.56, 0.7, 0.85, 1], "#5B6472", { lift: 0.01 });
    frame(k, bent, MUSTARD, 0.045);
    stain(k, shell, 0.22, 0.86, 0.22, 0.07, RUST, 0.07); stain(k, shell, -0.3, 0.78, 0.14, 0.05, MUD, 0.07);
    block(k, 0.2, 0.05, 0.06, STEEL, { at: [-0.32, 0.74, 1.1], mat: "metal" });
  });
  // old bonnet
  load("oldBonnet", [-2.3, 2.3, -1.0], [0.2, 0.3, 1.9], 0.7, [1.04, 0.86, 0], () => {
    sheet(k, bent, steps(BONNET[0], BONNET[1], 4), both([0.2, 0.36, 0.48]), MAROON, { lift: 0.03, mat: "clay" });
    sheet(k, bent, steps(BONNET[0], BONNET[1], 3), both([0.24, 0.48]), RUST, { lift: -0.03, inside: true, mat: "clay" });
    stain(k, shell, 1.4, 0.2, 0.2, 0.16, RUST, 0.07); stain(k, shell, 1.56, -0.26, 0.12, 0.12, PRIMER, 0.07);
  });

  // new door: gull-wing, hinged at the roof
  k.node("door", [O[0] - 0.4 * Math.sin(A), O[1] + 1.36, O[2] + 0.4 * Math.cos(A)], () => onCar(k, () => {
    sheet(k, shell, steps(DOOR[0] - 0.01, DOOR[1] + 0.01, 5), [0.6, 0.7, 0.76, 0.82, 0.88, 0.945], PAINT, { lift: 0.015 });
    sheet(k, shell, steps(DOOR[0], DOOR[1], 3), [0.7, 0.82, 0.935], CREAM, { lift: -0.05, inside: true });
    sheet(k, cabin, steps(DOOR[0] - 0.01, DOOR[1] + 0.01, 4), [0.43, 0.56, 0.7, 0.85, 1], PAINT, { lift: 0.015 });
    sheet(k, cabin, steps(DOOR[0], DOOR[1], 3), [0.44, 0.7, 1], PAINT, { lift: -0.04, inside: true });
    sheet(k, cabin, steps(DOOR[0] + 0.12, DOOR[1] - 0.12, 2), [0.58, 0.76, 0.94], "#6F86C9", { lift: -0.065, inside: true });
    sheet(k, cabin, steps(DOOR[0] + 0.1, DOOR[1] - 0.1, 4), steps(0.56, 0.94, 4), GLASS, { lift: 0.035 });
    block(k, 0.22, 0.05, 0.05, CREAM, { at: [-0.3, 0.78, 1.06] });
  }), { occlude: false });

  // the good wheel
  const W = [O[0] + 1.28 * Math.cos(A) - 0.96 * Math.sin(A), FLOOR + WR, O[2] + 1.28 * Math.sin(A) + 0.96 * Math.cos(A)];
  k.node("wheel", W, () => k.group({ at: W, rot: [0, -A, 0] }, () => wheel(k)));

  // new bonnet with a scoop
  k.node("bonnet", [O[0] + 1.04 * Math.cos(A), O[1] + 0.86, O[2] + 1.04 * Math.sin(A)], () => onCar(k, () => {
    sheet(k, shell, steps(BONNET[0] - 0.03, BONNET[1] + 0.02, 5), both([0.12, 0.24, 0.36, 0.5]), PAINT, { lift: 0.016 });
    sheet(k, shell, steps(BONNET[0], BONNET[1], 2), both([0.24, 0.47]), INK, { lift: -0.04, inside: true });
    stripes(shell, BONNET[0] + 0.04, BONNET[1] + 0.02, 4, 0.042);
  }), { occlude: false });

  // engine
  const E = [O[0] + 1.36 * Math.cos(A), FLOOR + 0.3, O[2] + 1.36 * Math.sin(A)];
  k.node("engine", E, () => k.group({ at: E, rot: [0, -A, 0], scale: 0.86 }, () => {
    k.box(0.62, 0.34, 0.5, STEEL, { r: 0.07, mat: "gloss" });
    for (const s of [-1, 1]) { k.box(0.6, 0.2, 0.22, "#D8413A", { at: [0, 0.27, s * 0.18], rot: [s * 0.6, 0, 0], r: 0.06, mat: "gloss" }); for (let i = 0; i < 3; i++) k.tube([[-0.2 + i * 0.2, 0.26, s * 0.26], [-0.2 + i * 0.2, 0.22, s * 0.38], [-0.2 + i * 0.2, 0.06, s * 0.36]], 0.05, CREAM, { sides: 4, seg: 3 }); }
    k.cyl(0.19, 0.19, 0.1, YELLOW, { at: [0, 0.4, 0], sides: 12, r: 0.02, mat: "gloss" });
    for (const [y, z, r] of [[0.12, 0, 0.13], [0.3, 0.1, 0.08]]) k.lathe([[r, 0], [r, 0.08], [0, 0.09]], INK, { at: [0.3, y, z], rot: [0, 0, -Math.PI / 2], sides: 10 });
  }), { reach: 0.5 });

  // exhaust puffs
  const X = [O[0] - 2.2 * Math.cos(A) - 0.32 * Math.sin(A), FLOOR + 0.36, O[2] - 2.2 * Math.sin(A) + 0.32 * Math.cos(A)];
  k.node("puffs", X, () => { for (const [x, y, z, r] of [[-0.06, 0, 0, 0.1], [-0.22, 0.06, 0.04, 0.14], [-0.4, 0.14, 0, 0.17], [-0.34, 0.02, 0.12, 0.1]]) k.sphere(r, "#FFF9EE", { at: [X[0] + x, X[1] + y, X[2] + z], detail: 9 }); }, { occlude: false, reach: 0.2 });

  // pop-up lamps
  k.node("lights", [O[0] + 1.6 * Math.cos(A), O[1] + 0.7, O[2] + 1.6 * Math.sin(A)], () => onCar(k, () => {
    for (const s of [-1, 1]) k.group({ at: [1.66, 0.98, s * 0.76] }, () => {
      k.cyl(0.22, 0.2, 0.34, PAINT, { at: [-0.2, 0, 0], rot: [0, 0, -Math.PI / 2], sides: 14, r: 0.05, mat: "gloss" });
      k.torus(0.19, 0.045, STEEL, { at: [0.13, 0, 0], rot: [0, Math.PI / 2, 0], sides: 5, seg: 16, mat: "metal" });
      k.sphere(0.18, "#FFF3B8", { at: [0.12, 0, 0], squash: [0.45, 1, 1], detail: 10, mat: "glow" });
    });
  }), { occlude: false });

  mechanic(k, [0.0, FLOOR, -1.45]);
}

/** The frame that holds a door together: a tube round its edge. */
function frame(k, f, color, r) {
  const [x0, x1] = DOOR, up = [1, 0.8, 0.6, 0.46], pts = [...up.map((a) => cabin(x1 - 0.02, a)), ...steps(x1 - 0.1, x0 + 0.1, 3).map((x) => cabin(x, 0.45)), ...up.reverse().map((a) => cabin(x0 + 0.02, a)), ...[0.76, 0.85, 0.94].map((a) => f(x0, a)), ...steps(x0 + 0.3, x1 - 0.3, 2).map((x) => f(x, 0.94)), ...[0.94, 0.85, 0.76].map((a) => f(x1, a))];
  k.tube(pts, r, color, { closed: true, sides: 4, seg: 40 });
}

/** The backyard mechanic: quiff, teal dungarees, spanner up. */
function mechanic(k, at) {
  k.node("mechanic", at, () => k.group({ at, rot: [0, 0.32, 0] }, () => {
    for (const s of [-1, 1]) { k.box(0.36, 0.2, 0.5, "#7A4526", { at: [s * 0.24, 0, 0.06], r: 0.09 }); k.lathe([[0.19, 0], [0.21, 0.75]], TEAL, { at: [s * 0.23, 0.14, 0], sides: 9 }); }
    // shirt, bib and straps
    k.lathe([[0, 0.72], [0.42, 0.74], [0.5, 0.95], [0.48, 1.3], [0.4, 1.62], [0.2, 1.76], [0, 1.78]], CREAM, { sides: 16, scale: [1, 1, 0.82] });
    k.lathe([[0, 0.68], [0.44, 0.7], [0.53, 0.92], [0.52, 1.16], [0.46, 1.17]], TEAL, { sides: 16, scale: [1, 1, 0.84] });
    k.box(0.6, 0.46, 0.2, TEAL, { at: [0, 1.08, 0.29], rot: [-0.13, 0, 0], r: 0.08 });
    k.box(0.3, 0.18, 0.08, TEAL_DK, { at: [0, 1.2, 0.385], rot: [-0.13, 0, 0], r: 0.03 });
    for (const s of [-1, 1]) { k.tube([[s * 0.24, 1.46, 0.35], [s * 0.27, 1.66, 0.25], [s * 0.26, 1.72, 0.02], [s * 0.2, 1.5, -0.36]], 0.055, TEAL, { sides: 4, seg: 7 }); k.sphere(0.055, YELLOW, { at: [s * 0.24, 1.46, 0.39], detail: 7 }); }
    // one hand on the hip, the other holds the spanner up
    k.tube([[0.36, 1.56, 0], [0.62, 1.4, 0], [0.78, 1.12, 0.02]], 0.14, CREAM, { sides: 7, seg: 4 }); k.tube([[0.78, 1.14, 0.02], [0.68, 0.98, 0.1], [0.5, 0.94, 0.16]], 0.1, SKIN, { sides: 6, seg: 4 }); k.sphere(0.14, SKIN, { at: [0.5, 0.94, 0.18], detail: 9 });
    k.tube([[-0.36, 1.56, 0], [-0.62, 1.5, 0.06], [-0.84, 1.6, 0.12]], 0.14, CREAM, { sides: 7, seg: 4 }); k.tube([[-0.82, 1.58, 0.12], [-0.95, 1.78, 0.16], [-0.96, 2.0, 0.18]], 0.1, SKIN, { sides: 6, seg: 4 }); k.sphere(0.16, SKIN, { at: [-0.96, 2.05, 0.18], detail: 9 });
    k.group({ at: [-0.96, 2.08, 0.18], rot: [0, 0, 0.2] }, () => {
      k.box(0.15, 1.05, 0.09, STEEL, { at: [0, -0.35, 0], r: 0.035, mat: "gloss" });
      k.torus(0.17, 0.075, STEEL, { at: [0, 0.84, 0], arc: 4.5, rot: [0, 0, 2.45], sides: 6, seg: 13, mat: "gloss" });
    });
    // head
    k.cyl(0.16, 0.18, 0.2, SKIN, { at: [0, 1.7, 0], sides: 10 });
    k.group({ at: [0, 2.28, 0.02] }, () => {
      k.sphere(0.52, SKIN, { squash: [1, 0.95, 0.92], detail: 17 });
      for (const s of [-1, 1]) {
        k.sphere(0.13, SKIN, { at: [s * 0.5, -0.04, 0], squash: [0.6, 1, 0.8], detail: 8 });
        k.sphere(0.13, "#FFFFFF", { at: [s * 0.19, 0.03, 0.41], squash: [0.9, 1.15, 0.5], detail: 10, mat: "gloss" });
        k.sphere(0.075, INK, { at: [s * 0.18, 0.02, 0.462], squash: [0.9, 1.1, 0.45], detail: 8, mat: "gloss" });
        k.sphere(0.12, HAIR, { at: [s * 0.21, 0.215, 0.445], squash: [1, 0.36, 0.4], rot: [0, 0, -s * 0.2], detail: 8 });
        k.sphere(0.09, "#F0876B", { at: [s * 0.33, -0.14, 0.355], squash: [1, 0.65, 0.3], detail: 7 });
      }
      k.sphere(0.085, "#CF8557", { at: [0, -0.07, 0.49], detail: 9 });
      k.torus(0.13, 0.03, "#6B2F20", { at: [0, -0.18, 0.435], arc: Math.PI, rot: [0.25, 0, Math.PI], sides: 5, seg: 9 });
      // hair: a cap and one proud swept quiff
      k.sphere(0.55, HAIR, { at: [0, 0.08, -0.08], squash: [1.0, 0.95, 0.92], detail: 10, rot: [-0.35, 0, 0] });
      for (const [x, y, z, r, a] of [[-0.24, 0.42, 0.2, 0.24, 0.5], [0.02, 0.5, 0.18, 0.3, 0.25], [0.27, 0.56, 0.12, 0.25, 0.15]]) k.sphere(r, HAIR, { at: [x, y, z], squash: [1.35, 0.8, 1.05], rot: [0, 0, a], detail: 9 });
    });
  }), { reach: 0.35 });
}
