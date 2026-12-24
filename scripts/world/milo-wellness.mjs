// Milo Wellness: the mint clay creature on his green hill, with cottage, stream, bridge and star.
import * as THREE from "three";
import { C } from "./kit.mjs";

const MINT = "#79D3C9", MINT_DEEP = "#5CC3B9", VISOR = "#124E58", EYE = "#FFE0A0", CORAL = "#F9592F", CORAL_LIGHT = "#FF7E50", GRASS = "#74C062", GRASS_DEEP = "#3F9650", WATER = "#3FA9F5", TRUNK = "#A9683A";
const RX = 2.85, RZ = 2.1;
/** Height of the hill at x, z. */
const top = (x, z) => 0.42 + 0.72 * Math.cos((Math.min(1, Math.hypot(x / RX, z / RZ)) * Math.PI) / 2);
/** Several ellipsoids [x, y, z, rx, ry, rz] melted into one soft lump of clay. */
const melt = (balls, h) => (x, y, z) => -h * Math.log(balls.reduce((s, [a, b, c, rx, ry, rz]) => s + Math.exp(((1 - Math.hypot((x - a) / rx, (y - b) / ry, (z - c) / rz)) * Math.min(rx, ry, rz)) / h), 0));
/** A pillow with a rounded-square front. */
const pillow = (a, b, c, e) => (x, y, z) => (Math.abs(x / a) ** e + Math.abs(y / b) ** e) ** (2 / e) + (z / c) ** 2 - 1;

