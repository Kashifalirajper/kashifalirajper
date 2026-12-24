// Bolt Bots: Bolt on his floating island, a pegboard with one plate, and the star box that wants its three bolts.
// Modelled as the level looks when it is won: bolts in the box, lamp lit. src/stage/toys/bolt-bots.ts winds it back.
import * as THREE from "three";
import { rrect } from "./kit.mjs";

const WHITE = "#F6F9FF", NAVY = "#2A3872", BLUE = "#3A75E4", SKY = "#8DB6FF", PLUM = "#4A3760", ORANGE = "#FE891E", BOLT = "#F2680C", STEEL = "#B4BACD", YELLOW = "#FFCC54", CREAM = "#FFF1D6", GRASS = "#68BB4D", PINK = "#FF7FA8";
const G = 1.37; // top of the grass

const star = (r, inner = 0.52, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / n, q = i % 2 ? r * inner : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
/** An arch, thick and round: a happy closed eye. */
const arch = (k, r, w, color, { at: [x, y, z], ...o }) => {
  k.torus(r, w, color, { at: [x, y, z], arc: Math.PI, sides: 6, seg: 10, ...o });
  for (const s of [-1, 1]) k.sphere(w, color, { at: [x + s * r, y, z], detail: 7, ...o });
};

export default function boltBots(k) {
  // island: a cone of soil with flat facets
  const n = 12, pt = [[2.72, 1.14], [2.5, 0.74], [1.95, 0.32], [1.25, 0]].map(([r, y], j) => Array.from({ length: n }, (_, i) => {
    const a = ((i + (j % 2) * 0.5) / n) * Math.PI * 2, q = r * k.rnd(0.94, 1.05);
    return [Math.cos(a) * q, y ? y + k.rnd(-0.06, 0.06) : 0, Math.sin(a) * q * 0.66];
  }));
  const soil = [[], []];
  for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) {
    const h = (i + 1) % n, [a, b, c, d] = [pt[j][i], pt[j][h], pt[j + 1][i], pt[j + 1][h]];
    if (j % 2) { soil[i % 2].push(...a, ...b, ...d); soil[1 - (i % 2)].push(...a, ...d, ...c); } else { soil[i % 2].push(...a, ...b, ...c); soil[1 - (i % 2)].push(...b, ...d, ...c); }
  }
  for (const [i, c] of ["#E3A06C", "#C98552"].entries()) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(soil[i], 3)); g.computeVertexNormals(); g.setIndex([...Array(soil[i].length / 3).keys()]); k.add(g, c); }
  // grass with a fat scalloped rim
  k.group({ scale: [1, 1, 0.66] }, () => {
    k.lathe([[0, 1.05], [2.75, 1.05], [2.95, 1.1], [3.02, 1.2], [2.95, 1.31], [2.72, 1.365], [2.2, 1.38], [1.6, 1.385], [0.9, 1.385], [0, 1.385]], GRASS, { sides: 40 });
    for (let i = 0; i < 21; i++) { const a = -0.7 + (i / 20) * 4.54; k.sphere(0.33, GRASS, { at: [Math.cos(a) * 2.68, 1.02, Math.sin(a) * 2.66], squash: [1, i % 2 ? 0.75 : 1, 1], detail: 10 }); }
    for (const [x, z, r] of [[-1.5, 1.6, 0.27], [1.5, 1.75, 0.22], [2.3, 1.35, 0.14], [-0.95, 2.05, 0.13]]) k.cyl(r, r, 0.05, "#4E9E3B", { at: [x, 1.365, z], sides: 14, r: 0.02 });
  });

  // pegboard
  const P = [-2.2, G, -0.22];
  k.group({ at: P }, () => {
    for (const s of [-1, 1]) k.box(0.3, 0.3, 0.6, "#E08A3C", { at: [s * 0.55, -0.05, 0], r: 0.08 });
    k.box(1.78, 2.3, 0.24, "#F2A24E", { at: [0, 0.12, 0], r: 0.11, seg: 3 });
    k.box(1.54, 2.06, 0.2, CREAM, { at: [0, 0.24, 0.06], r: 0.08, edge: 0.35 });
    for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) k.add(new THREE.CircleGeometry(0.035, 7), "#D9B98A", { at: [-0.58 + i * 0.29, 0.42 + j * 0.34, 0.175] });
  });

  // the plate the bolts hold: it hangs on its top bolt
  const plate = [P[0], G + 1.34, P[2] + 0.3], tilt = -0.62;
  k.node("plate", [plate[0] - Math.cos(tilt) * 0.56, plate[1] - Math.sin(tilt) * 0.56, plate[2]], () => k.group({ at: plate, rot: [0, 0, tilt] }, () => {
    k.extrude(rrect(1.86, 0.74, 0.35), 0.18, "#7FD9C0", { at: [0, 0, -0.1], bevel: 0.05, mat: "gloss" });
    for (const d of [-0.56, 0, 0.56]) k.add(new THREE.CircleGeometry(0.21, 20), PLUM, { at: [d, 0, 0.1] });
  }), { occlude: false });

  // the box: a chubby orange robot face with three sockets in its belly
  const B = [2.1, G, -0.02], F = B[2] + 0.62;
  k.node("box", [B[0], G, B[2]], () => k.group({ at: B }, () => {
    k.box(2.08, 1.62, 1.24, ORANGE, { at: [0, -0.02, 0], r: 0.36, seg: 3, mat: "gloss" });
    for (const s of [-1, 1]) k.cyl(0.2, 0.24, 0.16, "#FFB25E", { at: [s * 0.98, 0.95, 0], rot: [0, 0, -s * Math.PI / 2], sides: 18, mat: "gloss" });
    for (const x of [-0.6, 0, 0.6]) { k.torus(0.28, 0.05, "#D9650A", { at: [x, 0.46, 0.61], sides: 6, seg: 22 }); k.add(new THREE.CircleGeometry(0.28, 20), PLUM, { at: [x, 0.46, 0.64] }); }
    k.torus(0.13, 0.035, "#5B2A12", { at: [0, 1.06, 0.61], arc: Math.PI, rot: [0, 0, Math.PI], sides: 6, seg: 10 });
    for (const s of [-1, 1]) k.sphere(0.13, PINK, { at: [s * 0.68, 1.0, 0.6], squash: [1, 0.7, 0.3], detail: 12 });
    // badge: this box takes stars
    k.group({ at: [0.84, 1.55, 0.45], rot: [0, 0.1, -0.15] }, () => { k.cyl(0.34, 0.34, 0.14, "#FFFFFF", { rot: [Math.PI / 2, 0, 0], sides: 22, mat: "gloss" }); k.extrude(star(0.23), 0.08, BOLT, { at: [0, 0, 0.1], bevel: 0.03, curve: 2 }); });
  }));
  // its eyes: shut and happy in front, open ones round the back of the same drum
  const E = [B[0], G + 1.2, F - 0.2];
  k.node("boxEyes", E, () => k.group({ at: E }, () => {
    for (const s of [-1, 1]) {
      arch(k, 0.13, 0.045, "#3A1C10", { at: [s * 0.36, -0.03, 0.2] });
      k.group({ rot: [Math.PI, 0, 0] }, () => { k.sphere(0.16, "#2A1420", { at: [s * 0.36, 0, 0.18], squash: [1, 1.2, 0.5], detail: 14, mat: "gloss" }); k.sphere(0.055, "#FFFFFF", { at: [s * 0.36 - 0.05, 0.07, 0.25], detail: 8, mat: "glow" }); });
    }
  }), { reach: 0.1 });

  // three star bolts, each centred on its socket
  for (const [i, name] of ["boltA", "boltB", "boltC"].entries()) {
    const at = [B[0] + (i - 1) * 0.6, G + 0.46, F + 0.02];
    k.node(name, at, () => k.group({ at }, () => {
      k.lathe([[0, -0.02], [0.29, -0.02], [0.32, 0.03], [0.31, 0.1], [0.25, 0.18], [0.14, 0.225], [0, 0.235]], BOLT, { rot: [Math.PI / 2, 0, 0], sides: 22, mat: "gloss" });
      k.extrude(star(0.22), 0.09, "#FFFFFF", { at: [0, 0, 0.17], bevel: 0.03, curve: 2 });
      k.cyl(0.11, 0.06, 0.5, STEEL, { at: [0, 0, -0.5], rot: [Math.PI / 2, 0, 0], sides: 9 });
      for (let j = 0; j < 4; j++) k.torus(0.11, 0.035, STEEL, { at: [0, 0, -0.1 - j * 0.1], rot: [0.15, 0, 0], sides: 4, seg: 11 });
    }), { occlude: false, reach: 0.12 });
  }

  const X = -0.02, Z = 0.42; // where Bolt stands
  // body on its blue boots, with the lightning badge, and a screw for a neck
  k.node("body", [X, G, Z], () => k.group({ at: [X, G + 0.26, Z] }, () => {
    for (const s of [-1, 1]) k.box(0.58, 0.46, 0.84, BLUE, { at: [s * 0.35, -0.3, 0.1], r: 0.2, seg: 3, mat: "gloss" });
    k.lathe([[0, 0], [0.42, 0.01], [0.6, 0.09], [0.69, 0.28], [0.68, 0.5], [0.6, 0.76], [0.47, 0.95], [0.3, 1.03], [0, 1.05]], WHITE, { sides: 26, scale: [1, 1, 0.88], mat: "gloss" });
    k.group({ at: [0, 0.5, 0.54], rot: [-0.1, 0, 0] }, () => {
      k.cyl(0.32, 0.32, 0.1, BLUE, { rot: [Math.PI / 2, 0, 0], sides: 24, mat: "gloss" });
      k.extrude([[0.055, 0.23], [-0.15, -0.035], [-0.02, -0.035], [-0.055, -0.23], [0.15, 0.045], [0.02, 0.045]], 0.07, YELLOW, { at: [0, 0, 0.08], bevel: 0.015, curve: 1 });
    });
    k.cyl(0.2, 0.2, 0.95, STEEL, { at: [0, 0.85, 0], sides: 12, mat: "gloss" });
    for (let i = 0; i < 6; i++) k.torus(0.2, 0.055, STEEL, { at: [0, 1.03 + i * 0.13, 0], rot: [Math.PI / 2 + 0.12, 0, 0], sides: 4, seg: 12, mat: "gloss" });
  }));
  // stubby paddle arms
  for (const [name, s] of [["armL", -1], ["armR", 1]]) k.node(name, [X + s * 0.52, G + 1.0, Z], () => k.group({ at: [X + s * 0.52, G + 1.0, Z], rot: [0, 0, s * 0.66] }, () => {
    k.lathe([[0, -0.98], [0.14, -0.96], [0.24, -0.85], [0.26, -0.68], [0.22, -0.36], [0.16, -0.06], [0.1, 0.05], [0, 0.08]], WHITE, { sides: 18, mat: "gloss" });
    k.torus(0.232, 0.04, SKY, { at: [0, -0.46, 0], rot: [Math.PI / 2, 0, 0], sides: 6, seg: 18 });
  }), { occlude: false, reach: 0.5 });

  const N = G + 1.18, D = 0.82; // underside of the head, and how far its face is from the neck
  // the big white head
  k.node("head", [X, N, Z], () => k.group({ at: [X, N, Z] }, () => {
    k.box(2.3, 1.78, 1.6, WHITE, { r: 0.6, seg: 5, mat: "gloss" });
    k.extrude(rrect(1.86, 1.32, 0.44), 0.5, "#BAC4DE", { at: [0, 0.88, 0.34], bevel: 0.08, curve: 5 });
    k.extrude(rrect(1.66, 1.12, 0.36), 0.4, NAVY, { at: [0, 0.88, 0.47], bevel: 0.05, curve: 5, mat: "gloss" });
    for (const s of [-1, 1]) {
      k.cyl(0.36, 0.42, 0.3, BLUE, { at: [s * 1.06, 0.88, 0], rot: [0, 0, -s * Math.PI / 2], sides: 24, r: 0.1, mat: "gloss" });
      k.cyl(0.2, 0.22, 0.08, SKY, { at: [s * 1.33, 0.88, 0], rot: [0, 0, -s * Math.PI / 2], sides: 18, r: 0.03 });
      k.sphere(0.13, PINK, { at: [s * 0.6, 0.62, 0.865], squash: [1.1, 0.62, 0.2], detail: 12 });
    }
    // mouth: a round D with a tongue
    const m = new THREE.Shape(); m.moveTo(-0.15, 0); m.lineTo(0.15, 0); m.absarc(0, 0, 0.15, 0, -Math.PI, true);
    k.extrude(m, 0.05, "#FF5C7E", { at: [0, 0.62, 0.855], bevel: 0.015, curve: 10 });
    // shine on the screen
    k.tube([[-0.72, 1.14, 0.865], [-0.68, 1.27, 0.865], [-0.54, 1.33, 0.865]], 0.035, "#8FA3E6", { sides: 6 });
    // antenna, lamp off
    k.cyl(0.13, 0.17, 0.12, BLUE, { at: [0, 1.74, 0], sides: 14, r: 0.04 });
    k.cyl(0.07, 0.07, 0.4, STEEL, { at: [0, 1.78, 0], sides: 10, mat: "gloss" });
    k.sphere(0.21, "#D9A441", { at: [0, 2.24, 0], detail: 16, mat: "gloss" });
  }));
  // the lamp, on
  k.node("lamp", [X, N + 2.24, Z], () => k.group({ at: [X, N + 2.24, Z] }, () => {
    k.sphere(0.27, "#FFE99A", { detail: 16, mat: "glow" });
    k.extrude(star(0.54, 0.64, 8), 0.1, YELLOW, { at: [0, 0, -0.05], bevel: 0.03, curve: 1, mat: "glow" });
  }), { occlude: false });
  // what a full box throws, as in the game: hearts and gold stars
  const heart = new THREE.Shape(); heart.moveTo(0, -0.32); heart.bezierCurveTo(-0.6, 0.02, -0.38, 0.46, 0, 0.19); heart.bezierCurveTo(0.38, 0.46, 0.6, 0.02, 0, -0.32);
  k.node("joy", [B[0], G + 1.5, B[2]], () => {
    for (const [x, y, z, q, a] of [[2.3, 3.45, 0.5, 1.5, 0.15], [3.05, 3.3, 0.2, 0.9, -0.4]]) k.extrude(heart, 0.2, "#FF4F8B", { at: [x, y + 0.35, z], rot: [0, 0.2, a], scale: [q, q, 1.4], bevel: 0.045, curve: 14, mat: "gloss" });
    for (const [x, y, z, q, a] of [[3.0, 4.05, 0.3, 0.34, 0.3], [1.72, 4.05, 0.4, 0.24, -0.2]]) k.extrude(star(q, 0.55), 0.14, "#FFC629", { at: [x, y + 0.35, z], rot: [0, 0.2, a], bevel: 0.035, curve: 1, mat: "gloss" });
  }, { occlude: false, reach: 0.2 });
  // his eyes: happy in front, wide awake round the back
  const Y = [X, N + 0.94, Z + D - 0.22];
  k.node("eyes", Y, () => k.group({ at: Y }, () => {
    for (const s of [-1, 1]) {
      arch(k, 0.18, 0.062, "#FFFFFF", { at: [s * 0.4, -0.04, 0.275], mat: "glow" });
      k.group({ rot: [Math.PI, 0, 0] }, () => {
        k.sphere(0.27, "#FFFFFF", { at: [s * 0.4, 0, 0.27], squash: [0.92, 1, 0.2], detail: 16, mat: "glow" });
        k.sphere(0.2, "#3F8CFF", { at: [s * 0.385, 0, 0.3], squash: [1, 1, 0.25], detail: 14 });
        k.sphere(0.115, "#15204A", { at: [s * 0.38, 0, 0.335], squash: [1, 1, 0.25], detail: 12 });
        k.sphere(0.065, "#FFFFFF", { at: [s * 0.385 - 0.075, 0.09, 0.36], squash: [1, 1, 0.3], detail: 8, mat: "glow" });
      });
    }
  }), { occlude: false, reach: 0.05 });
}
