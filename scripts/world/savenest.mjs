// SaveNest: four broad ribbons woven into a nest, with cupped tips, savings and the green egg-coin inside.
import * as THREE from "three";
import { C } from "./kit.mjs";

const O = new THREE.Vector3(0, 2.62, 0), R = new THREE.Vector3(2.5, 2.15, 2.0); // the bowl is the lower part of this egg shape
const TILT = 0.5, STEP = 0.37, BARK = "#B4703F", LEAF = "#19B97A";
const blue = new THREE.Color("#3358FF"), violet = new THREE.Color("#6A45F8"), purple = new THREE.Color("#A344FF");

export default function savenest(k) {
  /** A ribbon with soft edges. `at(u, s)` is the point on the unit sphere `u` along and `s` across it; it is coloured blue to purple from left to right. */
  const ribbon = (at, { rows, width, lift = () => 0, closed = false, end = () => 1, dark = 0, flip = false }) => {
    const M = 12, pos = [], idx = [], xs = [], p = new THREE.Vector3(), nn = new THREE.Vector3(), soft = (v) => Math.sign(v) * Math.abs(v) ** 0.6;
    for (let i = 0; i <= rows; i++) for (let j = 0; j < M; j++) {
      const u = i / rows, a = (j / M) * Math.PI * 2, e = end(u);
      at(p, u, soft(Math.cos(a)) * (width / 2) * e); nn.copy(p).divide(R).normalize();
      p.multiply(R).add(O).addScaledVector(nn, lift(p.x - O.x) + soft(Math.sin(a)) * 0.115 * Math.min(1, e * 1.3));
      pos.push(p.x, p.y, p.z); if (j === 0) { at(p, u, 0); xs.push(p.x); }
    }
    for (let i = 0; i < rows; i++) for (let j = 0; j < M; j++) { const a = (closed && i === rows ? 0 : i) * M + j, b = i * M + ((j + 1) % M); if (flip) idx.push(a, b, a + M, b, b + M, a + M); else idx.push(a, a + M, b, b, a + M, b + M); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const N = g.attributes.normal;
    if (closed) for (let j = 0; j < M; j++) { nn.fromBufferAttribute(N, j).add(p.fromBufferAttribute(N, rows * M + j)).normalize(); N.setXYZ(j, nn.x, nn.y, nn.z); N.setXYZ(rows * M + j, nn.x, nn.y, nn.z); }
    // cut into short lengths, one colour each
    const shade = (i) => Math.round(((xs[i] + xs[i + 1]) / 4 + 0.5) * 17);
    for (let i = 0, from = 0; i < rows; i++) if (i === rows - 1 || shade(i + 1) !== shade(from)) {
      const s = new THREE.BufferGeometry(), t = shade(from) / 17, c = t < 0.5 ? blue.clone().lerp(violet, t * 2) : violet.clone().lerp(purple, t * 2 - 1);
      s.setAttribute("position", new THREE.Float32BufferAttribute(pos.slice(from * M * 3, (i + 2) * M * 3), 3)); s.setAttribute("normal", new THREE.Float32BufferAttribute([...N.array].slice(from * M * 3, (i + 2) * M * 3), 3));
      s.setIndex(idx.slice(from * M * 6, (i + 1) * M * 6).map((v) => v - from * M));
      k.add(s, `#${c.multiplyScalar(1 - dark).getHexString()}`, { mat: "gloss" }); from = i + 1;
    }
  };
  /** Ring `i` of the weave, high on the left (side -1) or on the right (side 1). It goes over and under the others in turn. */
  const hoop = (side, i) => ribbon((p, u, s) => {
    const d = Math.asin(0.27 + i * STEP) + s, a = u * Math.PI * 2, x = Math.cos(a) * Math.cos(d), y = -Math.sin(d);
    p.set(x * Math.cos(TILT) - side * y * Math.sin(TILT), side * x * Math.sin(TILT) + y * Math.cos(TILT), Math.sin(a) * Math.cos(d));
  }, { rows: 56, width: 0.415, closed: true, flip: true, dark: i * 0.1, lift: (x) => -side * Math.cos((x / R.x) * ((2 * Math.PI * Math.sin(TILT)) / STEP)) * 0.1 });
  /** A tip that rises out of the weave and bends inwards, like a finger of a cupped hand. */
  const tip = (lon, lean, top) => ribbon((p, u, s) => {
    const v = 1 - (1 - u) ** 2, lat = 0.08 + v * (top - 0.08), l = lon + lean * v + s / Math.cos(lat);
    p.set(Math.sin(l) * Math.cos(lat) * (1 + 0.16 * v), Math.sin(lat), Math.cos(l) * Math.cos(lat));
  }, { rows: 18, width: 0.38, lift: () => -0.2, end: (u) => Math.sqrt(Math.max(0.0004, 1 - Math.max(0, (1 - (1 - u) ** 2 - 0.84) / 0.16) ** 2)) });

  // branch it sits on, with sawn ends and leaves
  k.tube([[-2.7, 0.35, 0.75], [-1.4, 0.36, 0.35], [0, 0.38, 0.1], [1.4, 0.36, -0.1], [2.65, 0.38, -0.6]], 0.37, BARK, { sides: 12, seg: 18 });
  k.tube([[0.5, 0.36, 0.05], [1.3, 0.32, 0.8], [2.25, 0.3, 1.25]], 0.26, BARK, { sides: 10, seg: 10 });
  k.tube([[-0.5, 0.36, 0.1], [-1.2, 0.34, -0.7], [-1.9, 0.32, -1.4]], 0.26, BARK, { sides: 10, seg: 10 });
  for (const [x, y, z, r, a] of [[-2.7, 0.35, 0.75, 0.37, -1.28], [2.65, 0.38, -0.6, 0.37, 1.92], [2.25, 0.3, 1.25, 0.26, 1.15], [-1.9, 0.32, -1.4, 0.26, -2.35]]) k.group({ at: [x, y, z], rot: [0, a, 0] }, () => {
    k.group({ rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.06] }, () => k.cyl(r * 1.06, r * 1.06, 0.13, "#F0CB94", { sides: 14, r: 0.04 }));
    k.torus(r * 0.55, 0.025, BARK, { at: [0, 0, 0.07], sides: 5, seg: 14 });
  });
  for (const [x, y, z, rz, s] of [[-2.3, 0.62, 0.68, 2.3, 1], [-2.2, 0.62, 0.7, 1.25, 0.8], [2.2, 0.66, -0.36, 0.75, 1.15]]) k.group({ at: [x, y, z], rot: [-0.25, 0.3, rz], scale: s }, () => {
    k.sphere(0.5, LEAF, { at: [0.5, 0, 0], squash: [1, 0.52, 0.16], detail: 16 }); k.tube([[-0.1, 0, 0], [0.4, 0, 0.08], [0.85, 0, 0.06]], 0.035, "#8BE8BE", { sides: 5, seg: 6 });
  });

  k.group({ rot: [0, 0.36, 0] }, () => {
    k.node("bandL2", [0, 1.2, 0], () => hoop(-1, 1));
    k.node("bandR2", [0, 1.2, 0], () => hoop(1, 1));
    k.node("bandL1", [0, 1.8, 0], () => { hoop(-1, 0); tip(-2.3, 0.3, 0.95); tip(-1.1, 0.05, 0.78); });
    k.node("bandR1", [0, 1.8, 0], () => { hoop(1, 0); tip(2.3, -0.3, 0.95); tip(1.1, -0.05, 0.78); });
    // lining: closes the gaps and carries the savings
    k.node("cup", [0, 0.6, 0], () => {
      const g = new THREE.LatheGeometry(Array.from({ length: 15 }, (_, i) => new THREE.Vector2(i < 14 ? 1 : 0, i)), 36), P = g.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const row = i % 15, lon = Math.floor(i / 15) / 36 * Math.PI * 2, rim = -0.28 + 0.4 * Math.abs(Math.sin(lon)), t = row < 8 ? row / 7 : 1 - (row - 8) / 9, out = row < 8 ? 0.91 : 0.86;
        const lat = -Math.PI / 2 + t * (Math.asin(rim) + Math.PI / 2), c = row === 14 ? 0 : Math.cos(lat) * out;
        P.setXYZ(i, Math.sin(lon) * c, Math.sin(lat) * out, Math.cos(lon) * c);
      }
      g.computeVertexNormals(); k.add(g, "#5238E8", { at: O.toArray(), scale: R.toArray() });
    });
    // savings, in little stacks
    [[-0.85, 0.02, 1.0, 0.35, 0.2, 3], [1.5, 0.08, 0.45, 0.1, -0.35, 3], [0.1, -0.05, 1.22, 0.4, -0.05, 2], [-1.55, 0.1, 0.25, 0.05, 0.35, 3], [0.95, 0.06, 0.98, 0.35, -0.2, 2], [1.05, 0.2, -1.05, -0.3, -0.1, 2]].forEach(([x, y, z, rx, rz, count], i) => {
      const at = [O.x + x, O.y + y, O.z + z];
      k.node(`coins${i + 1}`, at, () => k.group({ at, rot: [rx, 0, rz] }, () => {
        for (let j = 0; j < count; j++) k.group({ at: [Math.sin(j * 2.6 + i) * 0.05, (j - count / 2) * 0.165, Math.cos(j * 2.6 + i) * 0.05] }, () => {
          k.lathe([[0, 0], [0.45, 0], [0.48, 0.035], [0.48, 0.135], [0.45, 0.17], [0.38, 0.17], [0.35, 0.12]], "#FFE060", { sides: 20, mat: "gloss" });
          if (j === count - 1) k.lathe([[0.36, 0.12], [0, 0.125]], "#F8C41F", { sides: 20, mat: "gloss" });
        });
      }), { reach: 0.15 });
    });
    // the egg that is also a coin, with a slot on top like a money box
    k.node("egg", [0, O.y + 0.55, 0], () => k.group({ at: [0, O.y + 0.55, 0] }, () => {
      const edge = (a, f) => [1.08 * f * Math.cos(a) * (1 - 0.1 * Math.sin(a)), 1.2 * f * Math.sin(a), 0];
      k.tube(Array.from({ length: 24 }, (_, i) => edge((i / 24) * Math.PI * 2, 0.93)), 0.15, "#5BEBB2", { closed: true, sides: 10, seg: 48, scale: [1, 1, 1.9], mat: "gloss" });
      const g = new THREE.SphereGeometry(1, 40, 12).rotateX(Math.PI / 2), P = g.attributes.position;
      for (let i = 0; i < P.count; i++) { const [x, y] = edge(Math.atan2(P.getY(i), P.getX(i)), 0.95 * Math.hypot(P.getX(i), P.getY(i))); P.setXYZ(i, x, y, Math.sign(P.getZ(i)) * Math.abs(P.getZ(i)) ** 0.85 * 0.6); }
      g.computeVertexNormals(); k.add(g, "#02C47C", { mat: "gloss" });
      k.box(0.46, 0.1, 0.12, "#0A5B3E", { at: [0, 1.147, 0.16], rot: [0.48, 0, 0], r: 0.02 });
    }));
    k.node("sparkle", [0.36, O.y + 1.02, 0.52], () => {
      const s = new THREE.Shape(), tips = [[0, 0.44], [0.34, 0], [0, -0.44], [-0.34, 0]]; s.moveTo(0, 0.44);
      tips.forEach(([x, y], i) => { const [X, Y] = tips[(i + 1) % 4]; s.quadraticCurveTo((x + X) * 0.13, (y + Y) * 0.13, X, Y); });
      k.extrude(s, 0.16, C.white, { at: [0.36, O.y + 1.02, 0.46], rot: [-0.28, 0.28, 0], bevel: 0.05, curve: 6, mat: "gloss" });
      k.group({ at: [0.36, O.y + 1.02, 0.46], rot: [-0.28, 0.28, 0], scale: [0.86, 0.86, 1] }, () => k.extrude(s, 0.05, C.white, { at: [0, 0, 0.13], bevel: 0, curve: 4, mat: "glow" })); // its lit face
    });
  });
}
