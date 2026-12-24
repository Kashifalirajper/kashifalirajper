// Gold Rates Pakistan: the icon's three bars and rising arrow on a jeweller's tray, with a balance scale.
import * as THREE from "three";
import { rrect, roundedBox } from "./kit.mjs";

const GOLD = "#FFDC5E", PALE = "#FFEFA8", ARROW = "#FFD03C", STAMP = "#A85F00", BRASS = "#F7B63C", CREAM = "#FFFDF2", SILVER = "#EEF0F8", VELVET = "#0D6E4A";

export default function gold(k) {
  // tray: a brass rim round a velvet pad
  k.extrude(rrect(6.3, 3.3, 0.8), 0.34, BRASS, { rot: [-Math.PI / 2, 0, 0], bevel: 0.13, mat: "metal" });
  k.extrude(rrect(5.9, 2.9, 0.62), 0.26, VELVET, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.16, 0], bevel: 0.09 });
  // post that carries the arrow's tail
  k.cyl(0.13, 0.17, 2.4, BRASS, { at: [-2.35, 0.36, -1.2], mat: "metal" });

  // an ingot: a rounded box that narrows towards the top, its karat on the front, two streaks of shine on the side
  const W = 1.76, H = 1.04, D = 2.2, T = 0.26;
  const ingot = (name, x, y, color, karat, shine) => k.node(name, [x, y, 0], () => {
    const g = roundedBox(W, H, D, 0.13, 3, 0.7).translate(0, H / 2, 0), P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      const s = 1 - (T * P.getY(i)) / H, nx = N.getX(i) / s, nz = N.getZ(i) / s;
      const n = new THREE.Vector3(nx, N.getY(i) + (T / H) * (P.getX(i) * nx + P.getZ(i) * nz), nz).normalize();
      N.setXYZ(i, n.x, n.y, n.z); P.setX(i, P.getX(i) * s); P.setZ(i, P.getZ(i) * s);
    }
    k.add(g, color, { at: [x, y, 0], mat: "metal" });
    k.box(1.02, 0.06, 1.36, PALE, { at: [x, y + H - 0.03, 0], r: 0.03, mat: "gloss" }); // paler top, as in the icon
    k.text(karat, 0.56, 0.08, STAMP, { at: [x, y + 0.29, 0.985], rot: [-0.27, 0, 0], bevel: 0.015 });
    if (shine) k.group({ at: [x + (W / 2) * (1 - T / 2), y + H / 2, 0], rot: [0, 0, 0.217] }, () => k.group({ rot: [0, Math.PI / 2, 0] }, () => {
      for (const [a, w] of [[-0.3, 0.34], [0.2, 0.14]]) k.extrude([[a - 0.5, -0.36], [a - 0.5 + w, -0.36], [a + 0.4 + w, 0.36], [a + 0.4, 0.36]], 0.04, "#FFF6CF", { at: [0, 0, -0.02], bevel: 0.01, mat: "gloss" });
    }));
  });
  ingot("barL", -2.13, 0.4, GOLD, "22K");
  ingot("barR", -0.32, 0.4, GOLD, "21K", true);

  // scale: foot, column, and a crescent and star on top
  const X = 1.88, Z = 0.3, Y = 2.62, ARM = 0.86;
  k.node("stand", [X, 0.4, Z], () => {
    k.lathe([[0, 0], [0.62, 0], [0.68, 0.09], [0.62, 0.2], [0.34, 0.3], [0.2, 0.46], [0.15, 0.7], [0.14, 1.2], [0.24, 1.3], [0.24, 1.36], [0.14, 1.46], [0.12, 2.5], [0, 2.52]], BRASS, { at: [X, 0.4, Z], sides: 24, mat: "metal" });
    k.group({ at: [X, Y + 0.64, Z], rot: [0, 0, 0.6] }, () => {
      const moon = new THREE.Shape(); moon.absarc(0, 0, 0.42, 0.55, Math.PI * 2 - 0.55); moon.absarc(0.17, 0, 0.27, Math.PI * 2 - 0.85, 0.85, true);
      k.extrude(moon, 0.16, CREAM, { at: [0, 0, -0.08], bevel: 0.03, mat: "gloss" });
      k.extrude([...Array(10)].map((_, i) => { const r = i % 2 ? 0.08 : 0.19, a = i * Math.PI / 5; return [0.24 + Math.cos(a) * r, Math.sin(a) * r]; }), 0.12, CREAM, { at: [0, 0, -0.06], bevel: 0.02, mat: "gloss" });
    });
  });
  k.node("beam", [X, Y, Z], () => {
    k.tube([[X - ARM, Y, Z], [X - ARM * 0.5, Y + 0.1, Z], [X, Y + 0.14, Z], [X + ARM * 0.5, Y + 0.1, Z], [X + ARM, Y, Z]], 0.105, PALE, { sides: 8, seg: 16, mat: "metal" });
    k.cyl(0.24, 0.24, 0.36, BRASS, { at: [X, Y + 0.08, Z - 0.18], rot: [Math.PI / 2, 0, 0], mat: "metal" });
    for (const s of [-1, 1]) k.sphere(0.16, BRASS, { at: [X + s * ARM, Y, Z], detail: 12, mat: "metal" });
  });
  // a pan hangs from its end of the beam and carries something
  const pan = (name, s, load) => k.node(name, [X + s * ARM, Y, Z], () => k.group({ at: [X + s * ARM, Y, Z] }, () => {
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.52; k.tube([[0, 0, 0], [Math.cos(a) * 0.54, -1.12, Math.sin(a) * 0.54]], 0.032, PALE, { sides: 5, seg: 1 }); }
    k.lathe([[0, 0], [0.26, 0.02], [0.5, 0.13], [0.62, 0.3], [0.58, 0.32], [0.45, 0.19], [0.2, 0.1], [0, 0.09]], BRASS, { at: [0, -1.4, 0], sides: 24, mat: "metal" });
    k.group({ at: [0, -1.31, 0] }, load);
  }));
  pan("panL", -1, () => { for (let i = 0; i < 4; i++) k.cyl(0.33, 0.33, 0.15, i % 2 ? PALE : ARROW, { at: [(i % 2) * 0.06, i * 0.145, 0], r: 0.04, mat: "gloss" }); });
  pan("panR", 1, () => {
    const weight = (x, z, s) => k.lathe([[0, 0], [0.24, 0], [0.26, 0.03], [0.26, 0.3], [0.22, 0.35], [0.07, 0.38], [0.07, 0.44], [0.14, 0.5], [0.13, 0.57], [0, 0.6]], SILVER, { at: [x, 0, z], scale: s, sides: 16, mat: "metal" });
    weight(-0.14, 0, 1); weight(0.26, 0.1, 0.68);
  });

  ingot("barTop", -1.225, 1.42, GOLD, "24K", true);

  // the arrow: three links that turn on each other, so it can climb and dip like the chart
  const pts = [[-2.35, 2.78], [-0.95, 3.78], [0, 3.23], [1.7, 4.53]], z = -1.2;
  ["arrowA", "arrowB", "arrowC"].forEach((name, i) => {
    const [x, y] = pts[i], [u, v] = pts[i + 1], L = Math.hypot(u - x, v - y), d = 0.44 + i * 0.05;
    k.node(name, [x, y, z], () => k.group({ at: [x, y, z], rot: [0, 0, Math.atan2(v - y, u - x)] }, () => {
      k.box(L, 0.56, d, ARROW, { at: [L / 2, -0.28, 0], r: 0.1, seg: 2, mat: "gloss" });
      k.cyl(0.28, 0.28, d - 0.02, ARROW, { at: [0, 0, 0.01 - d / 2], rot: [Math.PI / 2, 0, 0], r: 0.08, mat: "gloss" });
      if (i === 2) k.extrude([[0, -0.86], [1.3, 0], [0, 0.86]], 0.58, ARROW, { at: [L - 0.2, 0, -0.29], bevel: 0.13, mat: "gloss" });
    }));
  });

  // the glint on the top bar
  const G = [-0.52, 2.46, 1.0];
  k.node("glint", G, () => {
    const s = new THREE.Shape(); s.moveTo(0, 0.5);
    for (const [cx, cy, x, y] of [[0.06, 0.06, 0.5, 0], [0.06, -0.06, 0, -0.5], [-0.06, -0.06, -0.5, 0], [-0.06, 0.06, 0, 0.5]]) s.quadraticCurveTo(cx, cy, x, y);
    k.extrude(s, 0.06, "#FFFDF0", { at: G, bevel: 0, curve: 5, mat: "glow" });
  });
}
