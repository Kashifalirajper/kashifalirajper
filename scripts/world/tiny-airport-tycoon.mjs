// Tiny Airport Tycoon: the Pelican Hopper on Suncoast's too short runway, with the tower, the luggage tractor and the only employee.
import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { C } from "./kit.mjs";

const CREAM = "#FFF6E4", ORANGE = "#F5871F", GOLD = "#FFB62E", TEAL = "#0D8380", NAVY = "#1D3350", GRASS = "#86CC52", GRASS_DEEP = "#4E9E3A", SAND = "#F6DCA4", ASPHALT = "#77717D", WOOD = "#A5683A", SKIN = "#E9A273", HAIR = "#5A3324", CORAL = "#F0563F", LAMP = "#FFE9A8";
const RX = 2.8, RZ = 2.2, TOP = 0.48, HEAD = 0.73; // the runway is turned HEAD towards the visitor
const RUNWAY = { at: [-0.58, TOP + 0.05, 0.5], rot: [0, -HEAD, 0] };
/** Distance to the shore at angle a. */
const shore = (a) => (Math.abs(Math.cos(a) / RX) ** 2.7 + Math.abs(Math.sin(a) / RZ) ** 2.7) ** (-1 / 2.7) * (1 + 0.022 * Math.sin(a * 5 + 1) + 0.014 * Math.sin(a * 9));

