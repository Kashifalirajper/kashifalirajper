// Penguin Scoops: the pink-haired penguin on her checkered ice island, one enormous cone, four scoops and a cherry.
// Modelled with the tower finished. src/stage/toys/penguin-scoops.ts puts the scoops back into the machine's bowl.
import * as THREE from "three";
import { rrect } from "./kit.mjs";

const NAVY = "#2A3577", WHITE = "#FFFFFF", SNOW = "#F3FAFF", ICE = "#58C6EE", ICE_LIGHT = "#BDEBFA", HAIR = "#E92F7C", SKIN = "#FFE0CC", ORANGE = "#FF9F1C", SCARF = "#E2264A", CREAM = "#FFFBEC", TILE = "#FFBAD3", PINK = "#F56B9C", BERRY = "#EE2B4A", LEAF = "#33B25B", PINE = "#2E9E76", INK = "#1C2150", WAFFLE = "#F4B466", WAFFLE_DARK = "#CC8238";
const F = 0.8; // top of the floor
/** Several ellipsoids [x, y, z, rx, ry, rz] melted into one soft lump of clay. */
const melt = (balls, h) => (x, y, z) => -h * Math.log(balls.reduce((s, [a, b, c, rx, ry, rz]) => s + Math.exp(((1 - Math.hypot((x - a) / rx, (y - b) / ry, (z - c) / rz)) * Math.min(rx, ry, rz)) / h), 0));

