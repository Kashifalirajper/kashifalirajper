// Island Mart: the shop on its island, stocked and busy, with the corn island docked at its side.
// Modelled as the end of the story, only the gull still sits on the sign. src/stage/toys/island-mart.ts winds it back.
import * as THREE from "three";
import { rrect } from "./kit.mjs";

const SAND = "#FFF1CC", SHORE = "#F7BE78", GRASS = "#93DC38", DECK = ["#FFD59B", "#FBC582"], WOOD = "#CF7F3F", BARK = "#9A5530", TEAL = "#1FA79C", BOARD = "#0E7C71", RED = "#F93A28", CREAM = "#FFFBEF",
  GOLD = "#FFB515", NAVY = "#1F3154", PALM = "#1FA35A", LIME = "#93D836", CAN = "#E5392E", BLUE = "#2F86E0", ORANGE = "#FF7A1C";
const D = 0.8; // top of the deck
const FLAT = [-Math.PI / 2, 0, 0], FRONT = [Math.PI / 2, 0, 0];

/** Foam, sand and grass, one soft outline on the other. */
const island = (k, x, z, w, d) => {
  const slab = (grow, y, h, color, bevel) => {
    const s = new THREE.Shape(), n = 24;
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), r = 1 + 0.03 * Math.sin(a * 3 + 1) + 0.02 * Math.sin(a * 5); s[i ? "lineTo" : "moveTo"](Math.sign(c) * Math.abs(c) ** 0.5 * (w + grow) / 2 * r, Math.sign(q) * Math.abs(q) ** 0.5 * (d + grow) / 2 * r); }
    k.extrude(s, h, color, { at: [x, y, z], rot: FLAT, bevel });
  };
  slab(0.3, 0, 0.06, "#F2FDFF", 0); slab(0, 0.03, 0.56, SAND, 0.17); slab(-0.32, 0.5, 0.13, SHORE, 0); slab(-0.46, 0.44, 0.3, GRASS, 0.1);
};
/** A small block with a bevel, lighter than k.box. */
const block = (k, w, h, d, color, { r = 0.025, rot = [0, 0, 0], at, ...o }) => k.group({ at, rot }, () => k.extrude([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], h, color, { rot: FLAT, bevel: r, ...o }));
/** A thick folded leaf with a notched edge, growing along +x. */
const leaf = (k, L, W, rise, fall, color, o, n = 6) => {
  const ring = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, x = L * t * (1 - 0.12 * t * fall), y = rise * Math.sin(t * 1.9) - fall * t * t, w = W * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14)) * (i % 2 ? 1.14 : 0.86) + 0.01;
    return [[x, y, 0], [x - w * 0.2, y - w * 0.5, w], [x, y - 0.05 - w * 0.2, 0], [x - w * 0.2, y - w * 0.5, -w]];
  }), pos = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = ring[i][j], b = ring[i][(j + 1) % 4], c = ring[i + 1][j], d = ring[i + 1][(j + 1) % 4]; pos.push(...a, ...b, ...c, ...b, ...d, ...c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); k.add(g, color, o);
};
/** Palm: a fat stacked trunk that leans, and a big two-tone crown. */
const palm = (k, h, lean, size, n) => {
  const at = (t) => [lean * t * t, h * t, 0];
  for (let i = 0; i < n; i++) { const [x, y] = at(i / n), [X, Y] = at((i + 1) / n), q = 0.21 - i * 0.012; k.lathe([[q * 0.72, 0], [q, Y - y - 0.03], [q * 0.8, Y - y + 0.04], [0, Y - y + 0.04]], i % 2 ? "#B0633A" : "#C97845", { at: [x, y, 0], rot: [0, 0, -Math.atan2(X - x, Y - y)], sides: 9 }); }
  k.group({ at: at(1), rot: [0, -0.05, 0] }, () => {
    for (let i = 0; i < 8; i++) leaf(k, size * (i % 2 ? 0.88 : 1), size * 0.32, size * 0.34, size * (i % 2 ? 0.6 : 0.78), i % 2 ? LIME : PALM, { rot: [0, (i / 8) * Math.PI * 2, 0], at: [0, i % 2 ? 0.09 : 0, 0] }, 5);
    k.sphere(0.15, BARK, { at: [0.1, -0.1, 0.16], detail: 5 }); // coconut
  });
};
/** Low green bush with fruit. */
const bush = (k, at, s, fruit) => k.group({ at, scale: s }, () => {
  for (let i = 0; i < 4; i++) leaf(k, 0.44, 0.17, 0.24, 0.16, i % 2 ? LIME : PALM, { rot: [0, 0.6 + i * 1.571, 0] }, 3);
  for (const a of [0.7, 2.5, 4.4]) k.sphere(0.08, fruit, { at: [Math.cos(a) * 0.14, 0.17, Math.sin(a) * 0.14], detail: 6, mat: "gloss" });
});
/** One of the game's people: big head, big cap, tiny body. Feet at the origin, facing +z, 1.6 high. An arm is [forward, outward], 0 is straight up. */
const person = (k, { skin, hair, cap, dot, shirt, arms, apron }) => {
  for (const s of [-1, 1]) {
    const [rx, rz] = arms[s < 0 ? 0 : 1];
    k.sphere(0.14, NAVY, { at: [s * 0.13, 0.09, 0.05], squash: [0.95, 0.72, 1.3], detail: 7 });
    k.group({ at: [s * 0.22, 0.58, 0], rot: [rx, 0, -s * rz] }, () => { k.lathe([[0.08, 0], [0.105, 0.12], [0.1, 0.26], [0, 0.27]], shirt, { sides: 8 }); k.sphere(0.11, skin, { at: [0, 0.34, 0], detail: 7 }); });
    k.sphere(0.055, "#1B1420", { at: [s * 0.16, 0.93, 0.385], squash: [1, 1.35, 0.5], detail: 7, mat: "gloss" });
    k.sphere(0.02, "#FFFFFF", { at: [s * 0.16 - 0.015, 0.965, 0.412], detail: 4, mat: "gloss" });
    k.sphere(0.065, "#FF7F6B", { at: [s * 0.26, 0.81, 0.33], squash: [1, 0.65, 0.35], rot: [0, s * 0.6, 0], detail: 6 });
    k.sphere(0.09, skin, { at: [s * 0.43, 0.9, 0], squash: [0.6, 1, 0.9], detail: 6 });
  }
  k.lathe([[0.22, 0], [0.22, 0.24]], NAVY, { at: [0, 0.1, 0], sides: 10 });
  k.lathe([[0, 0], [0.27, 0.02], [0.29, 0.1], [0.26, 0.28], [0.16, 0.42]], shirt, { at: [0, 0.24, 0], sides: 14, scale: [1, 1, 0.86] });
  if (apron) k.extrude(rrect(0.42, 0.42, 0.08), 0.1, apron, { at: [0, 0.42, 0.2], rot: [-0.12, 0, 0], curve: 2 });
  k.sphere(0.44, skin, { at: [0, 0.94, 0], squash: [1, 0.86, 0.94], detail: 16 });
  k.sphere(0.45, hair, { at: [0, 1.0, -0.07], squash: [1, 0.86, 0.92], detail: 12 });
  k.torus(0.075, 0.018, "#5A2418", { at: [0, 0.83, 0.39], arc: Math.PI, rot: [0.25, 0, Math.PI], sides: 4, seg: 7 });
  // the cap: a big puffed crown, a brim, a button and a badge
  k.group({ at: [0, 1.17, -0.02], rot: [-0.1, 0, 0] }, () => {
    k.lathe([[0.4, -0.05], [0.52, 0.03], [0.54, 0.14], [0.48, 0.28], [0.33, 0.41], [0.15, 0.46], [0, 0.465]], cap, { sides: 18, mat: "gloss" });
    k.sphere(0.38, cap, { at: [0, 0.01, 0.36], squash: [1.08, 0.17, 0.82], rot: [0.16, 0, 0], detail: 12, mat: "gloss" });
    k.sphere(0.08, dot, { at: [0, 0.46, 0], squash: [1, 0.6, 1], detail: 7, mat: "gloss" });
    k.group({ at: [0, 0.18, 0.54], rot: [Math.PI / 2 - 0.25, 0, 0] }, () => { k.lathe([[0.12, 0], [0.115, 0.05], [0, 0.05]], "#FFFFFF", { sides: 11 }); k.lathe([[0.065, 0.04], [0.06, 0.075], [0, 0.075]], dot, { sides: 8 }); });
  });
};
/** Red can with its white ring, centred on the origin. */
const can = (k, r, h, at = [0, 0, 0]) => k.group({ at: [at[0], at[1] - h / 2, at[2]] }, () => {
  k.lathe([[0, 0], [r, 0], [r + 0.015, 0.04], [r + 0.015, h - 0.03], [r, h], [r * 0.84, h], [r * 0.82, h - 0.04]], "#FFFFFF", { sides: 11, mat: "gloss" });
  k.lathe([[r, 0.055], [r + 0.028, 0.065], [r + 0.028, h - 0.075], [r, h - 0.065]], CAN, { sides: 11, mat: "gloss" });
  k.lathe([[r * 0.86, 0], [0, 0.001]], "#A9BCC2", { at: [0, h - 0.035, 0], sides: 10 });
  k.torus(r * 0.4, r * 0.14, "#FFFFFF", { at: [0, h * 0.5, r + 0.025], sides: 4, seg: 9 });
});
const coin = (k, o) => k.lathe([[0, -0.045], [0.17, -0.045], [0.21, 0], [0.17, 0.045], [0.13, 0.04], [0.12, 0.02], [0, 0.02]], "#FFC01F", { sides: 14, mat: "gloss", ...o });