export default function tinyAirport(k) {
  const curves = (rings) => { const a = new THREE.CatmullRomCurve3(rings.map(([x, y, u]) => new THREE.Vector3(x, y, u))), b = new THREE.CatmullRomCurve3(rings.map(([, , , d, w]) => new THREE.Vector3(d, w, 0))); a.curveType = b.curveType = "catmullrom"; return [a, b]; };
  /** A smooth skin along x. Rings are [x, middle height, up, down, half width]; `from` and `to` pick a slice of the way round, where 0 is +z and a quarter turn is the top. */
  const loft = (rings, color, { n = 14, sides = 14, from = () => 0, to = () => Math.PI * 2, grow = 0, x0 = 0, x1 = 1, ...o } = {}) => {
    const [A, B] = curves(rings), pos = [], idx = [], p = new THREE.Vector3(), q = new THREE.Vector3(), L = sides + 1;
    for (let i = 0; i <= n; i++) {
      const t = x0 + ((x1 - x0) * i) / n; A.getPoint(t, p); B.getPoint(t, q); const f = from(p.x), g = to(p.x);
      for (let j = 0; j <= sides; j++) { const a = f + ((g - f) * j) / sides, s = Math.sin(a); pos.push(p.x, p.y + Math.max(0.004, (s > 0 ? p.z : q.x) + grow) * s, Math.max(0.004, q.y + grow) * Math.cos(a)); }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < sides; j++) { const a = i * L + j; idx.push(a, a + L, a + 1, a + 1, a + L, a + L + 1); }
    let g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    g = mergeVertices(g, 1e-5); g.computeVertexNormals(); k.add(g, color, o);
  };
  /** The point on such a skin at x and angle a. */
  const onSkin = (rings, x, a, grow = 0) => { const [A, B] = curves(rings); let lo = 0, hi = 1; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (A.getPoint(m).x < x) lo = m; else hi = m; } const p = A.getPoint(lo), q = B.getPoint(lo), s = Math.sin(a); return [x, p.y + ((s > 0 ? p.z : q.x) + grow) * s, (q.y + grow) * Math.cos(a)]; };
  /** A slab with the island's outline: [share of the way to the shore, height] from bottom to top. */
  const slab = (profile, color) => {
    let g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 44); const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), a = Math.atan2(z, x), s = Math.hypot(x, z) * shore(a); P.setXYZ(i, Math.cos(a) * s, P.getY(i), Math.sin(a) * s); }
    g.deleteAttribute("uv"); g.deleteAttribute("normal"); g = mergeVertices(g, 1e-4); g.computeVertexNormals(); k.add(g, color);
  };
  const paintOn = (w, d, color, at) => k.add(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), color, { at });
  const wheel = (x, y, z, r, w) => k.group({ at: [x, y, z - w / 2], rot: [Math.PI / 2, 0, 0] }, () => { k.lathe([[r * 0.45, -w], [r * 0.86, -w], [r, -w * 0.7], [r, -w * 0.3], [r * 0.86, 0], [r * 0.45, 0]], "#2B2833", { sides: 12 }); k.lathe([[0, -w - 0.02], [r * 0.52, -w - 0.01], [r * 0.52, 0.01], [0, 0.02]], C.white, { sides: 8 }); });

  // island: surf, beach, grass. Short reach, so the plane leaves no stain on the runway when it flies away
  k.nodes.get("static").reach = 0.5;
  k.tube(Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * Math.PI * 2, r = shore(a); return [Math.cos(a) * r, 0.05, Math.sin(a) * r]; }), 0.085, C.white, { closed: true, sides: 4, seg: 44 });
  slab([[0, 0], [1, 0.02], [0.99, 0.2], [0.95, 0.3], [0.88, 0.35]], SAND);
  slab([[0.89, 0.3], [0.9, 0.4], [0.86, 0.46], [0.78, TOP], [0.4, TOP], [0, TOP]], GRASS);
  // runway: longer than the island, so both ends stand on stilts
  k.group(RUNWAY, () => {
    k.box(5.2, 0.24, 1.36, ASPHALT, { at: [0.25, -0.24, 0], r: 0.07, edge: 1.3 });
    for (let i = 0; i < 6; i++) paintOn(0.38, 0.09, GOLD, [-1.45 + i * 0.68, 0.02, 0]);
    for (const s of [-1, 1]) {
      for (const z of [-0.45, -0.15, 0.15, 0.45]) paintOn(0.5, 0.16, C.white, [0.25 + s * 2.2, 0.02, z]);
      for (const z of [-0.45, 0.45]) k.lathe([[0.1, 0], [0.085, 0.36]], WOOD, { at: [0.25 + s * 2.35, -0.53, z], sides: 7 });
      for (let i = 0; i < 4; i++) k.lathe([[0.08, 0], [0.06, 0.05], [0, 0.075]], LAMP, { at: [-1.4 + i * 1.1, 0, s * 0.59], sides: 6 });
    }
  });
  // palm: fat trunk, fat leaves
  k.group({ at: [1.92, TOP - 0.04, -1.1] }, () => {
    k.tube([[0, 0, 0], [0.05, 0.6, 0], [0.16, 1.15, 0], [0.32, 1.62, 0]], 0.14, "#C98F56", { sides: 8, seg: 10 });
    for (let i = 0; i < 3; i++) k.torus(0.145, 0.035, WOOD, { at: [[0.03, 0.09, 0.2][i], 0.38 + i * 0.42, 0], rot: [Math.PI / 2, 0.12 * i, 0], sides: 4, seg: 10 });
    k.group({ at: [0.34, 1.66, 0] }, () => {
      for (let i = 0; i < 7; i++) k.group({ rot: [0, i * 0.8976 + 0.2, 0] }, () => loft([[0, 0, 0.02, 0.05, 0.05], [0.18, 0.12, 0.04, 0.05, 0.15], [0.45, 0.14, 0.05, 0.05, 0.2], [0.72, -0.02, 0.045, 0.05, 0.17], [0.88, -0.24, 0.03, 0.04, 0.09], [0.93, -0.38, 0.01, 0.01, 0.01]], i % 2 ? "#4CC765" : "#2FA552", { n: 6, sides: 6 }));
      for (const a of [0.6, 2.6]) k.sphere(0.1, HAIR, { at: [Math.cos(a) * 0.13, -0.08, Math.sin(a) * 0.13], detail: 7 });
    });
  });
  // bushes, stones, flowers
  for (const [x, z, r] of [[-1.35, -1.5, 0.3], [-0.92, -1.68, 0.22], [2.45, -0.3, 0.22]]) k.sphere(r, GRASS_DEEP, { at: [x, TOP + r * 0.4, z], squash: [1.1, 0.85, 1], detail: 9 });
  for (const [x, z, r] of [[-2.5, 0.75, 0.13], [2.62, 0.35, 0.13], [-0.4, 2.02, 0.12]]) k.sphere(r, "#EFE9DF", { at: [x, 0.32 + r * 0.4, z], squash: [1.2, 0.8, 1], detail: 6 });
  for (const [x, z] of [[-0.35, 1.66], [1.5, 0.75]]) k.sphere(0.08, C.white, { at: [x, TOP + 0.05, z], squash: [1, 0.6, 1], detail: 6 });

  // control tower: trunk, glass cab, and the airport's name for a hat band
  k.group({ at: [0.6, TOP - 0.03, -1.5] }, () => {
    k.node("tower", [0, 0, 0], () => {
      k.cyl(0.42, 0.6, 2.08, CREAM, { sides: 15, edge: 0.53 });
      k.cyl(0.515, 0.545, 0.32, ORANGE, { at: [0, 1.0, 0], sides: 18, r: 0.04 });
      k.box(0.4, 0.62, 0.14, TEAL, { at: [0, 0, 0.55], r: 0.06 }); k.sphere(0.035, GOLD, { at: [0.12, 0.32, 0.63], detail: 5 });
      k.cyl(1.02, 0.76, 0.22, ORANGE, { at: [0, 1.98, 0], sides: 24, r: 0.07 });
      k.cyl(0.94, 0.8, 0.62, NAVY, { at: [0, 2.16, 0], sides: 8, mat: "gloss", r: 0.02 });
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; k.tube([[Math.sin(a) * 0.8, 2.16, Math.cos(a) * 0.8], [Math.sin(a) * 0.95, 2.78, Math.cos(a) * 0.95]], 0.05, CREAM, { sides: 5, seg: 1 }); }
      k.cyl(1.06, 1.06, 0.48, CREAM, { at: [0, 2.72, 0], sides: 28, r: 0.09 });
      [..."SUNCOAST"].forEach((ch, i) => { const a = (i - 3.5) * 0.21; k.text(ch, 0.325, 0.07, TEAL, { at: [Math.sin(a) * 1.03, 2.84, Math.cos(a) * 1.03], rot: [0, a, 0], bevel: 0, curve: 1 }); });
      k.lathe([[0.94, 0], [0.9, 0.12], [0.6, 0.25], [0.25, 0.31], [0, 0.32]], ORANGE, { at: [0, 3.17, 0], sides: 26 });
      k.cyl(0.035, 0.05, 0.66, C.white, { at: [0, 3.46, 0], sides: 7, r: 0.01 }); k.sphere(0.09, CORAL, { at: [0, 4.15, 0], detail: 9, mat: "glow" });
    }, { reach: 0.8 });
    // windsock on the tower's mast
    k.node("sock", [0, 3.86, 0], () => {
      k.torus(0.23, 0.035, NAVY, { at: [0.12, 3.86, 0], rot: [0, Math.PI / 2, 0], sides: 5, seg: 14 });
      k.lathe([[0.21, 0], [0, 0.12]], "#B4560F", { at: [0.13, 3.86, 0], rot: [0, 0, -Math.PI / 2], scale: [1, 1, -1], sides: 11 });
      for (let i = 0; i < 5; i++) { const r = 0.23 - i * 0.022; k.group({ at: [0.12 + i * 0.21, 3.86, 0], rot: [0, 0, -Math.PI / 2] }, () => k.lathe([[r - 0.03, 0], [r, 0], [r - 0.024, 0.22], ...(i > 3 ? [[0, 0.2]] : [])], i % 2 ? CREAM : ORANGE, { sides: 11 })); }
    });
  });

  // luggage tractor and its cart, parked by the tail
  k.group({ at: RUNWAY.at, rot: RUNWAY.rot }, () => k.group({ at: [0.3, -0.05, 1.17], scale: 1.04 }, () => {
    k.node("tractor", [-0.6, 0, 0], () => {
      k.box(0.96, 0.16, 0.44, C.white, { at: [0, 0.16, 0], r: 0.06 });
      loft([[-0.02, 0.4, 0.16, 0.14, 0.2], [0.1, 0.4, 0.17, 0.14, 0.21], [0.35, 0.38, 0.15, 0.14, 0.2], [0.47, 0.36, 0.1, 0.1, 0.15], [0.5, 0.35, 0.01, 0.01, 0.01]], ORANGE, { n: 9, sides: 12 });
      k.box(0.1, 0.1, 0.5, NAVY, { at: [0.51, 0.13, 0], r: 0.03 });
      for (const s of [-1, 1]) {
        k.sphere(0.065, LAMP, { at: [0.45, 0.45, s * 0.14], detail: 7 });
        for (const [x, y, R] of [[-0.3, 0.2, 0.25], [0.3, 0.15, 0.2]]) k.torus(R, 0.055, C.white, { at: [x, y, s * 0.27], rot: [0, 0, 0.2], scale: [1, 1, 1.7], arc: 2.75, sides: 5, seg: 8 });
        wheel(-0.3, 0.2, s * 0.29, 0.2, 0.15); wheel(0.3, 0.15, s * 0.28, 0.15, 0.13);
      }
      k.add(new THREE.BoxGeometry(0.34, 0.14, 0.34), "#C4551B", { at: [-0.26, 0.37, 0] }); k.box(0.12, 0.36, 0.34, "#C4551B", { at: [-0.4, 0.34, 0], rot: [0, 0, 0.12], r: 0.05 });
      k.torus(0.09, 0.022, NAVY, { at: [-0.06, 0.6, 0], rot: [0, 1.1, 0], sides: 4, seg: 10 });
      k.tube([[-0.47, 0.3, -0.18], [-0.48, 0.9, -0.17], [-0.48, 0.96, 0], [-0.48, 0.9, 0.17], [-0.47, 0.3, 0.18]], 0.032, NAVY, { sides: 5, seg: 10, tension: 0.3 }); k.sphere(0.075, ORANGE, { at: [-0.48, 1.0, 0], detail: 7 });
      // cart
      k.add(new THREE.BoxGeometry(0.3, 0.05, 0.07), NAVY, { at: [-0.6, 0.2, 0] });
      k.box(1.1, 0.13, 0.62, C.white, { at: [-1.24, 0.24, 0], r: 0.05 }); k.add(new THREE.BoxGeometry(1.14, 0.07, 0.66), ORANGE, { at: [-1.24, 0.25, 0] });
      for (const x of [-1.74, -0.74]) k.tube([[x, 0.3, -0.27], [x, 0.7, -0.27], [x, 0.7, 0.27], [x, 0.3, 0.27]], 0.035, NAVY, { sides: 5, seg: 10, tension: 0.05 });
      for (const x of [-1.6, -0.88]) for (const s of [-1, 1]) wheel(x, 0.15, s * 0.3, 0.15, 0.11);
    });
    // three suitcases
    [[-1.48, 0.36, 0.42, 0.44, 0.3, "#3F6BE8", "#2445AE", 0.12], [-1.0, 0.36, 0.42, 0.54, 0.32, "#F2547D", "#A82B52", -0.1], [-1.28, 0.78, 0.52, 0.34, 0.34, "#8A5CF0", "#5B34B8", 0.3]].forEach(([x, y, w, h, d, c, strap, r], i) =>
      k.node(`bag${i + 1}`, [x, y + h / 2, 0], () => k.group({ at: [x, y, 0], rot: [0, r, 0] }, () => {
        k.box(w, h, d, c, { r: 0.08 }); k.add(new THREE.BoxGeometry(w * 0.3, h + 0.03, d + 0.03), strap, { at: [0, h / 2, 0] });
        k.tube([[-0.1, h - 0.01, 0], [-0.08, h + 0.09, 0], [0.08, h + 0.09, 0], [0.1, h - 0.01, 0]], 0.028, NAVY, { sides: 5, seg: 7, tension: 0.3 });
      }), { reach: 0.12 }));
  }));

  // the only employee, two wands in the air
  k.group({ at: [2.2, TOP, 0.55], rot: [0, -0.2, 0] }, () => {
    k.node("kid", [0, 0, 0], () => {
      for (const s of [-1, 1]) { k.lathe([[0.1, 0], [0.105, 0.36]], NAVY, { at: [s * 0.115, 0.06, 0], sides: 9 }); k.sphere(0.11, C.white, { at: [s * 0.12, 0.07, 0.045], squash: [0.95, 0.7, 1.35], detail: 8 }); }
      k.lathe([[0, 0], [0.24, 0], [0.265, 0.05], [0.24, 0.25], [0.17, 0.42], [0.1, 0.47]], TEAL, { at: [0, 0.36, 0], sides: 16, scale: [1, 1, 0.85] });
      k.torus(0.135, 0.05, "#0A6C6B", { at: [0, 0.8, 0], rot: [Math.PI / 2, 0, 0], sides: 5, seg: 12 }); k.add(new THREE.BoxGeometry(0.03, 0.36, 0.03), GOLD, { at: [0, 0.6, 0.19], rot: [-0.24, 0, 0] });
      // head
      k.sphere(0.37, SKIN, { at: [0, 1.14, 0.02], squash: [1.06, 0.98, 0.96], detail: 18 });
      for (const s of [-1, 1]) { k.sphere(0.085, SKIN, { at: [s * 0.39, 1.1, 0], squash: [0.6, 1, 0.9], detail: 7 }); k.sphere(0.055, C.ink, { at: [s * 0.135, 1.12, 0.357], squash: [0.85, 1.25, 0.5], detail: 8 }); k.sphere(0.06, "#F08A6B", { at: [s * 0.23, 1.01, 0.305], squash: [1, 0.7, 0.4], rot: [0, s * 0.6, 0], detail: 6 }); }
      k.tube([[-0.07, 0.985, 0.36], [0, 0.95, 0.365], [0.07, 0.985, 0.36]], 0.018, "#8C3B2A", { sides: 4, seg: 6 });
      // hair: a cap pushed back, with a quiff
      k.sphere(0.4, HAIR, { at: [0, 1.22, -0.05], squash: [1.06, 0.94, 0.98], detail: 16 });
      for (const [x, z, r] of [[-0.2, 0.2, 0.13], [0.02, 0.25, 0.15], [0.22, 0.18, 0.12]]) k.sphere(r, HAIR, { at: [x, 1.45, z], squash: [1.25, 0.8, 1], rot: [0.4, 0, -x], detail: 8 });
    });
    k.node("arms", [0, 0.72, 0], () => {
      for (const s of [-1, 1]) {
        k.tube([[s * 0.15, 0.7, 0], [s * 0.36, 0.68, 0.03], [s * 0.54, 0.84, 0.05]], 0.085, TEAL, { sides: 7, seg: 6 }); k.sphere(0.1, SKIN, { at: [s * 0.57, 0.9, 0.055], detail: 7 });
        k.lathe([[0.045, 0], [0.06, 0.48], [0.045, 0.53], [0, 0.55]], "#FF5A1F", { at: [s * 0.56, 0.9, 0.06], rot: [0, 0, -s * 0.35], sides: 7, mat: "glow" });
      }
    }, { occlude: false });
  });

  // the Pelican Hopper, nose along +x
  const BODY = [[-1.82, 1.4, 0.01, 0.01, 0.01], [-1.74, 1.39, 0.12, 0.12, 0.1], [-1.35, 1.27, 0.23, 0.25, 0.21], [-0.85, 1.1, 0.4, 0.44, 0.41], [-0.3, 0.98, 0.55, 0.56, 0.57], [0.25, 0.95, 0.61, 0.59, 0.63], [0.68, 0.95, 0.56, 0.54, 0.59], [0.95, 0.94, 0.42, 0.4, 0.45], [1.1, 0.93, 0.22, 0.2, 0.24], [1.14, 0.93, 0.01, 0.01, 0.01]];
  const paint = (x) => { const t = Math.min(1, Math.max(0, (0.25 - x) / 1.5)); return -0.38 + (Math.PI / 2 + 0.38) * t * t * (3 - 2 * t); }; // how far up the orange comes
  k.group({ ...RUNWAY, scale: 1.12 }, () => {
    k.node("plane", [0, 0.95, 0], () => {
      loft(BODY, CREAM, { from: paint, to: (x) => Math.PI - paint(x), n: 18 });
      loft(BODY, ORANGE, { from: (x) => Math.PI - paint(x), to: (x) => Math.PI * 2 + paint(x), n: 18, sides: 16 });
      const xs = Array.from({ length: 19 }, (_, i) => 1.06 - i * 0.1267);
      k.tube([...xs.map((x) => onSkin(BODY, x, paint(x), 0.005)), ...xs.slice(0, -1).reverse().map((x) => onSkin(BODY, x, Math.PI - paint(x), 0.005))], 0.045, TEAL, { sides: 5, seg: 38, mat: "gloss" });
      // cockpit glass and cabin windows
      loft(BODY, NAVY, { grow: 0.025, x0: 0.665, x1: 0.84, from: () => 0.42, to: () => Math.PI - 0.42, n: 6, sides: 14, mat: "gloss" });
      for (const s of [-1, 1]) for (const x of [-0.42, -0.08, 0.26]) { const [, y, z] = onSkin(BODY, x, 0.2); k.lathe([[0.125, -0.02], [0.11, 0.025], [0, 0.04]], NAVY, { at: [x, y, s * z], rot: [s * (Math.PI / 2 - 0.2), 0, 0], scale: [0.9, 1, 1.15], sides: 12, mat: "gloss" }); }
      // wing: cream, teal band, orange tips
      k.group({ at: [0, 1.6, 0], rot: [0, Math.PI / 2, 0] }, () => {
        const wing = [[-1.5, 0, 0.01, 0.01, 0.02], [-1.45, 0, 0.07, 0.06, 0.21], [-1.26, 0, 0.09, 0.07, 0.33], [-0.6, 0, 0.12, 0.08, 0.4], [0.6, 0, 0.12, 0.08, 0.4], [1.26, 0, 0.09, 0.07, 0.33], [1.45, 0, 0.07, 0.06, 0.21], [1.5, 0, 0.01, 0.01, 0.02]];
        loft(wing, CREAM, { n: 9, sides: 10, x0: 0.24, x1: 0.76 }); for (const x of [0, 0.735]) loft(wing, ORANGE, { n: 5, sides: 10, x0: x, x1: x + 0.265, grow: 0.012 }); for (const x of [0.255, 0.725]) loft(wing, TEAL, { n: 1, sides: 10, x0: x, x1: x + 0.02, grow: 0.022 });
      });
      // engines, legs, wheels
      for (const s of [-1, 1]) {
        loft([[-0.6, 1.58, 0.01, 0.01, 0.01], [-0.52, 1.58, 0.09, 0.09, 0.09], [-0.1, 1.57, 0.2, 0.19, 0.2], [0.35, 1.56, 0.23, 0.23, 0.23], [0.6, 1.56, 0.21, 0.21, 0.21], [0.63, 1.56, 0.01, 0.01, 0.01]], ORANGE, { at: [-0.1, 0, s * 0.96], n: 8, sides: 11 }); k.torus(0.215, 0.035, TEAL, { at: [0.4, 1.56, s * 0.96], rot: [0, Math.PI / 2, 0], sides: 4, seg: 14 });
        k.tube([[-0.05, 0.75, s * 0.4], [-0.05, 0.45, s * 0.52], [-0.05, 0.24, s * 0.55]], 0.085, ORANGE, { sides: 7, seg: 5 }); wheel(-0.05, 0.22, s * 0.58, 0.22, 0.17);
      }
      k.cyl(0.07, 0.07, 0.3, ORANGE, { at: [0.72, 0.2, 0], sides: 7 }); wheel(0.72, 0.17, 0, 0.17, 0.17);
      // tail: fin with the pelican badge, two little wings
      const fin = new THREE.Shape(); fin.moveTo(-0.95, 1.3); fin.lineTo(-1.74, 1.3); fin.quadraticCurveTo(-1.95, 2.0, -1.98, 2.3); fin.quadraticCurveTo(-1.98, 2.48, -1.8, 2.48); fin.lineTo(-1.62, 2.48); fin.quadraticCurveTo(-1.45, 2.48, -1.38, 2.3); fin.quadraticCurveTo(-1.25, 1.7, -0.7, 1.45); fin.closePath();
      k.extrude(fin, 0.18, ORANGE, { at: [0, 0, -0.09], bevel: 0.05, curve: 5 });
      for (const s of [-1, 1]) k.group({ at: [-1.6, 2.02, s * 0.09], rot: [0, s > 0 ? 0 : Math.PI, 0], scale: [s, 1, 1] }, () => {
        k.lathe([[0.25, -0.02], [0.25, 0.02], [0, 0.03]], C.white, { rot: [Math.PI / 2, 0, 0], sides: 20 });
        k.tube([[0.03, 0.1, 0.02], [-0.06, 0.06, 0.02], [-0.03, -0.05, 0.02], [-0.06, -0.14, 0.02]], 0.055, TEAL, { sides: 4, seg: 6, scale: [1, 1, 0.6] }); k.sphere(0.075, TEAL, { at: [0.0, 0.1, 0.02], squash: [1, 1, 0.4], detail: 7 }); k.sphere(0.075, ORANGE, { at: [0.095, 0.0, 0.03], squash: [1.7, 0.55, 0.35], rot: [0, 0, -0.95], detail: 7 });
      });
      k.group({ at: [-1.52, 1.42, 0], rot: [0, Math.PI / 2, 0] }, () => loft([[-0.82, 0, 0.01, 0.01, 0.01], [-0.76, 0, 0.05, 0.05, 0.14], [-0.3, 0, 0.07, 0.06, 0.23], [0.3, 0, 0.07, 0.06, 0.23], [0.76, 0, 0.05, 0.05, 0.14], [0.82, 0, 0.01, 0.01, 0.01]], CREAM, { n: 10, sides: 9 }));
      // upper bill, with a red mouth under it
      const bill = [[0.72, 0.9, 0.24, 0.05, 0.42], [0.95, 0.9, 0.27, 0.05, 0.47], [1.25, 0.87, 0.24, 0.05, 0.44], [1.52, 0.82, 0.18, 0.05, 0.34], [1.7, 0.76, 0.1, 0.06, 0.2], [1.78, 0.71, 0.01, 0.02, 0.01]];
      loft(bill, GOLD, { n: 11, sides: 16 }); loft(bill.map(([x, y, , , w]) => [x - 0.03, y, 0.01, 0.075, Math.max(0.01, w - 0.07)]), CORAL, { n: 9, sides: 10 });
      k.sphere(0.1, ORANGE, { at: [1.72, 0.74, 0], squash: [0.9, 1, 1.1], detail: 9 }); for (const s of [-1, 1]) k.sphere(0.035, "#C96A10", { at: [1.42, 1.02, s * 0.11], squash: [1.6, 0.6, 0.8], detail: 6 });
      k.sphere(0.3, "#8E2A2A", { at: [0.92, 0.72, 0], squash: [0.9, 0.7, 1.25], detail: 10 });
    });
    // propellers
    [-1, 1].forEach((s, i) => k.node(i ? "propR" : "propL", [0.58, 1.56, s * 0.96], () => k.group({ at: [0.58, 1.56, s * 0.96] }, () => {
      k.lathe([[0.13, -0.08], [0.14, 0], [0.12, 0.1], [0.06, 0.21], [0, 0.24]], TEAL, { rot: [0, 0, -Math.PI / 2], sides: 12, mat: "gloss" });
      for (let b = 0; b < 3; b++) k.group({ rot: [(b / 3) * Math.PI * 2 + 0.35 * s, 0, 0] }, () => { for (const [pts, c] of [[[[0.06, 0.05], [0.09, 0.25], [0.1, 0.47]], NAVY], [[[0.1, 0.47], [0.095, 0.58], [0.05, 0.65], [0, 0.66]], GOLD]]) k.lathe(pts, c, { rot: [0, 0.35, 0], scale: [0.34, 1, 1], sides: 8 }); });
    }), { occlude: false }));
    // lower bill: the pouch the bags go into, modelled a little open
    k.node("bill", [0.8, 0.86, 0], () => k.group({ at: [0.8, 0.86, 0], rot: [0, 0, -0.4] }, () => {
      loft([[-0.08, -0.02, 0.03, 0.3, 0.38], [0.15, -0.02, 0.03, 0.42, 0.44], [0.45, -0.04, 0.03, 0.37, 0.41], [0.72, -0.09, 0.03, 0.2, 0.31], [0.87, -0.14, 0.03, 0.07, 0.18], [0.94, -0.17, 0.01, 0.01, 0.01]], GOLD, { n: 11, sides: 16 });
      loft([[0, 0.02, 0.04, 0.02, 0.3], [0.15, 0.02, 0.04, 0.02, 0.37], [0.45, 0, 0.04, 0.02, 0.34], [0.7, -0.05, 0.03, 0.02, 0.23], [0.82, -0.09, 0.01, 0.02, 0.05]], CORAL, { n: 8, sides: 10 });
      k.sphere(0.2, "#FF8E86", { at: [0.3, 0.05, 0], squash: [1.4, 0.3, 0.9], detail: 8 });
    }), { reach: 0.35, occlude: false });
    // eyes on a roller: open ones outside, happy shut ones waiting inside the head
    k.node("eyes", [0.52, 1.12, 0], () => k.group({ at: [0.52, 1.12, 0] }, () => {
      for (const s of [-1, 1]) for (const shut of [false, true]) k.group({ rot: [0, 0, shut ? Math.PI : 0] }, () => k.group({ rot: [0, -s * 0.35, 0.5] }, () => {
        k.sphere(0.23, shut ? GOLD : C.white, { at: [0.4, 0.1, s * 0.13], squash: [0.6, 1.1, 0.95], detail: shut ? 9 : 12, mat: "gloss" });
        if (shut) return k.tube([[0.5, -0.03, -0.14], [0.54, 0.07, -0.08], [0.54, 0.07, 0.08], [0.5, -0.03, 0.14]].map(([x, y, z]) => [x, y, z + s * 0.13]), 0.03, C.ink, { sides: 5, seg: 8 });
        k.sphere(0.115, C.ink, { at: [0.505, 0.09, s * 0.12], squash: [0.45, 1.15, 0.95], detail: 9, mat: "gloss" }); k.sphere(0.038, C.white, { at: [0.555, 0.14, s * 0.12 - 0.035], detail: 6 });
      }));
    }), { occlude: false });
  });
}
