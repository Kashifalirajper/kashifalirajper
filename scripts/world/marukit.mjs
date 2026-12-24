// Marukit: a table for one, with the menu behind a code. The card says "code" in blocks, but nobody can scan it.
import * as THREE from "three";
import { C, rrect } from "./kit.mjs";

const INK = "#1B1820", LIME = "#B7F03A", BUN = "#E9A04B", SILVER = "#E4E6F0", LETTUCE = "#3FA34D", TOMATO = "#F0413A";
const TOP = 1.5; // height of the table
const PLATE = [1.15, TOP, 0.75], CUP = [-1.5, TOP, 0.95], PHONE = [1.42, TOP + 1.54, -0.72];

export default function marukit(k) {
  // pedestal
  k.lathe([[0, 0], [1.42, 0], [1.5, 0.08], [1.48, 0.2], [1.0, 0.36], [0.55, 0.52], [0.44, 0.75], [0.5, 1.2], [0, 1.2]], INK, { sides: 32, mat: "gloss" });

  // table top under a rippling cloth with a cream hem, closed underneath so it casts a whole shadow
  k.node("table", [0, TOP, 0], () => {
    const cloth = (rows, color) => {
      const N = 84, pos = [], idx = [];
      rows.forEach(([r, y, wave]) => { for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, R = r + Math.cos(a * 14) * wave; pos.push(Math.sin(a) * R, TOP + y, Math.cos(a) * R); } });
      for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + ((i + 1) % N); idx.push(a, a + N, b, b, a + N, b + N); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      k.add(g, color);
    };
    cloth([[0, 0, 0], [0.9, 0, 0], [1.95, 0, 0], [2.14, -0.03, 0], [2.24, -0.1, 0.02], [2.3, -0.2, 0.05], [2.37, -0.32, 0.09]], C.orange);
    cloth([[2.36, -0.28, 0.08], [2.41, -0.31, 0.09], [2.48, -0.52, 0.14], [2.4, -0.54, 0.13], [2.2, -0.4, 0.05], [0, -0.35, 0]], C.cream);
  });

  // plate
  k.node("plate", PLATE, () => k.lathe([[0, 0], [0.62, 0], [0.7, 0.03], [1.06, 0.1], [1.1, 0.14], [1.06, 0.17], [0.72, 0.09], [0, 0.09]], C.white, { at: PLATE, sides: 36, mat: "gloss" }));

  // the burger, layer by layer
  const at = (y) => [PLATE[0], TOP + y, PLATE[2]], round = (a, r, y) => [PLATE[0] + Math.sin(a) * r, TOP + y, PLATE[2] + Math.cos(a) * r];
  k.node("bun", at(0.08), () => k.lathe([[0, 0], [0.6, 0], [0.7, 0.08], [0.71, 0.18], [0.66, 0.24], [0, 0.25]], BUN, { at: at(0.08), sides: 28 }));
  k.node("patty", at(0.3), () => {
    k.lathe([[0, 0], [0.68, 0], [0.75, 0.07], [0.75, 0.16], [0.68, 0.22], [0, 0.22]], C.woodDark, { at: at(0.3), sides: 24 });
    k.box(1.12, 0.05, 1.12, C.yellow, { at: at(0.5), rot: [0, 0.5, 0], r: 0.02 });
    for (let i = 0; i < 4; i++) k.cone(0.13, 0.2, C.yellow, { at: round(0.5 + Math.PI / 4 + i * Math.PI / 2, 0.74, 0.53), rot: [Math.PI, 0, 0], sides: 8, r: 0.02 });
  }, { occlude: false });
  k.node("salad", at(0.54), () => {
    k.cyl(0.74, 0.74, 0.1, TOMATO, { at: at(0.53), sides: 24, r: 0.04, mat: "gloss" });
    k.lathe([[0, 0], [0.6, 0], [0.82, -0.03], [0.84, 0.02], [0.6, 0.08], [0, 0.08]], LETTUCE, { at: at(0.64), sides: 24 });
    for (let i = 0; i < 9; i++) k.sphere(0.14, LETTUCE, { at: round(i * 0.698, 0.76, 0.65), squash: [1, 0.5, 1], detail: 8 });
  }, { occlude: false });
  k.node("crown", at(0.7), () => {
    k.lathe([[0, 0], [0.7, 0], [0.76, 0.07], [0.75, 0.18], [0.64, 0.34], [0.42, 0.46], [0.2, 0.5], [0, 0.51]], BUN, { at: at(0.7), sides: 28 });
    for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.13 * Math.sqrt(i + 0.4); k.sphere(0.055, C.cream, { at: round(a, r, 1.225 - r * r * 0.72), squash: [0.7, 0.6, 1.2], rot: [0, a, 0], detail: 6 }); }
  });

  // the table card: a pattern of blocks with three square eyes
  k.group({ at: [-0.85, TOP, -0.62], rot: [-0.1, 0.12, 0] }, () => {
    const u = 0.21, eyes = [[0, 0], [6, 0], [0, 6]], block = (i, j, w, h, c, r) => k.box(w * u - 0.02, h * u - 0.02, 0.12, c, { at: [(i - 4.5 + w / 2) * u, 2.66 - (j + h) * u, 0.18], r, seg: 1 });
    k.node("card", [0, 0, 0], () => {
      k.box(1.9, 0.26, 0.74, C.wood, { at: [0, -0.02, 0], r: 0.09 });
      k.extrude(rrect(2.36, 2.84, 0.3), 0.26, INK, { at: [0, 1.5, -0.13], bevel: 0.06, mat: "gloss" });
      k.extrude(rrect(2.12, 2.6, 0.2), 0.08, C.white, { at: [0, 1.5, 0.09], bevel: 0.03 });
      for (const [i, j] of eyes) {
        const ring = rrect(3 * u - 0.02, 3 * u - 0.02, 0.14); ring.holes.push(rrect(1.9 * u, 1.9 * u, 0.06));
        k.extrude(ring, 0.14, INK, { at: [(i - 3) * u, 2.66 - (j + 1.5) * u, 0.15], bevel: 0.025, curve: 3 });
      }
      ["   ##", "   # #", "    ##", "# ## ## #", " ### # ##", "## # ### ", "   # ## #", "   ## ###", "   # #  #"].forEach((row, j) => { for (const m of row.matchAll(/#+/g)) block(m.index, j, m[0].length, 1, INK, 0.035); });
      k.text("Marukit", 0.385, 0.1, INK, { at: [-0.94, 0.37, 0.14], align: "left", bevel: 0, curve: 3 });
    });
    // the light that reads it, resting under the code
    k.node("scan", [0, 0.72, 0.3], () => k.box(1.92, 0.07, 0.12, C.pink, { at: [0, 0.675, 0.24], r: 0.03, mat: "glow" }));
    // the pupils, which follow the food
    k.node("eyes", [0, 1.8, 0.2], () => { for (const [i, j] of eyes) block(i + 1, j + 1, 1, 1, C.orange, 0.05); });
  });

  // drink
  const sip = (x, y) => [CUP[0] + x, TOP + y, CUP[2]];
  k.node("straw", sip(0, 0.4), () => k.tube([sip(0, 0.4), sip(0.1, 1.2), sip(0.16, 1.36), sip(0.46, 1.49)], 0.055, C.orange, { seg: 14 }));
  k.node("drink", CUP, () => {
    k.cyl(0.42, 0.32, 0.92, C.pink, { at: CUP, sides: 24, r: 0.07, mat: "gloss" });
    k.cyl(0.46, 0.46, 0.1, C.cream, { at: sip(0, 0.88), sides: 24, r: 0.04 });
    k.cyl(0.405, 0.375, 0.3, C.cream, { at: sip(0, 0.3), sides: 24, r: 0.01 });
  });

  // the phone: the icon on its back, the real menu on the side it hides at first
  const W = 1.3, H = W * 416 / 187;
  k.node("phone", PHONE, () => k.group({ at: PHONE }, () => {
    k.extrude(rrect(W + 0.18, H + 0.18, 0.3), 0.26, INK, { at: [0, 0, -0.13], bevel: 0.07, mat: "gloss" });
    k.screen("menu", W, H, { at: [0, 0, -0.142], rot: [0, Math.PI, 0], r: 0.22 });
    // show only the phone inside the 1100 x 619 picture
    const uv = k.screens.at(-1).geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (784.5 + uv.getX(i) * 187) / 1100, 1 - (576 - uv.getY(i) * 416) / 619);
    k.extrude([[-0.44, -0.4], [-0.44, 0.38], [-0.24, 0.38], [0, 0.1], [0.24, 0.38], [0.44, 0.38], [0.44, -0.4], [0.23, -0.4], [0.23, 0.06], [0, -0.18], [-0.23, 0.06], [-0.23, -0.4]], 0.1, C.white, { at: [0, 0.6, 0.1], bevel: 0.03 });
    k.box(0.2, 0.18, 0.1, LIME, { at: [0, 0.2, 0.15], r: 0.04, seg: 1 });
  }));

  // cloche, which comes down last
  k.node("cloche", at(0.14), () => k.group({ at: at(0.14) }, () => {
    k.lathe([[1.06, 0], [1.1, 0.03], [1.08, 0.1], [0.98, 0.1], [0.97, 0.4], [0.88, 0.74], [0.68, 1.0], [0.4, 1.14], [0, 1.18]], SILVER, { sides: 36, mat: "metal" });
    k.lathe([[0, 1.1], [0.5, 1.02], [0.8, 0.7], [0.92, 0.3], [0.94, 0.02], [1.06, 0]], SILVER, { sides: 28 });
    k.cyl(0.1, 0.14, 0.14, SILVER, { at: [0, 1.15, 0], sides: 14, r: 0.03, mat: "metal" });
    k.sphere(0.2, SILVER, { at: [0, 1.4, 0], mat: "metal", detail: 16 });
  }));
}