const S = -0.65, H = 1.66; // middle of the shop, and half its width
export default function islandMart(k) {
  k.nodes.get("static").reach = 1.1; // keeps the sand sunny
  // the island and its deck
  island(k, -0.6, -0.15, 4.5, 3.55);
  for (let i = 0; i < 6; i++) k.box(3.75, 0.16, 0.465, DECK[i % 2], { at: [S, D - 0.16, -1.47 + i * 0.45], r: 0.03, edge: 4 });
  // the jetty: runs out from the front left corner
  k.group({ at: [-1.72, 0, 1.2], rot: [0, -0.35, 0] }, () => {
    for (let i = 0; i < 4; i++) block(k, 1.12, 0.14, 0.33, i % 2 ? "#DD8F4E" : "#F0A862", { at: [0, 0.6, 0.16 + i * 0.34], r: 0.03 });
    for (const s of [-1, 1]) for (const z of [0.45, 1.25]) { k.lathe([[0.11, 0], [0.11, 0.94], [0.08, 0.98], [0, 0.98]], BARK, { at: [s * 0.56, 0, z], sides: 7 }); k.lathe([[0.1, 0], [0.135, 0.03], [0.135, 0.11], [0.1, 0.14]], CREAM, { at: [s * 0.56, 0.74, z], sides: 7 }); }
  });
  // fence
  for (let i = 0; i < 3; i++) { block(k, 0.14, 0.5, 0.14, WOOD, { at: [-0.92 + i * 0.46, D - 0.1, 1.12] }); block(k, 0.2, 0.1, 0.2, "#FFFFFF", { at: [-0.92 + i * 0.46, D + 0.36, 1.12] }); }
  for (const y of [0.08, 0.24]) block(k, 0.92, 0.08, 0.06, "#E3954F", { at: [-0.46, D + y, 1.12], r: 0.02 });
  bush(k, [-0.45, 0.72, 1.36], 1, RED); bush(k, [0.8, 0.72, 1.3], 1, GOLD); bush(k, [-2.55, 0.72, 0.5], 1, ORANGE);
  for (const [x, z, r] of [[0.16, 1.55, 0.18], [0.4, 1.56, 0.12], [-2.72, -0.2, 0.18]]) k.sphere(r, "#8FA1AE", { at: [x, 0.58, z], squash: [1.15, 0.8, 1], detail: 7 });
  // buoy, bobbing in front
  k.group({ at: [0.62, 0, 1.98], rot: [0.08, 0, -0.1] }, () => { k.lathe([[0.3, 0.02], [0.3, 0.05], [0, 0.05]], "#F2FDFF", { sides: 12 }); for (const [a, b, y, h, c] of [[0.2, 0.18, 0.02, 0.16, RED], [0.18, 0.13, 0.18, 0.15, "#FFFFFF"], [0.13, 0, 0.33, 0.16, RED]]) k.lathe([[a, y], [b, y + h]], c, { sides: 10, mat: "gloss" }); });
  // till: teal counter, gold ring, register, one pile of coins
  k.group({ at: [0.5, D, 0.42] }, () => {
    k.box(1.1, 0.62, 0.62, TEAL, { r: 0.06, seg: 1 });
    block(k, 1.18, 0.1, 0.7, CREAM, { at: [0, 0, 0] });
    k.box(1.3, 0.15, 0.78, CREAM, { at: [0, 0.57, 0], r: 0.06, seg: 1 });
    k.torus(0.15, 0.05, GOLD, { at: [0, 0.34, 0.31], sides: 6, seg: 14, mat: "gloss" });
    k.group({ at: [-0.42, 0.7, 0.04], scale: 0.86 }, () => {
      block(k, 0.5, 0.18, 0.5, NAVY, { at: [0, 0, 0.03], r: 0.04, mat: "gloss" });
      block(k, 0.5, 0.42, 0.14, "#3B4669", { at: [0, 0.12, -0.08], rot: [-0.25, 0, 0], r: 0.04, mat: "gloss" });
      block(k, 0.38, 0.27, 0.04, "#6FF0B0", { at: [0, 0.205, 0], rot: [-0.25, 0, 0], r: 0.01, mat: "glow" });
      for (let i = 0; i < 3; i++) block(k, 0.09, 0.04, 0.07, "#FFFFFF", { at: [-0.13 + i * 0.13, 0.17, 0.19], r: 0.01 });
    });
    coin(k, { at: [0.42, 0.76, 0.05] }); coin(k, { at: [0.45, 0.85, 0.05] });
  });

  block(k, 0.8, 0.3, 0.5, WOOD, { at: [0.5, D - 0.02, -0.3] }); // the crate he stands on

  // the shop: teal walls, posts, and the empty shelf
  k.node("shop", [S, D, -1.2], () => {
    k.box(H * 2 + 0.16, 2.95, 0.16, TEAL, { at: [S, D - 0.04, -1.62], r: 0.04, seg: 1, edge: 1.6 });
    for (const s of [-1, 1]) { k.box(0.16, 2.8, 0.95, TEAL, { at: [S + s * H, D - 0.04, -1.2], r: 0.04, seg: 1, edge: 1.5 }); block(k, 0.2, 2.52, 0.2, WOOD, { at: [S + s * 1.8, D - 0.04, 0.02], r: 0.04 }); block(k, 0.3, 0.28, 0.3, CREAM, { at: [S + s * 1.8, D - 0.04, 0.02], r: 0.04 }); }
    // shelf: three steps, the lower the further out
    k.group({ at: [-1.14, D, -1.12] }, () => {
      for (const s of [-1, 1]) block(k, 0.13, 1.72, 0.72, WOOD, { at: [s * 0.98, -0.03, 0], r: 0.03 });
      k.box(1.94, 1.64, 0.1, "#FFFFFF", { at: [0, 0, -0.3], r: 0.03 });
      for (let i = 0; i < 3; i++) { block(k, 1.9, 0.08, 0.66 - i * 0.12, CREAM, { at: [0, 0.08 + i * 0.5, 0.06 - i * 0.06], r: 0.015 }); block(k, 1.92, 0.12, 0.06, RED, { at: [0, 0.05 + i * 0.5, 0.4 - i * 0.12], r: 0.015, mat: "gloss" }); }
    });
  });
  // palm behind the shop
  k.node("palmL", [-2.05, 0.6, -1.88], () => k.group({ at: [-2.05, 0.6, -1.88] }, () => palm(k, 3.95, -0.5, 1.22, 4)));

  // the awning: nine puffed stripes, each ending in a scallop
  const A = [S, 3.86, -1.7], W = 0.43;
  k.node("awning", A, () => {
    const side = new THREE.Shape(); side.moveTo(-0.02, 0.1); side.quadraticCurveTo(-1.1, 0.06, -1.98, -0.52); side.quadraticCurveTo(-2.12, -0.66, -1.98, -0.76); side.lineTo(-1.86, -0.72); side.lineTo(-1.0, -0.26); side.lineTo(0.06, -0.14); side.closePath();
    const flap = new THREE.Shape(); flap.moveTo(-W / 2, 0); flap.lineTo(-W / 2, -0.2); flap.absarc(0, -0.2, W / 2, Math.PI, Math.PI * 2, false); flap.lineTo(W / 2, 0); flap.closePath();
    for (let i = 0; i < 9; i++) {
      const x = A[0] + (i - 4) * W, color = i % 2 ? "#FFFFFF" : RED;
      k.extrude(side, W, color, { at: [x - W / 2, A[1], A[2]], rot: [0, Math.PI / 2, 0], bevel: 0.06, curve: 3, mat: "gloss" });
      k.extrude(flap, 0.16, color, { at: [x, A[1] - 0.6, A[2] + 1.88], bevel: 0.05, curve: 3, mat: "gloss" });
    }
  }, { reach: 1 });
  // MART, on its dark teal board
  const M = [S, 3.26, 0.04];
  k.node("sign", M, () => k.group({ at: M, rot: [-0.16, 0, 0.03] }, () => {
    k.box(2.72, 1.04, 0.2, BARK, { r: 0.08, seg: 1, edge: 3 });
    k.box(2.56, 0.88, 0.2, BOARD, { at: [0, 0.08, 0.05], r: 0.07, seg: 1, edge: 3, mat: "gloss" });
    k.text("MART", 0.78, 0.13, "#FFFFFF", { at: [0.07, 0.235, 0.13], bevel: 0.035, track: 0.03, curve: 1, mat: "gloss" });
    for (const s of [-1, 1]) k.sphere(0.055, GOLD, { at: [s * 1.18, 0.52, 0.25], squash: [1, 1, 0.5], detail: 6, mat: "gloss" });
  }), { reach: 0.6 });

  // the goods, one node per shelf row: bread at the bottom, milk, cans on top
  const row = (name, i, fn) => { const at = [-1.14, D + 0.16 + i * 0.5, -0.96 - i * 0.08]; k.node(name, at, () => k.group({ at }, fn)); };
  row("bread", 0, () => { for (let i = 0; i < 4; i++) block(k, 0.4, 0.3 + (i % 2) * 0.05, 0.36, i % 2 ? "#FFC54D" : "#FFA928", { at: [-0.66 + i * 0.44, 0, 0], r: 0.09 }); });
  row("milk", 1, () => { for (let i = 0; i < 4; i++) k.group({ at: [-0.66 + i * 0.44, 0, 0] }, () => { k.lathe([[0, 0], [0.15, 0], [0.15, 0.24], [0.08, 0.33], [0.08, 0.36]], BLUE, { sides: 9, mat: "gloss" }); k.lathe([[0.15, 0.05], [0.165, 0.06], [0.165, 0.17], [0.15, 0.18]], "#FFFFFF", { sides: 9 }); k.lathe([[0.1, 0.33], [0.1, 0.43], [0, 0.44]], "#FFFFFF", { sides: 7 }); }); });
  row("cans", 2, () => { for (let i = 0; i < 4; i++) if (i !== 2) can(k, 0.16, 0.36, [-0.66 + i * 0.44, 0.18, 0]); });

  // the second island: a corn field, a palm, and a plank to land on
  const X = 2.33, Z = 0.3;
  k.node("corn", [X, 0, Z], () => {
    island(k, X, Z, 1.75, 2.5);
    block(k, 0.7, 0.1, 0.6, "#F0A862", { at: [1.42, 0.75, -0.35] });
    k.group({ at: [X, 0.72, Z + 0.28] }, () => {
      k.box(1.14, 0.12, 1.36, "#A5623A", { at: [0, -0.05, 0], r: 0.05 });
      for (const [x, y, z] of [[-0.3, 0.1, -0.42], [0.3, 0, -0.42], [0, 0.06, 0], [-0.3, 0, 0.42], [0.3, 0.08, 0.42]]) k.group({ at: [x, y, z], rot: [0, 0.5, 0] }, () => {
        k.lathe([[0.09, 0], [0.06, 0.4]], PALM, { sides: 6 });
        for (let j = 0; j < 2; j++) leaf(k, 0.42, 0.15, 0.46, 0.12, j % 2 ? LIME : PALM, { at: [0, 0.18, 0], rot: [0, j * 3.14, 0] }, 3);
        k.lathe([[0.02, 0], [0.16, 0.06], [0.2, 0.2], [0.18, 0.42], [0.1, 0.58], [0, 0.64]], "#FFE12E", { at: [0, 0.34, 0], sides: 8, mat: "gloss" });
      });
    });
    k.group({ at: [X + 0.12, 0.62, Z - 0.78] }, () => palm(k, 2.0, 0.25, 0.88, 3));
  }, { reach: 0.9 });

  // the shopkeeper behind his till, one arm up
  const P = [0.48, D + 0.26, -0.3];
  k.node("keeper", P, () => k.group({ at: P, rot: [0, 0.3, 0] }, () => person(k, { skin: "#FFD3AC", hair: "#5A2C1A", cap: "#FFCB2E", dot: TEAL, shirt: "#23B3A7", apron: "#FFA21F", arms: [[0.2, 1.0], [0.2, 2.4]] })), { reach: 0.5 });
  // a customer, arms out for his shopping
  const Q = [-1.88, D, 0.72];
  k.node("customer", Q, () => k.group({ at: Q }, () => person(k, { skin: "#C07A4C", hair: "#33201C", cap: "#4C6BF0", dot: RED, shirt: "#FFFFFF", arms: [[1.85, -0.3], [1.85, -0.3]] })), { occlude: false });
  // the can he came for
  const G = [Q[0], D + 0.52, Q[2] + 0.47];
  k.node("can", G, () => can(k, 0.18, 0.42, G), { occlude: false });
  // coins, bursting out of the till
  const T = [0.55, D + 0.85, 0.42];
  k.node("coins", T, () => { for (const [x, y, z, a, b] of [[-0.72, 0.3, 0.1, 0.3, 0.6], [-0.56, 0.86, 0, 0.2, 0.3], [0.02, 1.2, 0.1, -0.3, -0.1], [0.56, 0.86, 0, 0.2, -0.3], [0.66, 0.3, 0.1, 0.3, -0.6]]) coin(k, { at: [T[0] + x, T[1] + y, T[2] + z], rot: [Math.PI / 2 + a, 0, b] }); }, { occlude: false });

  // the gull on the sign, who runs the place
  const B = [S + 0.75, 4.27, -0.12];
  k.node("gull", B, () => k.group({ at: B, rot: [0, 0.25, 0], scale: 1.15 }, () => {
    for (const s of [-1, 1]) {
      k.lathe([[0.035, 0], [0.035, 0.12]], ORANGE, { at: [s * 0.1, -0.05, 0], sides: 5 });
      k.sphere(0.043, NAVY, { at: [s * 0.13, 0.53, 0.25], squash: [1, 1.3, 0.6], detail: 7, mat: "gloss" });
      k.group({ at: [s * 0.27, 0.34, -0.02], rot: [0.15, 0, s * 0.45] }, () => { k.sphere(0.21, "#A9C3D2", { at: [0, -0.1, -0.02], squash: [0.36, 1.05, 0.75], detail: 9 }); k.sphere(0.08, ORANGE, { at: [0, -0.3, -0.03], squash: [0.55, 1, 1], detail: 6 }); });
    }
    k.lathe([[0, 0], [0.18, 0.02], [0.28, 0.13], [0.3, 0.28], [0.27, 0.46], [0.2, 0.64], [0.1, 0.73], [0, 0.75]], "#FFFFFF", { sides: 16 });
    k.torus(0.268, 0.06, ORANGE, { at: [0, 0.36, 0], rot: FRONT, sides: 5, seg: 16 });
    k.lathe([[0.09, 0], [0.08, 0.08], [0, 0.25]], ORANGE, { at: [0, 0.46, 0.23], rot: [Math.PI / 2 + 0.1, 0, 0], sides: 8, mat: "gloss" });
    k.sphere(0.12, "#FFFFFF", { at: [0, 0.16, -0.3], squash: [0.8, 0.45, 1.5], rot: [0.35, 0, 0], detail: 7 });
  }), { occlude: false });
}