export default function penguinScoops(k) {
  // Any closed shape around its own centre: `f` is below 0 inside, and the skin is where it reaches 0. `rays` can be a patch instead of a whole ball.
  const blob = (f, color, { n = 28, m = Math.round(n * 0.6), rays = new THREE.SphereGeometry(1, n, m), lift = () => 1, ...o } = {}) => {
    const { position: P, normal: N } = rays.attributes, v = new THREE.Vector3(), e = 1e-3;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); const up = lift(i); let lo = 0, hi = 3;
      for (let j = 0; j < 22; j++) { const r = (lo + hi) / 2; if (f(v.x * r, v.y * r, v.z * r) < 0) lo = r; else hi = r; }
      v.multiplyScalar(lo); const c = f(v.x, v.y, v.z), g = [f(v.x + e, v.y, v.z) - c, f(v.x, v.y + e, v.z) - c, f(v.x, v.y, v.z + e) - c];
      P.setXYZ(i, v.x * up, v.y * up, v.z * up); v.set(...g).normalize(); N.setXYZ(i, v.x, v.y, v.z);
    }
    k.add(rays, color, o);
  };
  /** Flat-sided lump of ice from rings [radius x, radius z, y], top one first. */
  const facets = (rings, n, color, o) => {
    const pt = rings.map(([a, b, y], j) => Array.from({ length: n }, (_, i) => { const t = ((i + (j % 2) * 0.5) / n) * Math.PI * 2, q = k.rnd(0.94, 1.06), [c, d] = [Math.cos(t), Math.sin(t)].map((u) => Math.sign(u) * Math.abs(u) ** 0.7); return [c * a * q, y, d * b * q]; })), pos = [];
    for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) {
      const h = (i + 1) % n, [a, b, c, d] = [pt[j][i], pt[j][h], pt[j + 1][i], pt[j + 1][h]];
      if (j % 2) pos.push(...a, ...b, ...d, ...a, ...d, ...c); else pos.push(...a, ...b, ...c, ...b, ...d, ...c);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); g.setIndex([...Array(pos.length / 3).keys()]);
    k.add(g, color, o);
  };
  const berry = (at, s, rot = [0, 0, 0]) => k.group({ at, rot, scale: s }, () => {
    k.lathe([[0, 0], [0.13, 0.03], [0.27, 0.2], [0.33, 0.4], [0.28, 0.56], [0.12, 0.63], [0, 0.63]], BERRY, { sides: 12, mat: "gloss" });
    for (let i = 0; i < 5; i++) k.sphere(0.13, LEAF, { at: [Math.cos(i * 1.257) * 0.13, 0.63, Math.sin(i * 1.257) * 0.13], squash: [1, 0.4, 0.55], rot: [0, -i * 1.257, 0], detail: 6 });
    k.cyl(0.035, 0.045, 0.2, LEAF, { at: [0, 0.62, 0], sides: 6, r: 0.01 });
  });

  // island: blue ice below, a thick slab of snow, the shop floor
  facets([[2.7, 1.62, 0.36], [2.45, 1.4, 0.16], [1.9, 1.1, 0]], 16, ICE);
  k.extrude(rrect(6.2, 3.9, 1.15), 0.3, ICE, { at: [0, 0.22, 0], rot: [-Math.PI / 2, 0, 0], bevel: 0.1, curve: 5 });
  k.extrude(rrect(5.8, 3.5, 0.95), 0.34, SNOW, { at: [0, F - 0.36, 0], rot: [-Math.PI / 2, 0, 0], bevel: 0.12, curve: 5 });
  for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) k.add(new THREE.CylinderGeometry(0.373, 0.397, 0.06, 4).rotateY(Math.PI / 4).toNonIndexed(), (i + j) % 2 ? CREAM : TILE, { at: [(i - 3.5) * 0.562, F - 0.03, (j - 2) * 0.562] });
  // iceberg and pine at the back
  facets([[0.01, 0.01, 2.75], [0.4, 0.3, 2.1], [0.72, 0.42, 1.05], [0.86, 0.5, 0]], 7, ICE_LIGHT, { at: [-1.98, F - 0.08, -1.05] });
  facets([[0.01, 0.01, 1.5], [0.3, 0.26, 1.05], [0.5, 0.42, 0]], 6, ICE_LIGHT, { at: [-1.15, F - 0.08, -1.2] });
  k.group({ at: [2.2, F - 0.06, -1.05], scale: 1.05 }, () => {
    k.cyl(0.13, 0.16, 0.4, "#9A5B34", { sides: 8 });
    [[0.66, 0.28], [0.52, 0.76], [0.37, 1.2]].forEach(([r, y]) => k.lathe([[0, 0], [r * 0.86, 0], [r, 0.07], [r * 0.93, 0.18], [r * 0.4, 0.58], [0.05, 0.78], [0, 0.8]], PINE, { at: [0, y, 0], sides: 12 }));
    k.lathe([[0.17, -0.02], [0.18, 0.04], [0.05, 0.27], [0, 0.28]], WHITE, { at: [0, 1.76, 0], sides: 10 });
  });
  // the snowman, watching the tower above him
  k.group({ at: [2.5, F - 0.04, 0.62], rot: [0, 0.1, 0], scale: 0.86 }, () => {
    k.sphere(0.42, WHITE, { at: [0, 0.36, 0], squash: [1, 0.92, 1], detail: 13 });
    k.group({ at: [0, 0.86, 0], rot: [-0.42, -0.45, 0.1] }, () => {
      k.sphere(0.3, WHITE, { detail: 12 });
      for (const s of [-1, 1]) k.sphere(0.045, INK, { at: [s * 0.1, 0.05, 0.28], detail: 7, mat: "gloss" });
      k.cone(0.055, 0.26, ORANGE, { at: [0, -0.03, 0.27], rot: [Math.PI / 2, 0, 0], sides: 8, r: 0.01 });
      k.cyl(0.33, 0.33, 0.06, INK, { at: [0, 0.2, 0], sides: 18, r: 0.02 }); k.cyl(0.24, 0.21, 0.36, INK, { at: [0, 0.23, 0], sides: 16, r: 0.04 }); k.cyl(0.226, 0.22, 0.09, SCARF, { at: [0, 0.27, 0], sides: 16, r: 0.01 });
    });
    k.torus(0.25, 0.085, SCARF, { at: [0, 0.65, 0], rot: [Math.PI / 2, 0, 0], sides: 7, seg: 16 });
  });
  berry([-0.95, F, 1.2], 0.8); berry([-0.48, F, 1.4], 0.64, [0, 1, 0]); berry([1.35, F + 0.17, 1.3], 0.7, [1.35, 0, 0.9]);

  // the machine: pink, chubby, happy to help
  const M = [-2.1, F, 0.62];
  k.node("machine", M, () => k.group({ at: M, rot: [0, 0.32, 0] }, () => {
    k.box(1.52, 0.2, 1.26, WHITE, { r: 0.08, seg: 2, edge: 2 });
    k.box(1.44, 1.2, 1.12, PINK, { at: [0, 0.12, 0], r: 0.26, seg: 3, mat: "gloss" });
    k.box(1.2, 0.26, 0.92, WHITE, { at: [0, 1.2, 0], r: 0.11, seg: 2 });
    for (const s of [-1, 1]) {
      k.sphere(0.1, INK, { at: [s * 0.27, 0.74, 0.545], squash: [0.9, 1.2, 0.5], detail: 12, mat: "gloss" }); k.sphere(0.035, WHITE, { at: [s * 0.27 - 0.03, 0.79, 0.595], detail: 6, mat: "glow" });
      k.sphere(0.11, "#FFA9C6", { at: [s * 0.5, 0.58, 0.54], squash: [1, 0.65, 0.3], detail: 10 });
    }
    k.torus(0.075, 0.026, INK, { at: [0, 0.68, 0.555], arc: Math.PI, rot: [0, 0, Math.PI], sides: 6, seg: 8 });
    k.sphere(0.1, ORANGE, { at: [0.44, 1.46, 0.3], squash: [1, 0.7, 1], detail: 10, mat: "gloss" });
    // the bowl the scoops wait in
    k.lathe([[0, 0], [0.34, 0.02], [0.44, 0.2], [0.53, 0.42], [0.56, 0.46], [0.5, 0.47], [0.42, 0.26], [0.3, 0.2], [0, 0.2]], WHITE, { at: [-0.05, 1.42, -0.05], sides: 18, mat: "gloss" });
  }));

  const P = { at: [-0.24, F, -0.24], rot: [0, 0.3, 0], scale: 1.12 };
  k.group(P, () => {
    // body: navy coat, white belly, orange feet, red scarf
    k.node("body", [0, 0, 0], () => {
      const coat = melt([[0, -0.12, 0, 0.69, 0.6, 0.6], [0, 0.35, 0, 0.5, 0.5, 0.45]], 0.09);
      blob(coat, NAVY, { at: [0, 0.76, 0], n: 26 });
      const belly = new THREE.RingGeometry(0.001, 1, 28, 3), b = belly.attributes.position, d = [];
      for (let i = 0; i < b.count; i++) { d.push(Math.hypot(b.getX(i), b.getY(i))); b.setXYZ(i, b.getX(i) * 0.72, b.getY(i) * 0.95 - 0.12, 1); }
      blob(coat, WHITE, { rays: belly, lift: (i) => 1 + 0.04 * Math.sqrt(Math.max(0, 1 - d[i] ** 4)), at: [0, 0.76, 0] });
      for (const s of [-1, 1]) blob(melt([[0, 0, -0.08, 0.2, 0.15, 0.24], [-0.13, -0.02, 0.14, 0.12, 0.12, 0.16], [0.03, -0.02, 0.19, 0.12, 0.12, 0.16], [0.17, -0.02, 0.12, 0.11, 0.12, 0.15]], 0.03), ORANGE, { at: [s * 0.36, 0.13, 0.3], rot: [0, s * 0.3, 0], n: 15 });
      k.sphere(0.2, NAVY, { at: [0, 0.36, -0.62], squash: [1, 0.7, 1.3], rot: [0.5, 0, 0], detail: 10 });
      k.torus(0.46, 0.2, SCARF, { at: [0, 1.27, 0.02], rot: [Math.PI / 2 + 0.08, 0, 0], sides: 8, seg: 22 });
      k.box(0.3, 0.72, 0.17, SCARF, { at: [0.3, 0.66, 0.56], rot: [-0.16, 0.3, 0.12], r: 0.08, seg: 2 });
      k.box(0.31, 0.09, 0.18, CREAM, { at: [0.292, 0.77, 0.575], rot: [-0.16, 0.3, 0.12], r: 0.03 });
    });
    // the free flipper
    k.node("flipper", [-0.48, 1.13, 0], () => { k.tube([[-0.42, 1.13, 0], [-0.72, 0.98, 0.06], [-0.98, 0.72, 0.12], [-1.05, 0.58, 0.14]], 0.18, NAVY, { sides: 10, seg: 12 }); k.sphere(0.215, SKIN, { at: [-1.08, 0.52, 0.15], detail: 12 }); }, { reach: 0.4 });
    const H = 2.02; // middle of the head
    k.node("head", [0, 1.3, 0], () => k.group({ at: [0, H, 0] }, () => {
      k.sphere(1, SKIN, { at: [0, -0.08, 0.06], squash: [0.93, 0.78, 0.8], detail: 24 });
      // hair: a cap, a fringe of five fat locks, one long lock by each cheek
      k.sphere(1, HAIR, { at: [0, 0.17, -0.18], squash: [1.03, 0.95, 0.95], detail: 26 });
      for (const [a, y, l] of [[0, 0.42, 0.36], [-0.42, 0.39, 0.34], [0.42, 0.39, 0.34], [-0.84, 0.32, 0.34], [0.84, 0.32, 0.34]]) k.sphere(1, HAIR, { at: [Math.sin(a) * 0.8, y, Math.cos(a) * 0.72 - 0.03], squash: [0.225, l, 0.17], rot: [-0.25, a, 0], detail: 12 });
      for (const s of [-1, 1]) k.sphere(1, HAIR, { at: [s * 0.86, -0.12, 0.3], squash: [0.16, 0.56, 0.2], rot: [0, s * 0.4, s * 0.12], detail: 12 });
      // cheeks and beak
      for (const s of [-1, 1]) k.sphere(0.13, "#FF8FA8", { at: [s * 0.56, -0.33, 0.67], squash: [1.1, 0.62, 0.35], rot: [0, s * 0.65, 0], detail: 12 });
      k.sphere(0.16, ORANGE, { at: [0, -0.26, 0.86], squash: [1.15, 0.62, 1.2], detail: 14, mat: "gloss" });
      k.sphere(0.12, BERRY, { at: [0, -0.36, 0.82], squash: [1, 0.62, 0.8], detail: 10, mat: "gloss" });
    }));
    // pigtails on white pompoms
    for (const [name, s] of [["tailL", -1], ["tailR", 1]]) k.node(name, [s * 0.93, H + 0.42, -0.1], () => {
      k.sphere(0.2, WHITE, { at: [s * 1.04, H + 0.42, -0.08], detail: 12 });
      blob(melt([[0, 0.3, 0, 0.2, 0.26, 0.2], [s * 0.08, -0.06, 0, 0.31, 0.46, 0.3], [s * 0.1, -0.42, 0, 0.23, 0.3, 0.23]], 0.06), HAIR, { at: [s * 1.24, H - 0.04, -0.08], rot: [0, 0, s * 0.16], n: 18, m: 11 });
    }, { reach: 0.5 });
    // eyes: wide open in front, happy arches round the back of the same roller
    const E = [0, H - 0.09, 0.34];
    k.node("eyes", E, () => k.group({ at: E }, () => {
      for (const s of [-1, 1]) {
        k.group({ at: [s * 0.36, 0, 0.46], rot: [0, s * 0.36, 0] }, () => {
          k.sphere(1, INK, { squash: [0.19, 0.27, 0.07], detail: 16, mat: "gloss" });
          k.sphere(1, "#3D5BF0", { at: [0, -0.05, 0.03], squash: [0.155, 0.2, 0.065], detail: 14, mat: "gloss" });
          k.sphere(1, INK, { at: [0, -0.03, 0.06], squash: [0.085, 0.12, 0.05], detail: 10, mat: "gloss" });
          k.sphere(1, WHITE, { at: [-0.06, 0.1, 0.085], squash: [0.07, 0.075, 0.04], detail: 8, mat: "glow" }); k.sphere(1, WHITE, { at: [0.07, -0.13, 0.085], squash: [0.035, 0.038, 0.025], detail: 6, mat: "glow" });
        });
        k.group({ rot: [Math.PI, 0, 0], at: [s * 0.36, 0, 0] }, () => { k.torus(0.16, 0.05, INK, { at: [0, -0.06, 0.47], rot: [0, s * 0.36, 0], arc: Math.PI, sides: 5, seg: 9 }); for (const e of [-1, 1]) k.sphere(0.05, INK, { at: [e * 0.15, -0.06, 0.47 - e * s * 0.055], detail: 5 }); });
      }
    }), { occlude: false, reach: 0.1 });
  });

  // the enormous cone, and the flipper that holds it
  const X = 1.95, Z = 0.42, Y = 1.4; // the tip
  k.node("cone", [0.26, 2.05, -0.33], () => {
    k.tube([[0.14, 2.08, -0.36], [0.72, 1.74, -0.06], [1.3, 1.64, 0.28], [1.7, 1.82, 0.42]], 0.2, NAVY, { sides: 10, seg: 14 });
    k.sphere(0.25, SKIN, { at: [1.79, 1.88, 0.47], detail: 14 });
    k.lathe([[0, 0], [0.05, 0.01], [0.1, 0.08], [0.2, 0.34], [0.33, 0.66], [0.45, 0.96], [0.54, 1.18], [0.48, 1.2], [0, 1.1]], WAFFLE, { at: [X, Y, Z], sides: 24 });
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) k.tube([0, 1, 2, 3].map((j) => { const h = 0.2 + j * 0.31, a = (i / 7) * 6.283 + s * j * 0.45, r = 0.075 + h * 0.388; return [X + Math.cos(a) * r, Y + h, Z + Math.sin(a) * r]; }), 0.022, WAFFLE_DARK, { sides: 4, seg: 4 });
    k.torus(0.53, 0.1, WAFFLE, { at: [X, Y + 1.14, Z], rot: [Math.PI / 2, 0, 0], sides: 8, seg: 26 });
  }, { reach: 0.5 });

  // scoops, bottom to top: a ball with a ruffled foot
  const scoops = [[0.64, 2.88, "#FF6B96", BERRY], [0.6, 3.5, "#7FE0BE", "#5A3322"], [0.555, 4.08, "#FFE37E", "#F0A52E"], [0.51, 4.62, "#7C83F2", "#4147B8"]];
  scoops.forEach(([r, y, color, bits], i) => k.node(`scoop${i + 1}`, [X, y, Z], () => k.group({ at: [X, y, Z], rot: [0, i * 1.1, 0] }, () => {
    blob(melt([[0, 0.02, 0, r * 0.97, r * 0.94, r * 0.97], ...Array.from({ length: 8 }, (_, j) => { const a = (j / 8) * 6.283; return [Math.cos(a) * r * 0.8, -r * 0.62, Math.sin(a) * r * 0.8, r * 0.29, r * 0.18, r * 0.29]; })], 0.025), color, { n: 32, m: 13 });
    for (let j = 0; j < 5; j++) { const a = j * 2.4 + i, u = 0.05 + (j % 4) * 0.2, c = Math.sqrt(1 - u * u); k.sphere(1, bits, { at: [Math.cos(a) * c * r * 0.955, 0.02 + u * r * 0.93, Math.sin(a) * c * r * 0.955], squash: [0.035, 0.065, 0.035], rot: [j, j * 2, j * 3], detail: 5 }); }
    if (i === 3) k.lathe([[0.27, -0.05], [0.3, 0.02], [0.27, 0.09], [0.2, 0.13], [0.17, 0.18], [0.1, 0.23], [0, 0.24]], WHITE, { at: [0, r * 0.86, 0], sides: 18 });
  }), { reach: 0.3, occlude: false }));

  // the cherry on top
  k.node("cherry", [X, 5.42, Z], () => k.group({ at: [X, 5.42, Z] }, () => {
    k.sphere(0.21, "#E8112D", { squash: [1, 0.94, 1], detail: 14, mat: "gloss" });
    k.tube([[0, 0.14, 0], [0.03, 0.3, 0], [0.14, 0.44, 0]], 0.028, "#3C8A3C", { sides: 6, seg: 8 });
  }), { reach: 0.1 });
}
