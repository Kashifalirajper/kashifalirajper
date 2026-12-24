// ODDCITY: a corner of the crooked city on the game's own podium. City Hall is a jack-in-the-box with the secret inside.
// Modelled as a round ends: everybody awake, the secret out, the crown on top. src/stage/toys/oddcity.ts winds it back.
import * as THREE from "three";
import { rrect } from "./kit.mjs";

const NAVY = "#1B1740", ROAD = "#625D82", TEAL = "#1FE0C8", TEAL_DEEP = "#0FA897", GOLD = "#FFC22E", PINK = "#FF7FB2", CREAM = "#FFF0CF", SAND = "#F7DDAE", GLASS = "#34346E", LIT = "#FFE07A", WHITE = "#FFFFFF", INK = "#1A1428", VIOLET = "#6A3FE0";
const SKIN = "#B2734C", HAIR = "#F6C544", HOODIE = "#C3CBE0", DENIM = "#39406E";
const TOP = 0.56, PAVE = 0.68; // height of the road and of the pavement
/** The crown from the game's icon, flat. */
const badge = (s) => [[-0.5, 0], [0.5, 0], [0.56, 0.62], [0.27, 0.32], [0, 0.8], [-0.27, 0.32], [-0.56, 0.62]].map(([x, y]) => [x * s, y * s]);

