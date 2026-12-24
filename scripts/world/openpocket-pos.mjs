// OpenPocket POS: the icon's little shop, open for business on top of a phone. The chimney prints the receipts.
import * as THREE from "three";
import { rrect, C } from "./kit.mjs";

const GREEN = "#0B8A61", DEEP = "#076B4A", WHITE = "#FFFFFF", PALE = "#D3DDEA", MINT = "#B9EBD5", INK = "#231C33", RED = "#FF3B30";
/** Where the goods wait. The same numbers are in src/stage/toys/openpocket-pos.ts. */
const TILES = [-1.4, -0.45, 0.5];
const flat = [-Math.PI / 2, 0, 0], front = [Math.PI / 2, 0, 0];

export default function pos(k) {
  // phone lying on its back: body, screen, camera, side buttons
  k.extrude(rrect(5.9, 3.9, 0.7), 0.5, INK, { rot: flat, bevel: 0.15, mat: "gloss" });
  k.extrude(rrect(5.45, 3.45, 0.5), 0.06, PALE, { rot: flat, at: [0, 0.47, 0], bevel: 0.02 });
  k.cyl(0.11, 0.11, 0.04, INK, { at: [2.45, 0.52, -0.4], mat: "gloss" });
  // three product tiles from the app, each with its plus: the goods stand on these before they hop up
  for (const x of TILES) {
    k.extrude(rrect(0.8, 0.8, 0.16), 0.05, MINT, { rot: flat, at: [x, 0.51, 1.32], bevel: 0, curve: 4 });
    for (const [w, d] of [[0.34, 0.1], [0.1, 0.34]]) k.box(w, 0.04, d, GREEN, { at: [x, 0.54, 1.32], r: 0.01 });
  }
  for (const [x, w] of [[-1.7, 0.9], [-0.6, 0.5]]) k.box(w, 0.16, 0.12, C.slate, { at: [x, 0.17, 1.95], r: 0.05, mat: "gloss" });

  // shop: plinth, walls with a wide window and a door, roof, sign and chimney
  const F = 0.53, X = -0.35, top = 3.55;
  k.node("shop", [X, F, -0.55], () => k.group({ at: [X, F, -0.55] }, () => {
    const H = top - F;
    k.box(4.5, 0.2, 2.5, WHITE, { at: [0, 0, 0.05], r: 0.09 });
    k.box(4.0, H, 0.16, WHITE, { at: [0, 0, -0.92], r: 0.05 });
    for (const s of [-1, 1]) k.box(0.18, H, 2.0, WHITE, { at: [s * 1.91, 0, 0], r: 0.06 });
    k.box(4.0, 1.0, 0.2, WHITE, { at: [0, 2.0, 0.92], r: 0.06 }); // above the openings
    k.box(2.5, 0.5, 0.2, WHITE, { at: [-0.75, 0.05, 0.92], r: 0.05 }); // below the window
    for (const [x, w] of [[-1.86, 0.28], [0.52, 0.3], [1.83, 0.34]]) k.box(w, 2.2, 0.2, WHITE, { at: [x, 0.05, 0.92], r: 0.05 });
    k.box(3.9, 0.16, 1.9, WHITE, { at: [0, H - 0.16, 0], r: 0.04 });
    // inside: a lit wall, a shelf and jars
    k.box(3.7, 2.4, 0.08, "#FFD873", { at: [0, 0.2, -0.1], r: 0.02, mat: "glow" });
    k.box(2.2, 0.08, 0.4, C.wood, { at: [-0.7, 1.28, 0.1], r: 0.02 });
    for (let i = 0; i < 5; i++) k.cyl(0.15, 0.17, 0.32, [C.orange, C.sky, C.pink, C.lime, C.purple][i], { at: [-1.5 + i * 0.4, 1.35, 0.1], sides: 10 });
    // counter
    k.box(2.5, 0.16, 0.8, C.tan, { at: [-0.68, 0.5, 1.12], r: 0.06 });
    // door with a round pane and a knob
    k.box(1.02, 1.95, 0.12, GREEN, { at: [1.16, 0.14, 0.94], r: 0.05, mat: "gloss" });
    k.box(0.66, 0.72, 0.06, C.paper, { at: [1.16, 1.12, 0.985], r: 0.03, mat: "glow" });
    k.sphere(0.085, C.yellow, { at: [0.8, 0.95, 1.06], detail: 10, mat: "metal" });
    k.box(1.1, 0.06, 0.5, C.orange, { at: [1.16, 0.18, 1.02], r: 0.02 }); // mat
    // side window
    k.box(0.08, 0.86, 0.98, GREEN, { at: [2.0, 0.85, 0.0], r: 0.03, mat: "gloss" });
    k.box(0.08, 0.66, 0.78, C.paper, { at: [2.03, 0.95, 0.0], r: 0.02, mat: "glow" });
    k.box(0.1, 0.66, 0.08, GREEN, { at: [2.04, 0.95, 0], r: 0.02 }); k.box(0.1, 0.08, 0.8, GREEN, { at: [2.04, 1.24, 0], r: 0.02 });
    // sign
    k.box(2.7, 0.74, 0.22, WHITE, { at: [-0.55, H - 0.04, 0.5], r: 0.1 });
    k.text("OpenPocket", 0.42, 0.07, INK, { at: [-0.55, H + 0.27, 0.59], bevel: 0 });
    // chimney with a slot
    k.box(1.3, 0.5, 0.62, INK, { at: [1.18, H - 0.06, -0.4], r: 0.1, mat: "gloss" });
    k.box(1.42, 0.14, 0.74, C.slate, { at: [1.18, H + 0.34, -0.4], r: 0.06, mat: "gloss" });
    k.box(1.08, 0.03, 0.16, "#000000", { at: [1.18, H + 0.462, -0.4], r: 0.01 });
  }));

  // barcode button from the app's tab bar, standing up like a street sign
  k.node("scan", [2.12, F, 1.12], () => k.group({ at: [2.12, F, 1.12] }, () => {
    k.box(0.9, 0.16, 0.5, INK, { r: 0.07, mat: "gloss" });
    k.group({ at: [0, 0.78, 0], rot: [-0.16, 0, 0] }, () => {
      k.cyl(0.76, 0.76, 0.24, WHITE, { at: [0, 0, -0.12], rot: front, r: 0.08, sides: 32 });
      k.cyl(0.63, 0.63, 0.08, GREEN, { at: [0, 0, 0.09], rot: front, r: 0.03, sides: 32, mat: "gloss" });
      [[-0.4, 0.1], [-0.24, 0.06], [-0.1, 0.12], [0.07, 0.06], [0.21, 0.06], [0.38, 0.12]].forEach(([x, w]) => k.box(w, 0.58, 0.05, WHITE, { at: [x * 0.92, -0.29, 0.175], r: 0.015 }));
    });
  }));

  // roller shutter, modelled open: it hides behind the wall above the window
  k.node("shutter", [X - 0.68, 3.2, 0.22], () => {
    for (let i = 0; i < 8; i++) k.box(2.24, 0.185, 0.09, i % 2 ? "#C9CFDB" : "#DDE2EB", { at: [X - 0.68, 2.2 + i * 0.17, 0.2], r: 0.04 });
    k.box(0.5, 0.08, 0.1, GREEN, { at: [X - 0.68, 2.23, 0.26], r: 0.03 });
  }, { reach: 0.3 });

  // three things to sell, modelled on the counter
  const Y = F + 0.64, Z = 0.62;
  k.node("bottle", [-1.75, Y, Z], () => k.group({ at: [-1.75, Y, Z] }, () => {
    k.cyl(0.22, 0.26, 0.58, C.purple, { r: 0.09, sides: 18, mat: "gloss" });
    k.cyl(0.265, 0.268, 0.24, C.cream, { at: [0, 0.15, 0], r: 0.01, sides: 18 });
    k.cyl(0.08, 0.1, 0.16, C.cream, { at: [0, 0.55, 0], sides: 10 }); k.box(0.12, 0.09, 0.32, C.cream, { at: [0, 0.69, 0.07], r: 0.03 });
  }));
  k.node("can", [-1.03, Y, Z], () => k.group({ at: [-1.03, Y, Z] }, () => {
    k.cyl(0.27, 0.27, 0.6, C.blue, { r: 0.05, sides: 20, mat: "gloss" });
    k.cyl(0.278, 0.278, 0.26, C.yellow, { at: [0, 0.17, 0], r: 0.01, sides: 20 });
    k.cyl(0.23, 0.23, 0.05, C.mist, { at: [0, 0.575, 0], r: 0.02, sides: 18, mat: "metal" });
  }));
  k.node("apple", [-0.33, Y, Z], () => k.group({ at: [-0.33, Y, Z] }, () => {
    k.lathe([[0, 0.05], [0.14, 0], [0.27, 0.12], [0.33, 0.32], [0.27, 0.5], [0.12, 0.55], [0, 0.46]], "#F0342B", { sides: 26, mat: "gloss" });
    k.cyl(0.03, 0.025, 0.22, C.woodDark, { at: [0, 0.46, 0], rot: [0, 0, -0.2], sides: 6 });
    k.sphere(0.12, C.lime, { at: [0.14, 0.64, 0], squash: [1, 0.35, 0.6], rot: [0, 0, 0.4], detail: 10 });
  }));

  // coins by the door, to jump on a click
  const coin = (at) => { k.cyl(0.36, 0.36, 0.13, C.yellow, { at, r: 0.04, sides: 22, mat: "metal" }); k.torus(0.26, 0.03, C.yellowDeep, { at: [at[0], at[1] + 0.13, at[2]], rot: flat, sides: 5, seg: 20, mat: "metal" }); };
  k.node("coinA", [-2.3, F, 1.2], () => { coin([-2.3, F, 1.2]); coin([-2.27, F + 0.13, 1.22]); });
  k.node("coinB", [-2.32, F + 0.26, 1.2], () => { coin([-2.32, F + 0.26, 1.2]); });

  // red scanning line across the barcode
  k.node("beam", [2.12, 1.31, 1.37], () => k.box(1.8, 0.09, 0.09, RED, { at: [2.12, 1.265, 1.37], r: 0.04, mat: "glow" }));

  // receipt: a long tape, mostly hidden in the shop, that curls forward at the top
  const RX = X + 1.18, RZ = -0.95, slot = 3.92;
  k.node("receipt", [RX, slot, RZ], () => k.group({ at: [RX, slot, RZ] }, () => {
    const path = [[-2.3, 0], [0.9, 0]], R = 0.3; // [y, z] up the middle of the paper
    for (let i = 1; i <= 14; i++) { const a = (i / 14) * 4.4, r = R * (1 - i * 0.022); path.push([0.9 + Math.sin(a) * r, R - Math.cos(a) * r]); }
    const shape = new THREE.Shape([...path.map(([y, z], i) => off(path, i, 0.02)), ...path.map((_, i) => off(path, i, -0.02)).reverse()].map(([y, z]) => new THREE.Vector2(z, y)));
    k.extrude(shape, 0.95, WHITE, { rot: [0, -Math.PI / 2, 0], at: [0.475, 0, 0], bevel: 0, curve: 1 });
    // printing: name, lines, total, barcode
    for (let i = 0; i < 9; i++) { const y = 0.72 - i * 0.27, w = [0.5, 0.36, 0.44, 0.3][i % 4]; k.box(w, 0.07, 0.02, i % 4 === 3 ? GREEN : C.slate, { at: [-0.36 + w / 2, y, 0.025], r: 0.005 }); k.box(0.16, 0.07, 0.02, i % 4 === 3 ? GREEN : C.slate, { at: [0.28, y, 0.025], r: 0.005 }); }
  }), { reach: 0.2 }); // most of it is modelled inside the shop, so it must not be baked dark

  // awning: puffy stripes that flare out over the front and both sides, each ending in a scallop
  k.node("awning", [X, 3.5, -0.4], () => {
    const stripe = (place, color) => {
      const g = new THREE.BoxGeometry(1, 1, 1, 6, 8, 1), P = g.attributes.position;
      g.deleteAttribute("uv"); g.deleteAttribute("normal");
      for (let i = 0; i < P.count; i++) {
        const u = P.getX(i) + 0.5, v = 0.5 - P.getY(i), out = P.getZ(i) > 0, round = (1 - Math.abs(2 * u - 1) ** 2.4 * 0.99) ** 0.5;
        const a = 0.12 + v * 1.4, o = Math.sin(a) * 1.02 - 0.12, drop = (1 - Math.cos(a)) * 1.0 + v * 0.1 + Math.max(0, v - 0.75) * 4 * 0.38 * round;
        place(P, i, u, o, 3.68 - drop, (out ? 0.13 * round : -0.06));
      }
      const m = new THREE.BufferGeometry(); m.setAttribute("position", P); m.setIndex(g.index); m.computeVertexNormals();
      k.add(weldNormals(m), color);
    };
    const x0 = 1.9, x1 = 2.5, z0 = 0.45, z1 = 1.5, back = -1.5;
    for (let i = 0; i < 7; i++) stripe((P, j, u, o, y, d) => { const hx = x0 + (x1 - x0) * o; P.setXYZ(j, X - hx + ((i + u) / 7) * 2 * hx, y + d * 0.6 * (1 - o), z0 + (z1 - z0) * o + d * (0.3 + o * 0.7)); }, i % 2 ? DEEP : WHITE);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) stripe((P, j, u, o, y, d) => { const zf = z0 + (z1 - z0) * o, w = s > 0 ? u : 1 - u; P.setXYZ(j, X + s * (x0 + (x1 - x0) * o + d * (0.3 + o * 0.7)), y + d * 0.6 * (1 - o), zf + ((i + w) / 4) * (back - zf)); }, i % 2 ? WHITE : DEEP);
  });
}

/** Same surface with normals averaged where the box's faces meet, so a stripe looks stuffed. */
function weldNormals(g) {
  const P = g.attributes.position, N = g.attributes.normal, sum = new Map();
  const key = (i) => `${P.getX(i).toFixed(3)},${P.getY(i).toFixed(3)},${P.getZ(i).toFixed(3)}`;
  for (let i = 0; i < P.count; i++) { const v = sum.get(key(i)) ?? sum.set(key(i), new THREE.Vector3()).get(key(i)); v.add(new THREE.Vector3().fromBufferAttribute(N, i)); }
  for (let i = 0; i < P.count; i++) { const v = sum.get(key(i)).clone().normalize(); N.setXYZ(i, v.x, v.y, v.z); }
  return g;
}

/** Point i of a path, pushed sideways by d. */
function off(path, i, d) {
  const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [path[i][0] + ((b[1] - a[1]) / l) * d, path[i][1] - ((b[0] - a[0]) / l) * d];
}