export default function milo(k) {
  // Any closed shape around its own centre: `f` is below 0 inside, and the skin is where it reaches 0.
  const blob = (f, color, { n = 28, m = Math.round(n * 0.6), front = true, ...o } = {}) => {
    const g = new THREE.SphereGeometry(1, n, m).rotateX(front ? Math.PI / 2 : 0), { position: P, normal: N } = g.attributes, v = new THREE.Vector3(), e = 1e-3;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); let lo = 0, hi = 3;
      for (let j = 0; j < 22; j++) { const r = (lo + hi) / 2; if (f(v.x * r, v.y * r, v.z * r) < 0) lo = r; else hi = r; }
      v.multiplyScalar(lo); P.setXYZ(i, v.x, v.y, v.z); const c = f(v.x, v.y, v.z);
      v.set(f(v.x + e, v.y, v.z) - c, f(v.x, v.y + e, v.z) - c, f(v.x, v.y, v.z + e) - c).normalize(); N.setXYZ(i, v.x, v.y, v.z);
    }
    k.add(g, color, o);
  };

  // hill: earth below, a grass cap with a wavy hem above
  k.lathe([[0, 0], [0.9, 0], [0.96, 0.06], [0.98, 0.2], [0.97, 0.42]], "#A8683C", { sides: 36, scale: [RX, 1, RZ] });
  const cap = new THREE.LatheGeometry([[0.94, 0.2], [1, 0.18], [1.02, 0.26], [1.015, 0.38], ...[0.95, 0.84, 0.7, 0.54, 0.36, 0.18, 0].map((r) => [r, top(r * RX, 0) + 0.02])].map(([x, y]) => new THREE.Vector2(x, y)), 44), cp = cap.attributes.position;
  for (let i = 0; i < cp.count; i++) if (i % 11 < 3) cp.setY(i, cp.getY(i) + Math.sin(Math.atan2(cp.getZ(i), cp.getX(i)) * 11) * 0.055);
  k.add(cap, GRASS, { scale: [RX, 1, RZ] });
  // stream, running over the edge into a puff of foam
  const flow = [[2.25, -1.1], [1.85, -0.4], [1.66, 0.3], [1.72, 1.0], [1.72, 1.45]].map(([x, z]) => [x, top(x, z) - 0.13, z]);
  k.tube([...flow, [1.74, 0.2, 1.68], [1.75, 0.02, 1.76]], 0.29, WATER, { sides: 12, seg: 26, mat: "gloss" });
  for (const [x, z, d] of [[1.8, 0.02, 0], [1.6, 0.52, 0.02], [1.78, 1.42, 0]]) k.capsule(0.03, 0.2, C.white, { at: [x, top(x, z) + 0.155 + d, z - 0.1], rot: [1.35 + z * 0.22, 0, 0], sides: 5 });
  for (const [x, z, r] of [[1.5, 1.84, 0.13], [1.72, 1.95, 0.16], [1.95, 1.84, 0.14]]) k.sphere(r, C.white, { at: [x, r * 0.7, z], detail: 10 });

  // stepping stones from the door
  for (const [x, z, r] of [[-1.35, 0.72, 0.2], [-0.95, 1.12, 0.23], [-0.4, 1.4, 0.24], [0.25, 1.42, 0.23]]) k.cyl(r, r + 0.03, 0.12, C.sand, { at: [x, top(x, z) - 0.05, z], rot: [0.28, 0, 0], sides: 12 });
  // bridge posts and ropes
  const BRIDGE = { at: [1.68, 0.5, 1.02], rot: [0, 0.32, 0] };
  k.group(BRIDGE, () => {
    for (const z of [-0.36, 0.36]) {
      for (const s of [-1, 1]) { k.cyl(0.075, 0.09, 0.86, TRUNK, { at: [s * 0.74, -0.14, z], sides: 8 }); k.sphere(0.1, CORAL_LIGHT, { at: [s * 0.74, 0.74, z], detail: 9 }); }
      k.tube([[-0.74, 0.6, z], [0, 0.74, z], [0.74, 0.6, z]], 0.04, C.sand, { sides: 6, seg: 10 });
      k.tube([[-0.74, 0.08, z], [0, 0.32, z], [0.74, 0.08, z]], 0.06, TRUNK, { sides: 6, seg: 10 });
    }
  });

  // cottage
  const hx = -1.95, hz = -0.5, hy = top(hx, hz) - 0.12;
  k.node("house", [hx, hy, hz], () => k.group({ at: [hx, hy, hz], rot: [0, 0.22, 0] }, () => {
    k.box(1.42, 1.25, 1.24, C.cream, { r: 0.16 });
    k.box(1.5, 0.2, 1.32, "#E9D2AE", { r: 0.08 });
    // hipped roof: three rows of thick tiles
    [[1.02, 0.7, 0], [0.76, 0.42, 0.3], [0.48, 0.05, 0.6]].forEach(([a, b, y], i) => blob((x, Y, z) => {
      const side = (Math.abs(x) ** 7 + Math.abs(z * 1.1) ** 7) ** (1 / 7) - (a + b) / 2 + (Y / 0.4) * (a - b) * 0.5;
      return 0.05 * Math.log(Math.exp(side / 0.05) + Math.exp((Math.abs(Y) - 0.19) / 0.05));
    }, i % 2 ? CORAL_LIGHT : CORAL, { at: [0, 1.32 + y, 0], n: 24, front: false }));
    k.box(0.27, 0.62, 0.27, "#C4472A", { at: [0.42, 1.62, -0.1], r: 0.05 }); k.box(0.36, 0.13, 0.36, C.cream, { at: [0.42, 2.2, -0.1], r: 0.05 });
    // door and windows
    const arch = new THREE.Shape(); arch.moveTo(-0.19, 0); arch.lineTo(0.19, 0); arch.lineTo(0.19, 0.42); arch.absarc(0, 0.42, 0.19, 0, Math.PI); arch.closePath();
    k.extrude(arch, 0.14, TRUNK, { at: [0, 0.12, 0.56], bevel: 0.03 }); k.sphere(0.045, C.yellow, { at: [0.1, 0.45, 0.72], detail: 8, mat: "gloss" });
    for (const s of [-1, 1]) { k.box(0.34, 0.36, 0.1, C.white, { at: [s * 0.47, 0.5, 0.58], r: 0.05 }); k.box(0.24, 0.26, 0.05, "#FFD873", { at: [s * 0.47, 0.55, 0.66], r: 0.02, mat: "glow" }); }
    k.box(0.05, 0.36, 0.42, "#FFD873", { at: [0.7, 0.5, 0], r: 0.02, mat: "glow" });
  }));

  // round tree
  const tx = 2.12, tz = -0.45;
  k.node("tree", [tx, top(tx, tz) - 0.1, tz], () => {
    const y = top(tx, tz) - 0.1;
    k.cyl(0.13, 0.2, 1.1, TRUNK, { at: [tx, y, tz], sides: 10 });
    blob(melt([[0, 0.12, 0, 0.62, 0.6, 0.58], [0.42, -0.2, 0.1, 0.4, 0.38, 0.4], [-0.42, -0.16, 0.12, 0.42, 0.4, 0.4], [0.05, -0.1, -0.35, 0.4, 0.4, 0.4]], 0.05), "#2FA866", { at: [tx, y + 1.45, tz], n: 22, front: false });
  });
  // pine
  const px = 0.98, pz = -1.3;
  k.node("pine", [px, top(px, pz) - 0.1, pz], () => {
    const y = top(px, pz) - 0.1;
    k.cyl(0.13, 0.17, 0.6, TRUNK, { at: [px, y, pz], sides: 8 });
    [[0.72, 0.42], [0.58, 0.95], [0.42, 1.45]].forEach(([r, h], i) => k.lathe([[0, 0], [r * 0.85, 0], [r, 0.08], [r * 0.93, 0.2], [r * 0.4, 0.66], [0.1, 0.92], [0, 0.96]], i % 2 ? "#2C9A6A" : "#1F8A5E", { at: [px, y + h, pz], sides: 14 }));
  });
  // flowers: they grow out of the hill's own middle
  k.node("flowers", [0, 0, 0], () => {
    for (const [x, z, h, c] of [[-2.3, 0.72, 0.34, CORAL], [-1.75, 1.22, 0.3, "#B79CFF"], [-1.2, 1.55, 0.36, C.yellow], [0.1, 1.86, 0.28, C.pink], [0.78, 1.55, 0.34, C.white], [2.45, 0.42, 0.36, C.yellow], [-0.55, 1.76, 0.3, "#FFF3E0"], [-0.75, -1.4, 0.4, C.yellow]]) {
      const y = top(x, z);
      k.cyl(0.035, 0.035, h + 0.1, GRASS_DEEP, { at: [x, y - 0.1, z], sides: 5, r: 0.005 });
      k.group({ at: [x, y + h, z], rot: [0.75, 0, 0] }, () => {
        for (let i = 0; i < 5; i++) k.sphere(0.095, c, { at: [Math.cos(i * 1.2566) * 0.115, 0, Math.sin(i * 1.2566) * 0.115], squash: [1, 0.6, 1], detail: 6 });
        k.sphere(0.085, c === C.yellow ? CORAL_LIGHT : C.yellow, { at: [0, 0.04, 0], squash: [1, 0.8, 1], detail: 6 });
      });
    }
  });
  // bridge planks
  k.group(BRIDGE, () => [-1, 0, 1].forEach((i) => {
    const at = [i * 0.43, i ? 0.27 : 0.38, 0];
    k.node(`plank${i + 2}`, at, () => k.box(0.38, 0.12, 0.98, i ? "#D98F4E" : "#EBA964", { at, rot: [0, 0, -i * 0.3], r: 0.045 }));
  }));

  // Milo
  const mx = -0.12, mz = 0.32, my = top(mx, mz) - 0.11;
  k.group({ at: [mx, my, mz], rot: [0, 0.3, 0], scale: 0.96 }, () => {
    k.node("feet", [0, 0.2, 0.05], () => {
      for (const s of [-1, 1]) {
        blob(melt([[0, 0.14, -0.06, 0.27, 0.34, 0.28], [0, -0.08, 0.12, 0.27, 0.19, 0.33]], 0.05), MINT, { at: [s * 0.34, 0.24, 0.06], n: 20 });
        // paw pads, only seen when he sits
        k.sphere(0.13, CORAL_LIGHT, { at: [s * 0.34, -0.015, 0.12], squash: [1, 0.35, 0.9], detail: 10 });
        for (const x of [-0.13, 0, 0.13]) k.sphere(0.055, CORAL_LIGHT, { at: [s * 0.34 + x, 0.0, 0.31 - Math.abs(x) * 0.4], squash: [1, 0.5, 1], detail: 7 });
      }
    }, { reach: 0.06 });
    k.node("body", [0, 0.3, 0], () => {
      blob(melt([[0, -0.08, 0, 0.78, 0.62, 0.62], [0, 0.35, 0, 0.62, 0.5, 0.52]], 0.08), MINT, { at: [0, 0.82, 0], n: 26 });
      // one paw on his tummy
      k.tube([[-0.6, 1.22, 0.1], [-0.88, 0.95, 0.26], [-0.66, 0.78, 0.55], [-0.36, 0.86, 0.62]], 0.19, MINT, { sides: 10, seg: 14 });
      k.sphere(0.2, MINT, { at: [-0.6, 1.22, 0.1], detail: 12 });
      blob(melt([[0, 0, 0, 0.21, 0.2, 0.17], [0.14, 0.11, 0.05, 0.08, 0.09, 0.08], [0.18, 0, 0.05, 0.08, 0.08, 0.08], [0.13, -0.11, 0.05, 0.08, 0.08, 0.08]], 0.03), MINT, { at: [-0.32, 0.88, 0.62], n: 16 });
    });
    k.node("head", [0, 1.35, 0], () => k.group({ at: [0, 1.95, 0] }, () => {
      // a cloud of a head
      const cloud = melt([[0, 0.12, -0.05, 0.8, 0.72, 0.64], [-0.7, -0.14, -0.02, 0.44, 0.46, 0.48], [0.7, -0.14, -0.02, 0.44, 0.46, 0.48], [0, -0.22, 0.08, 0.72, 0.46, 0.62], [0, -0.02, -0.42, 0.6, 0.56, 0.42]], 0.04);
      blob(cloud, MINT, { n: 40 });
      // face plate
      blob(pillow(0.64, 0.46, 0.34, 3.4), VISOR, { at: [0, -0.06, 0.52], rot: [0.09, 0, 0], n: 40, m: 13, mat: "gloss" });
      k.tube(Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), l = 0.98 / (Math.abs(c / 0.64) ** 3.4 + Math.abs(s / 0.46) ** 3.4) ** (1 / 3.4), x = c * l, y = s * l - 0.06;
        let z = 0.9; while (cloud(x, y, z) > 0 && z > 0.3) z -= 0.01;
        return [x, y, Math.max(z, 0.5) + 0.01];
      }), 0.05, MINT, { closed: true, sides: 6, seg: 40 });
      k.tube([[-0.14, -0.2, 0.83], [-0.07, -0.255, 0.845], [0.07, -0.255, 0.845], [0.14, -0.2, 0.83]], 0.026, EYE, { sides: 6, seg: 10 });
      for (const s of [-1, 1]) { k.sphere(0.026, EYE, { at: [s * 0.14, -0.2, 0.83], detail: 6 }); k.sphere(0.095, "#3FA7A5", { at: [s * 0.43, -0.2, 0.705], squash: [1, 0.68, 0.3], rot: [0, s * 0.55, 0], detail: 12 }); }
      // sprout
      for (const [r, s, c, z] of [[0.8, 0.86, CORAL_LIGHT, 0.03], [-0.72, 0.8, CORAL_LIGHT, 0.03], [0.1, 1.1, CORAL, -0.03]]) k.group({ at: [0, 0.7, z], rot: [0, 0, -r], scale: [s, s, s * 0.7] }, () => k.lathe(Array.from({ length: 11 }, (_, i) => { const t = Math.sin((i / 10) * Math.PI / 2); return [0.215 * Math.sin(Math.PI * t ** 1.8) ** 0.62 + 0.06 * (1 - t), 0.92 * t]; }), c, { sides: 14 }));
    }));
    k.node("arm", [0.62, 1.2, 0.05], () => {
      k.sphere(0.21, MINT, { at: [0.6, 1.2, 0.05], detail: 12 }); k.sphere(0.195, MINT, { at: [1.28, 1.72, 0.28], detail: 12 });
      k.tube([[0.6, 1.2, 0.05], [0.95, 1.18, 0.16], [1.2, 1.42, 0.24], [1.28, 1.72, 0.28]], 0.19, MINT, { sides: 10, seg: 14 });
      blob(melt([[0, 0, 0, 0.24, 0.22, 0.17], [-0.24, 0.05, 0.03, 0.1, 0.09, 0.1], [-0.13, 0.23, 0, 0.095, 0.13, 0.1], [0.05, 0.28, 0, 0.095, 0.13, 0.1], [0.21, 0.19, 0, 0.09, 0.12, 0.1]], 0.02), MINT, { at: [1.3, 1.84, 0.28], rot: [0, 0, -0.1], n: 20 });
    }, { reach: 0.35 });
    // star friend
    k.node("star", [1.5, 2.72, 0.2], () => k.group({ at: [1.5, 2.72, 0.2], rot: [0, 0, 0.14] }, () => {
      blob((x, y, z) => Math.hypot(x, y) / (0.4 + 0.105 * Math.cos(5 * (Math.atan2(y, x) - Math.PI / 2)) + 0.012 * Math.cos(10 * (Math.atan2(y, x) - Math.PI / 2))) - Math.sqrt(Math.max(0, 1 - (z / 0.24) ** 2)) + Math.max(0, Math.abs(z) - 0.24) * 9, "#FFD03A", { n: 60, m: 11, mat: "gloss" });
      for (const s of [-1, 1]) { k.sphere(0.045, C.ink, { at: [s * 0.12, 0.04, 0.225], squash: [1, 1.25, 0.5], detail: 9 }); k.sphere(0.05, CORAL_LIGHT, { at: [s * 0.2, -0.06, 0.195], squash: [1, 0.7, 0.4], detail: 8 }); }
      k.tube([[-0.06, -0.05, 0.23], [0, -0.09, 0.232], [0.06, -0.05, 0.23]], 0.016, C.ink, { sides: 5, seg: 8 });
    }));
    // eyes: open ones in front, sleepy ones on the far side of the same roller, so half a turn shuts them
    k.node("eyes", [0, 1.95, 0.3], () => {
      for (const s of [-1, 1]) {
        k.sphere(0.155, EYE, { at: [s * 0.255, 1.95, 0.82], squash: [0.92, 1.05, 0.34], rot: [0, s * 0.18, 0], detail: 18 });
        k.sphere(0.108, C.ink, { at: [s * 0.235, 1.95, 0.858], squash: [0.9, 1.08, 0.3], detail: 14, mat: "gloss" });
        k.sphere(0.036, C.white, { at: [s * 0.235 + 0.035, 1.995, 0.892], squash: [1, 1, 0.4], detail: 8, mat: "glow" });
        k.tube([[-0.12, -0.03, 0.02], [-0.06, 0.045, 0], [0.06, 0.045, 0], [0.12, -0.03, 0.02]], 0.027, EYE, { at: [s * 0.255, 1.95, -0.255], sides: 6, seg: 10, mat: "glow" });
      }
    }, { occlude: false });
  });
}