export default function oddcity(k) {
  /** A plain thin box around its own middle, for the small stuff inside window frames. */
  const slab = (w, h, d, color, o) => k.add(new THREE.BoxGeometry(w, h, d), color, o);
  /** A flat card facing forward. */
  const card = (w, h, color, o) => k.add(new THREE.PlaneGeometry(w, h), color, o);

  /** A button: half a ball, facing forward and turned `yaw` to the side. */
  const dot = (size, color, at, yaw = 0, o = {}) => k.lathe([[size, 0], [size * 0.75, size * 0.5], [0, size * 0.72]], color, { at, rot: [Math.PI / 2, yaw, 0, "YXZ"], sides: 9, ...o });

  k.nodes.get("static").reach = 0.8; // most of what stands here moves, so it leaves only a small shadow behind
  // podium: gold foot, navy drum, teal rim, road on top
  const RX = 2.86, RZ = 2.06, oval = { scale: [RX, 1, RZ], sides: 44 };
  k.lathe([[1, 0], [1.02, 0.04], [1.02, 0.1], [0.96, 0.14]], GOLD, { ...oval, mat: "gloss" });
  k.lathe([[0.95, 0.1], [0.95, 0.46]], NAVY, oval);
  k.lathe([[0.95, 0.45], [1.01, 0.47], [1.02, 0.55], [0.98, 0.59], [0.95, 0.56]], TEAL, { ...oval, mat: "gloss" });
  k.lathe([[0.96, TOP], [0.7, TOP], [0, TOP]], ROAD, oval);
  // the name round the drum
  let a = -0.1;
  for (const [i, c] of [..."ODDCITY"].entries()) {
    const half = [0.15, 0.145, 0.145, 0.14, 0.075, 0.125, 0.135][i] / 2.62; a += half;
    k.text(c, 0.43, 0.06, i < 3 ? TEAL : WHITE, { at: [Math.sin(a) * RX * 0.945, 0.145, Math.cos(a) * RZ * 0.945], rot: [0, Math.atan2(Math.sin(a) * RZ, Math.cos(a) * RX), 0], bevel: 0, curve: 1 });
    a += half + 0.012;
  }
  // zebra crossing and lane dashes
  for (let i = 0; i < 4; i++) slab(0.9, 0.03, 0.14, WHITE, { at: [0.75, TOP, 1.05 + i * 0.235] });
  for (const b of [-0.95, -0.62, -0.3, 0.02]) slab(0.36, 0.03, 0.08, "#FFD95E", { at: [Math.sin(b) * 2.5, TOP, -0.2 + Math.cos(b) * 1.62], rot: [0, b * 0.8, 0] });
  // pavement with a fat kerb
  const yard = { scale: [2.62, 1, 1.5], at: [0, 0, -0.5], sides: 36 };
  k.lathe([[1, TOP - 0.05], [1, PAVE - 0.04], [0.98, PAVE], [0.94, PAVE]], WHITE, yard);
  k.lathe([[0.95, PAVE], [0.6, PAVE + 0.005], [0, PAVE + 0.005]], SAND, yard);
  // hydrant
  k.group({ at: [-0.98, PAVE - 0.02, 0.62] }, () => { k.lathe([[0.13, 0], [0.13, 0.05], [0.09, 0.07], [0.09, 0.26], [0.12, 0.28], [0.11, 0.35], [0.05, 0.41], [0, 0.42]], "#FF4B4B", { sides: 9, mat: "gloss" }); slab(0.27, 0.09, 0.09, "#FF4B4B", { at: [0, 0.2, 0], mat: "gloss" }); });

  // the secret: a question mark on a spring
  const HALL = [0.02, PAVE - 0.02, -0.42], ROOF = [HALL[0], HALL[1] + 2.0, HALL[2]];
  k.node("secret", ROOF, () => k.group({ at: ROOF }, () => {
    k.tube(Array.from({ length: 30 }, (_, i) => [Math.cos(i * 1.05) * 0.15, -0.2 + i * 0.03, Math.sin(i * 1.05) * 0.15]), 0.035, "#C9CEE6", { sides: 3, seg: 40, mat: "metal" });
    k.sphere(0.23, TEAL, { at: [0, 0.2, 0], squash: [1, 0.92, 1], detail: 12, mat: "gloss" });
    const hook = [[0, 0.66, 0], [0.02, 0.86, 0], [0.28, 1.06, 0], [0.42, 1.32, 0], [0.26, 1.62, 0], [-0.04, 1.7, 0], [-0.32, 1.56, 0], [-0.42, 1.3, 0]];
    k.tube(hook, 0.22, TEAL, { sides: 12, seg: 22, mat: "gloss" });
    for (const at of [hook[0], hook[7]]) k.sphere(0.22, TEAL, { at, detail: 11, mat: "gloss" });
    k.tube([[-0.3, 1.62, 0.195], [-0.1, 1.75, 0.195], [0.1, 1.76, 0.195]], 0.035, "#C9FFF6", { sides: 5, seg: 6 });
  }));

  /** A building or its lights: `fn` models it straight, then it is bent like warm clay. */
  const bent = (name, at, yaw, bend, fn) => k.node(name, at, () => {
    k.group({ at, rot: [0, yaw, 0] }, fn);
    const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(...at), back = m.clone().invert(), v = new THREE.Vector3();
    for (const { geo: { attributes: { position: p } } } of k.nodes.get(name).parts) for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(back);
      const h = v.y / 3, w = 0.88 + 0.24 * h * h;
      v.set(v.x * w + bend * h * h, v.y, v.z * w).applyMatrix4(m); p.setXYZ(i, v.x, v.y, v.z);
    }
  }, { occlude: !name.startsWith("lights") });
  /** A window with a cross in it, or a lit one. `side` turns it to another wall. */
  const pane = (x, y, z, { side = 0, on = false } = {}) => k.group({ at: [x, y, z], rot: [0, side, 0] }, () => {
    slab(0.5, 0.56, 0.1, WHITE); card(0.36, 0.42, on ? LIT : GLASS, { at: [0, 0, 0.07], mat: on ? "glow" : "clay" });
    card(0.045, 0.42, WHITE, { at: [0, 0, 0.115] }); card(0.36, 0.045, WHITE, { at: [0, 0, 0.115] }); slab(0.56, 0.07, 0.18, WHITE, { at: [0, -0.26, 0.02] });
  });
  const lit = (x, y, z, w = 0.26, h = 0.34) => card(w, h, LIT, { at: [x, y, z + 0.092], mat: "glow" });
  // The big top windows are eyes in thick spectacles. What lights up is wider than the hole, so it can slide left and right behind the rim.
  const EW = 0.25, EH = 0.3;
  const socket = (x, y, z, brow, rim, color) => k.group({ at: [x, y, z] }, () => {
    k.add(new THREE.ShapeGeometry(rrect(EW * 2, EH * 2, 0.12), 2), GLASS, { at: [0, 0, 0.045] });
    k.tube(Array.from({ length: 12 }, (_, i) => { const b = (i / 12) * Math.PI * 2, c = Math.cos(b), s = Math.sin(b), l = (c ** 4 + s ** 4) ** -0.25; return [c * l * EW, s * l * EH, 0.075]; }), 0.078, rim, { closed: true, sides: 6, seg: 20, mat: "gloss" });
    k.box(EW * 2 + 0.2, 0.13, 0.26, color, { at: [0, EH + 0.08, 0.03], rot: [0, 0, brow], r: 0.05 });
  });
  const eye = (x, y, z, big = 1) => k.group({ at: [x, y, z] }, () => {
    k.add(new THREE.ShapeGeometry(rrect(EW * 2 + 0.04, EH * 2 + 0.04, 0.2), 2), "#FFFBEA", { at: [0, 0, 0.075], mat: "glow" });
    k.sphere(0.17 * big, INK, { at: [0, 0, 0.09], squash: [0.92, 1.1, 0.22], detail: 12 });
    k.sphere(0.055, WHITE, { at: [-0.055, 0.075, 0.12], squash: [1, 1, 0.35], detail: 6, mat: "glow" });
  });
  /** A striped shop awning with a scalloped hem. */
  const awning = (w, y, z, c) => { for (let i = 0; i < 5; i++) k.group({ at: [(i - 2) * (w / 5), y, z] }, () => { slab(w / 5, 0.09, 0.44, i % 2 ? WHITE : c, { at: [0, 0.03, 0.16], rot: [0.5, 0, 0] }); dot(w / 10, i % 2 ? WHITE : c, [0, -0.06, 0.32]); }); };

  // City Hall: columns, big doors, and a hole in the roof
  bent("hall", HALL, 0, 0, () => {
    k.box(1.66, 1.98, 1.24, "#FFD27A", { r: 0.1, edge: 0.9 });
    k.box(1.86, 0.17, 1.42, WHITE, { at: [0, 1.86, 0], r: 0.07 });
    k.lathe([[0.62, 0], [0.58, 0.1], [0.46, 0.11]], TEAL_DEEP, { at: [0, 2.01, 0], sides: 20 }); k.lathe([[0.47, 0], [0, 0]], INK, { at: [0, 2.115, 0], sides: 20 });
    // porch
    k.box(1.72, 0.12, 0.5, WHITE, { at: [0, 0, 0.74], r: 0.04, edge: 2 }); k.box(1.76, 0.18, 0.44, WHITE, { at: [0, 0.94, 0.72], r: 0.05, edge: 2 });
    for (const x of [-0.72, -0.34, 0.34, 0.72]) k.lathe([[0.11, 0.1], [0.11, 0.17], [0.085, 0.2], [0.08, 0.86], [0.11, 0.9], [0.11, 0.96]], WHITE, { at: [x, 0, 0.82], sides: 9 });
    slab(0.44, 0.78, 0.1, TEAL_DEEP, { at: [0, 0.48, 0.6] }); slab(0.025, 0.7, 0.03, NAVY, { at: [0, 0.46, 0.66] });
    for (const s of [-1, 1]) dot(0.04, GOLD, [s * 0.075, 0.47, 0.645]);
    socket(-0.37, 1.44, 0.6, 0.16, TEAL_DEEP, WHITE); socket(0.37, 1.44, 0.6, -0.16, TEAL_DEEP, WHITE);
    pane(0.82, 1.38, 0, { side: Math.PI / 2, on: true }); pane(0.82, 0.55, 0, { side: Math.PI / 2 });
  });

  // the tall orange one, with a water tank for a hat
  const TOWER = [-1.62, PAVE - 0.02, -0.64], SHOP = [1.68, PAVE - 0.02, -0.6];
  bent("tower", TOWER, -0.12, -0.55, () => {
    k.box(1.4, 3.0, 1.24, "#FF9A1F", { r: 0.16, edge: 0.9 });
    k.box(1.5, 0.2, 1.34, SAND, { r: 0.06, edge: 2 }); k.box(1.52, 0.1, 1.36, CREAM, { at: [0, 1.88, 0], r: 0.04, edge: 2 }); k.box(1.62, 0.2, 1.46, CREAM, { at: [0, 2.9, 0], r: 0.08 });
    slab(0.42, 0.74, 0.1, NAVY, { at: [-0.32, 0.48, 0.6] }); dot(0.04, GOLD, [-0.19, 0.46, 0.635]); slab(0.54, 0.54, 0.1, GLASS, { at: [0.32, 0.52, 0.6] });
    awning(1.36, 1.02, 0.62, VIOLET);
    for (const x of [-0.34, 0.34]) pane(x, 1.52, 0.6);
    socket(-0.35, 2.38, 0.6, -0.04, INK, CREAM); socket(0.35, 2.38, 0.6, -0.3, INK, CREAM);
    pane(-0.69, 0.7, 0, { side: -Math.PI / 2, on: true }); pane(-0.69, 1.52, 0, { side: -Math.PI / 2 }); pane(-0.69, 2.38, 0, { side: -Math.PI / 2, on: true }); pane(0.69, 2.4, 0, { side: Math.PI / 2, on: true });
    // tank
    for (const x of [-0.2, 0.2]) for (const z of [-0.2, 0.2]) slab(0.07, 0.26, 0.07, INK, { at: [x, 3.18, z] });
    k.lathe([[0, 0], [0.33, 0], [0.37, 0.5]], "#B9743F", { at: [0, 3.26, 0], sides: 12 }); k.torus(0.355, 0.03, INK, { at: [0, 3.5, 0], rot: [Math.PI / 2, 0, 0], sides: 4, seg: 14 }); k.lathe([[0.37, 0.02], [0.45, 0], [0, 0.3]], "#7A4526", { at: [0, 3.74, 0], sides: 12 });
  });

  // the lilac ice cream shop
  bent("shop", SHOP, 0.14, 0.42, () => {
    k.box(1.44, 2.3, 1.24, "#B097FF", { r: 0.12, edge: 0.9 });
    k.box(1.54, 0.2, 1.34, "#7C5BE0", { r: 0.06, edge: 2 }); k.box(1.64, 0.2, 1.44, WHITE, { at: [0, 2.2, 0], r: 0.08 });
    slab(0.4, 0.76, 0.1, "#5BD5F0", { at: [0.38, 0.49, 0.6] }); slab(0.66, 0.54, 0.1, GLASS, { at: [-0.26, 0.52, 0.6] });
    awning(1.42, 0.98, 0.62, "#FF5C9C");
    socket(-0.36, 1.62, 0.6, -0.26, "#FF5C9C", WHITE); socket(0.36, 1.62, 0.6, 0.26, "#FF5C9C", WHITE);
    pane(0.71, 0.6, 0, { side: Math.PI / 2 }); pane(0.71, 1.55, 0, { side: Math.PI / 2, on: true });
    // the cone on the roof
    k.group({ at: [0, 2.34, 0], rot: [0, 0, -0.1] }, () => {
      k.lathe([[0.1, 0], [0.27, 0.56]], "#E8A24B", { sides: 12 }); k.torus(0.26, 0.055, "#D98A35", { at: [0, 0.56, 0], rot: [Math.PI / 2, 0, 0], sides: 4, seg: 12 });
      k.sphere(0.36, PINK, { at: [0, 0.78, 0], squash: [1, 0.92, 1], detail: 13 }); k.sphere(0.25, CREAM, { at: [0.03, 1.12, 0], detail: 11 }); k.sphere(0.1, "#FF3B5C", { at: [0.05, 1.39, 0], detail: 8, mat: "gloss" });
    });
  });

  // round tree in its planter
  const TREE = [-2.28, PAVE - 0.05, 0.16];
  k.node("tree", TREE, () => k.group({ at: TREE }, () => {
    k.lathe([[0.27, 0], [0.32, 0.22], [0.28, 0.27], [0, 0.24]], CREAM, { sides: 14 }); k.lathe([[0.11, 0.2], [0.07, 0.95]], "#A9643A", { sides: 7 });
    for (const [x, y, z, r] of [[0, 1.2, 0, 0.46], [0.28, 1.0, 0.12, 0.32], [-0.28, 1.0, 0.1, 0.33], [0.02, 1.05, -0.25, 0.32]]) k.sphere(r, "#8BDB3A", { at: [x, y, z], squash: [1, 0.9, 1], detail: r > 0.4 ? 12 : 10 });
    for (const [x, z, c] of [[0.2, 0.14, PINK], [-0.05, 0.24, WHITE], [-0.22, 0.08, GOLD]]) k.sphere(0.07, c, { at: [x, 0.28, z], detail: 6 });
  }), { occlude: false });

  // street lamp with the city's banner
  const LAMP = [2.5, PAVE - 0.1, -0.16];
  k.node("lamp", LAMP, () => k.group({ at: LAMP }, () => {
    k.lathe([[0.17, 0], [0.17, 0.08], [0.1, 0.32], [0.065, 0.36], [0.055, 2.78], [0, 2.8]], INK, { sides: 8 });
    k.tube([[0, 2.7, 0], [0.1, 2.84, 0], [0.3, 2.84, 0]], 0.045, INK, { sides: 5, seg: 6 });
    k.sphere(0.24, "#FFE9A3", { at: [0.32, 3.02, 0], detail: 12, mat: "glow" }); k.lathe([[0.1, 0], [0.13, 0.1]], INK, { at: [0.32, 2.76, 0], sides: 8 });
    k.box(0.5, 1.05, 0.07, GOLD, { at: [0.32, 1.45, 0.02], r: 0.02 }); slab(0.42, 0.97, 0.1, VIOLET, { at: [0.32, 1.975, 0.02] });
    k.extrude(badge(0.27), 0.04, GOLD, { at: [0.32, 2.11, 0.06], bevel: 0 });
    k.torus(0.1, 0.04, TEAL, { at: [0.32, 1.85, 0.08], sides: 4, seg: 11 });
  }));

  // what switches on in each of them
  bent("lightsTower", TOWER, -0.12, -0.55, () => { eye(-0.35, 2.38, 0.6); eye(0.35, 2.38, 0.6, 0.8); lit(0.32, 0.52, 0.6, 0.42, 0.42); lit(-0.34, 1.52, 0.6); });
  bent("lightsHall", HALL, 0, 0, () => { eye(-0.37, 1.44, 0.6); eye(0.37, 1.44, 0.6); });
  bent("lightsShop", SHOP, 0.14, 0.42, () => { eye(-0.36, 1.62, 0.6); eye(0.36, 1.62, 0.6); lit(-0.26, 0.52, 0.6, 0.54, 0.42); });

  // scooter, driving to +x. It turns and rears up round the spot where its back wheel touches the road.
  const S = [0.02, TOP, 1.4];
  k.node("scooter", S, () => k.group({ at: S }, () => {
    for (const x of [0, 1.16]) k.group({ at: [x, 0.25, 0], rot: [Math.PI / 2, 0, 0] }, () => { k.lathe([[0, -0.09], [0.19, -0.09], [0.25, -0.05], [0.25, 0.05], [0.19, 0.09], [0, 0.09]], INK, { sides: 16 }); k.lathe([[0.12, -0.1], [0.12, 0.1], [0, 0.11]], WHITE, { sides: 10 }); });
    // tail, floor, front shield, mudguard, steering column
    k.sphere(0.46, TEAL, { at: [0.06, 0.52, 0], squash: [1.12, 0.62, 0.62], detail: 16, mat: "gloss" });
    k.box(0.8, 0.12, 0.42, TEAL, { at: [0.56, 0.22, 0], r: 0.05, mat: "gloss" }); slab(0.56, 0.04, 0.34, INK, { at: [0.56, 0.35, 0] });
    k.extrude(rrect(0.64, 0.86, 0.26), 0.13, TEAL, { at: [0.92, 0.68, 0], rot: [0.22, Math.PI / 2, 0, "YXZ"], bevel: 0.05, curve: 4, mat: "gloss" });
    k.sphere(0.3, TEAL, { at: [1.15, 0.34, 0], squash: [1.05, 0.85, 0.46], detail: 12, mat: "gloss" });
    k.tube([[1.14, 0.3, 0], [1.0, 0.8, 0], [0.9, 1.12, 0]], 0.07, TEAL_DEEP, { sides: 6, seg: 5 });
    // headlamp and handlebar
    k.sphere(0.17, TEAL, { at: [0.94, 1.1, 0], squash: [1, 0.9, 1.1], detail: 10, mat: "gloss" }); k.sphere(0.12, "#FFF3C4", { at: [1.04, 1.11, 0], squash: [0.7, 1, 1], detail: 10, mat: "glow" });
    k.tube([[0.72, 1.14, -0.42], [0.86, 1.14, -0.2], [0.86, 1.14, 0.2], [0.72, 1.14, 0.42]], 0.045, INK, { sides: 6, seg: 10 });
    // seat and tail lamp
    k.box(0.72, 0.14, 0.38, "#8A4B2C", { at: [0.02, 0.76, 0], r: 0.06 }); k.sphere(0.08, "#FF3B5C", { at: [-0.44, 0.58, 0], detail: 8, mat: "glow" });
    // rider: trousers, yellow boots, hoodie, arms to the bars
    for (const s of [-1, 1]) {
      k.tube([[0.08, 0.98, s * 0.13], [0.42, 0.94, s * 0.2], [0.52, 0.66, s * 0.2], [0.5, 0.44, s * 0.19]], 0.115, DENIM, { sides: 7, seg: 9 });
      k.box(0.36, 0.18, 0.21, HAIR, { at: [0.58, 0.33, s * 0.19], r: 0.07 });
      k.tube([[0.04, 1.42, s * 0.24], [0.2, 1.24, s * 0.4], [0.46, 1.16, s * 0.42], [0.66, 1.18, s * 0.38]], 0.11, HOODIE, { sides: 8, seg: 10 });
      k.sphere(0.11, SKIN, { at: [0.74, 1.17, s * 0.38], detail: 8 });
    }
    k.lathe([[0.25, 0.01], [0.32, 0.1], [0.32, 0.3], [0.27, 0.52], [0.2, 0.64], [0, 0.7]], HOODIE, { at: [0.02, 0.86, 0], rot: [0, 0, -0.08], sides: 16 });
    k.torus(0.18, 0.08, "#A9B3CF", { at: [0.07, 1.5, 0], rot: [Math.PI / 2, 0.1, 0], sides: 5, seg: 13 });
  }));

  // the rider's head, turned to the visitor, with his own secret asleep under the helmet
  const N = [S[0] + 0.1, TOP + 1.54, S[2]], FACE = 0.72;
  k.node("head", N, () => k.group({ at: N, rot: [0, FACE, 0] }, () => {
    k.sphere(0.52, SKIN, { at: [0, 0.42, 0], squash: [1, 0.92, 0.94], detail: 18 });
    k.sphere(0.52, HAIR, { at: [0, 0.45, -0.08], squash: [1.03, 0.86, 0.95], detail: 13 }); // hair: the same ball, further back
    for (const s of [-1, 1]) {
      k.sphere(0.14, INK, { at: [s * 0.21, 0.38, 0.43], squash: [0.86, 1.15, 0.4], rot: [0, s * 0.4, 0], detail: 12, mat: "gloss" });
      k.sphere(0.055, WHITE, { at: [s * 0.21 - 0.04, 0.45, 0.485], squash: [1, 1, 0.5], detail: 6, mat: "glow" }); k.sphere(0.028, WHITE, { at: [s * 0.21 + 0.04, 0.31, 0.485], squash: [1, 1, 0.5], detail: 5, mat: "glow" });
      k.sphere(0.08, "#EE7C62", { at: [s * 0.35, 0.21, 0.34], squash: [1, 0.6, 0.4], rot: [0, s * 0.7, 0], detail: 7 });
      k.sphere(0.09, SKIN, { at: [s * 0.52, 0.36, 0.04], detail: 7 });
    }
    dot(0.06, "#96573A", [0, 0.29, 0.48]);
    k.tube([[-0.15, 0.135, 0.415], [-0.07, 0.19, 0.46], [0, 0.165, 0.465], [0.07, 0.19, 0.46], [0.15, 0.135, 0.415]], 0.04, HAIR, { sides: 6, seg: 12 });
    // the cat from the city's posters
    k.sphere(0.24, WHITE, { at: [0, 0.95, 0.04], squash: [1.12, 0.9, 0.95], detail: 12 });
    for (const s of [-1, 1]) { k.lathe([[0.1, 0], [0, 0.18]], WHITE, { at: [s * 0.15, 1.08, 0.04], rot: [0, 0, -s * 0.25], sides: 6 }); k.sphere(0.042, INK, { at: [s * 0.09, 0.97, 0.255], detail: 7 }); }
    k.sphere(0.03, "#FF5C9C", { at: [0, 0.915, 0.27], detail: 6 });
  }));
  // helmet, hinged at the back of its brim
  const hinge = new THREE.Vector3(0, 0.6, -0.56).applyAxisAngle(new THREE.Vector3(0, 1, 0), FACE);
  k.node("helmet", [N[0] + hinge.x, N[1] + hinge.y, N[2] + hinge.z], () => k.group({ at: N, rot: [0, FACE, 0] }, () => {
    k.lathe([[0, 1.27], [0.24, 1.21], [0.42, 1.04], [0.5, 0.82], [0.52, 0.6], [0.68, 0.55], [0.7, 0.59], [0.69, 0.62], [0.57, 0.67], [0.55, 0.84], [0.46, 1.09], [0.27, 1.27], [0, 1.33]], PINK, { sides: 22, mat: "gloss" });
    k.extrude(badge(0.26), 0.05, INK, { at: [0, 0.84, 0.5], rot: [-0.25, 0, 0], bevel: 0 });
    for (const b of [-0.8, -0.4, 0, 0.4, 0.8]) dot(0.06, GOLD, [Math.sin(b) * 0.555, 0.71, Math.cos(b) * 0.555], b);
  }), { occlude: false });

  // the crown: a ring whose rim goes up and down in five points, with a velvet cap. It is City Hall's roof until the secret wears it.
  const CROWN = [HALL[0], ROOF[1] + 1.86, HALL[2]], r = 0.44, h = 0.5;
  k.node("crown", CROWN, () => k.group({ at: CROWN, rot: [0, 0.3, 0] }, () => {
    const g = new THREE.LatheGeometry([[r * 0.96, 0], [r * 1.05, 0.04], [r * 1.05, 0.12], [r, 0.14], [r, 0.3], [r * 0.86, 0.3], [r * 0.86, 0.1]].map(([x, y]) => new THREE.Vector2(x, y)), 30), p = g.attributes.position;
    for (let i = 0; i <= 30; i++) for (const j of [4, 5]) { const o = i * 7 + j, up = Math.abs((i % 6) / 3 - 1), s = 1 + 0.14 * up; p.setXYZ(o, p.getX(o) * s, h * (0.44 + 0.56 * up), p.getZ(o) * s); }
    k.add(g.toNonIndexed(), GOLD, { mat: "gloss" });
    for (let i = 0; i < 5; i++) { const b = (i / 5) * Math.PI * 2; k.sphere(0.075, GOLD, { at: [Math.sin(b) * r * 1.08, h * 1.02, Math.cos(b) * r * 1.08], detail: 6, mat: "gloss" }); dot(0.06, i % 2 ? PINK : TEAL, [Math.sin(b) * r * 0.99, 0.24, Math.cos(b) * r * 0.99], b, { mat: "gloss" }); }
    k.sphere(r * 0.9, "#E8447F", { at: [0, 0.1, 0], squash: [1, 0.72, 1], detail: 12 });
  }), { occlude: false });
}
