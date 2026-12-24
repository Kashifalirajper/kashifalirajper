// Parcel Panic: the courier on his green bike, on a hump of road, about to meet a tower of parcels. He rides towards +x.
import * as THREE from "three";
import { C, rrect } from "./kit.mjs";

const NAVY = "#1B3A5E", GREEN = "#2FB765", CARD = "#C2834C", TAPE = "#F8EBD0", SKIN = "#BC774C", SHIRT = "#3F86F2", ROAD = "#4F5B6A", GRASS = "#7FCB58", YELLOW = "#FFCF45";
const R = 9, H = 1.05; // the road is the top of a circle of radius R; H is its highest point
const top = (x) => Math.sqrt(R * R - x * x) - R + H;

/** The strip of ground seen from the side: flat below, arched above. */
const hump = (w, lift) => {
  const s = new THREE.Shape(), c = 0.16;
  s.moveTo(-w + c, 0); s.lineTo(w - c, 0); s.quadraticCurveTo(w, 0, w, c); s.lineTo(w, top(w) + lift - c); s.quadraticCurveTo(w, top(w) + lift, w - c, top(w - c) + lift);
  for (let i = 11; i >= 1; i--) { const x = (w - c) * (i / 6 - 1); s.lineTo(x, top(x) + lift); }
  s.lineTo(-w + c, top(w - c) + lift); s.quadraticCurveTo(-w, top(w) + lift, -w, top(w) + lift - c); s.lineTo(-w, c); s.quadraticCurveTo(-w, 0, -w + c, 0);
  return s;
};

export default function deliveryEmpire(k) {
  /** Run fn standing on the road at x. */
  const on = (x, fn) => k.group({ at: [x, top(x), 0], rot: [0, 0, -Math.asin(x / R)] }, fn);

  // ground: grass, road, kerbs, dashes, zebra crossing
  k.extrude(hump(3.1, -0.1), 3.4, GRASS, { at: [0, 0, -1.7], bevel: 0.09, curve: 3 });
  k.extrude(hump(3.16, 0), 2.1, ROAD, { at: [0, 0, -1.05], bevel: 0.04, curve: 3 });
  for (const z of [-1.2, 1.04]) k.extrude(hump(3.2, 0.05), 0.16, C.cream, { at: [0, 0, z], bevel: 0.03, curve: 3 });
  for (const x of [-2.6, -1.6, -0.6, 0.4]) on(x, () => k.box(0.55, 0.05, 0.13, C.cream, { at: [0, -0.015, 0], r: 0.02 }));
  for (let i = 0; i < 5; i++) on(2.2, () => k.box(1.3, 0.05, 0.2, C.cream, { at: [0, -0.02, -0.8 + i * 0.4], r: 0.02 }));
  // traffic cone and bushes
  on(1.25, () => k.group({ at: [0, -0.1, 1.38], rot: [0, 0.3, 0] }, () => {
    k.box(0.42, 0.08, 0.42, C.orange, { r: 0.03 }); k.cyl(0.05, 0.16, 0.46, C.orange, { at: [0, 0.06, 0], sides: 14 }); k.cyl(0.095, 0.127, 0.13, C.cream, { at: [0, 0.22, 0], sides: 14, r: 0.01 });
  }));
  for (const [x, z, r] of [[-2.55, -1.32, 0.36], [-2.05, -1.38, 0.27], [2.7, 1.36, 0.22]]) k.sphere(r, "#3E9E57", { at: [x, top(x) + r * 0.5, z], squash: [1.1, 0.9, 0.9], detail: 14 });

  // snail mail: a snail with a parcel for a shell
  on(-1.7, () => k.group({ at: [0, -0.09, 1.44], rot: [0, 0.15, 0], scale: 1.4 }, () => {
    k.sphere(0.12, "#F792B8", { at: [0.06, 0.07, 0], squash: [2.7, 0.65, 1], detail: 12 }); k.sphere(0.1, "#F792B8", { at: [0.33, 0.2, 0], squash: [0.85, 1.5, 0.85], detail: 10 });
    for (const s of [-1, 1]) { k.box(0.025, 0.14, 0.025, "#F792B8", { at: [0.35, 0.28, s * 0.05], r: 1e-4, seg: 0 }); k.sphere(0.042, C.ink, { at: [0.36, 0.44, s * 0.055], detail: 7, mat: "gloss" }); }
    k.group({ at: [-0.05, 0.1, 0], rot: [0, 0, 0.12] }, () => { k.box(0.36, 0.3, 0.32, CARD, { r: 0.04 }); k.box(0.09, 0.15, 0.335, TAPE, { at: [0, 0.16, 0], r: 0.01 }); });
  }));

  const X = -0.15, Y = H - 0.065; // the bike's own origin: on the ground between its wheels
  k.group({ at: [X, Y, 0] }, () => {
    for (const [name, x] of [["wheelB", -0.95], ["wheelF", 1.05]]) k.node(name, [x, 0.6, 0], () => k.group({ at: [x, 0.6, 0] }, () => {
      k.torus(0.465, 0.135, C.ink, { sides: 10, seg: 28 });
      k.torus(0.35, 0.05, C.cream, { sides: 6, seg: 24 });
      for (let i = 0; i < 3; i++) k.group({ rot: [0, 0, (i * Math.PI) / 3] }, () => k.box(0.7, 0.06, 0.06, C.cream, { at: [0, -0.03, 0], r: 1e-4, seg: 0 }));
      k.cyl(0.11, 0.11, 0.3, YELLOW, { at: [0, 0, -0.15], rot: [Math.PI / 2, 0, 0], sides: 12, r: 0.03, mat: "gloss" });
      k.sphere(0.075, C.orange, { at: [0.22, 0, 0], squash: [1.2, 1, 0.8], detail: 8 }); // reflector, shows the wheel turning
    }));

    k.node("bike", [-0.95, 0.6, 0], () => {
      const g = { sides: 8, mat: "gloss" }, bar = (a, b, r = 0.085) => k.tube([a, b], r, GREEN, { ...g, seg: 2 });
      // frame
      bar([0.05, 0.55, 0], [-0.1, 1.3, 0]); bar([0.05, 0.55, 0], [0.78, 1.2, 0], 0.1); bar([-0.06, 1.12, 0], [0.74, 1.42, 0], 0.1);
      for (const z of [-0.17, 0.17]) { bar([-0.95, 0.6, z], [0.05, 0.55, z * 0.6], 0.06); bar([-0.95, 0.6, z], [-0.95, 1.26, z], 0.06); bar([1.05, 0.6, z], [0.84, 1.16, z], 0.07); }
      k.box(0.2, 0.14, 0.48, GREEN, { at: [0.81, 1.12, 0], rot: [0, 0, 0.3], r: 0.05, mat: "gloss" });
      k.tube([[0.8, 1.1, 0], [0.7, 1.5, 0], [0.62, 1.84, 0]], 0.08, GREEN, g);
      // chainring, chain guard
      for (const s of [-1, 1]) k.cyl(0.29, 0.29, 0.07, YELLOW, { at: [0.05, 0.55, s * 0.13 - 0.035], rot: [Math.PI / 2, 0, 0], sides: 18, r: 0.02, mat: "gloss" });
      // front mudguard and lamp
      k.torus(0.69, 0.055, GREEN, { at: [1.05, 0.6, 0], rot: [0, 0, 0.55], scale: [1, 1, 2.6], arc: 1.75, sides: 6, seg: 14, mat: "gloss" });
      k.cyl(0.19, 0.13, 0.22, NAVY, { at: [0.84, 1.42, 0], rot: [0, 0, -Math.PI / 2], sides: 16, mat: "gloss" }); k.sphere(0.155, "#FFF3C4", { at: [1.05, 1.42, 0], squash: [0.5, 1, 1], mat: "glow", detail: 14 });
      // handlebar, grips, saddle
      k.tube([[0.44, 1.92, -0.62], [0.62, 1.88, -0.36], [0.64, 1.84, 0], [0.62, 1.88, 0.36], [0.44, 1.92, 0.62]], 0.055, C.ink, { sides: 7 });
      k.box(0.5, 0.15, 0.36, C.ink, { at: [-0.1, 1.27, 0], r: 0.07, mat: "gloss" });
      // the big cargo box: rack, floor, walls, yellow rim, name
      const ring = (w, d, t, r) => { const s = rrect(w, d, r); s.holes.push(rrect(w - t * 2, d - t * 2, r * 0.6)); return s; };
      k.group({ at: [-1.24, 1.22, 0] }, () => {
        k.box(1.4, 0.1, 1.4, C.ink, { r: 0.03 });
        k.extrude(ring(1.5, 1.56, 0.09, 0.2), 0.94, NAVY, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.03, 0], bevel: 0.03, curve: 4 });
        k.extrude(ring(1.64, 1.7, 0.17, 0.24), 0.17, YELLOW, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.84, 0], bevel: 0.05, curve: 4, mat: "gloss" });
        k.text("PARCEL", 0.29, 0.05, YELLOW, { at: [0, 0.5, 0.765], bevel: 0 }); k.text("PANIC", 0.29, 0.05, C.cream, { at: [0, 0.17, 0.765], bevel: 0 });
        for (const s of [-1, 1]) k.sphere(0.09, "#F2483F", { at: [-0.76, 0.22, s * 0.5], squash: [0.5, 1, 1], detail: 10, mat: "gloss" });
      });
    });

    // legs: the near one starts at the top of the turn, the far one at the bottom; feet stand on the pedals
    const leg = (name, z, foot, knee) => k.node(name, [0.05, 1.45, z], () => {
      k.tube([[0.02, 1.47, z], knee, [0.03, foot + 0.12, z]], 0.155, NAVY, { sides: 9, seg: 9 }); k.sphere(0.17, NAVY, { at: [0.02, 1.47, z], detail: 10 });
      k.box(0.44, 0.2, 0.25, C.ink, { at: [0.12, foot, z + Math.sign(z) * 0.02], r: 0.09 }); k.box(0.46, 0.07, 0.27, C.cream, { at: [0.12, foot - 0.03, z + Math.sign(z) * 0.02], r: 0.03 });
      k.box(0.2, 0.06, 0.24, YELLOW, { at: [0.05, foot - 0.08, z], r: 0.02 });
    });
    leg("legR", -0.3, 0.36 + 0.06, [0.24, 0.95, -0.3]);
    leg("legL", 0.3, 0.74 + 0.06, [0.5, 1.22, 0.32]);

    k.node("body", [0.02, 1.4, 0], () => {
      k.group({ at: [0, 1.36, 0], rot: [0, 0, -0.2] }, () => {
        k.lathe([[0, 0], [0.28, 0], [0.39, 0.1], [0.41, 0.36], [0.37, 0.7], [0.24, 0.92], [0, 0.98]], SHIRT, { sides: 22 });
        k.torus(0.4, 0.05, YELLOW, { at: [0, 0.2, 0], rot: [Math.PI / 2, 0, 0], sides: 6, seg: 24 });
        for (const z of [-0.19, 0.19]) k.tube([[0.37, 0.2, z], [0.37, 0.55, z], [0.23, 0.86, z], [0, 0.95, z], [-0.23, 0.86, z], [-0.37, 0.55, z], [-0.37, 0.2, z]], 0.055, NAVY, { sides: 6, seg: 16 });
        k.cyl(0.17, 0.2, 0.3, SKIN, { at: [0, 0.85, 0], sides: 12 });
      });
      // arms down to the grips
      for (const s of [-1, 1]) {
        k.tube([[0.14, 2.12, s * 0.3], [0.2, 1.98, s * 0.5], [0.3, 1.86, s * 0.6]], 0.145, SHIRT, { sides: 9, seg: 6 }); k.sphere(0.165, SHIRT, { at: [0.14, 2.12, s * 0.3], detail: 10 });
        k.tube([[0.26, 1.9, s * 0.57], [0.36, 1.86, s * 0.62], [0.5, 1.93, s * 0.55]], 0.1, SKIN, { sides: 8, seg: 5 }); k.sphere(0.15, SKIN, { at: [0.52, 1.94, s * 0.54], detail: 12 });
      }
    });

    // head: looks where he rides, turned a little to us
    const face = (fn) => k.group({ at: [0.3, 2.82, 0], rot: [0, 0.8, 0] }, fn);
    k.node("head", [0.24, 2.36, 0], () => face(() => {
      k.sphere(0.58, SKIN, { squash: [1, 0.95, 0.97], detail: 24 });
      k.lathe([[0, 0.6], [0.16, 0.58], [0.31, 0.52], [0.44, 0.42], [0.54, 0.28], [0.6, 0.12], [0.61, -0.04], [0.54, -0.06]], "#33201A", { rot: [-0.38, 0, 0], sides: 22, scale: [1.03, 0.99, 1.03] }); // hair
      for (const [x, z] of [[0, 0.2], [0.14, 0.08], [-0.13, 0.1]]) k.sphere(0.11, "#33201A", { at: [x, 0.53, z], detail: 8 });
      for (const s of [-1, 1]) {
        k.sphere(0.15, SKIN, { at: [s * 0.57, -0.07, 0], squash: [0.6, 1, 0.9], detail: 12 });
        k.sphere(0.165, C.white, { at: [s * 0.2, -0.01, 0.465], squash: [0.88, 1.12, 0.6], detail: 14, mat: "gloss" });
        k.sphere(0.088, C.ink, { at: [s * 0.18, -0.02, 0.555], squash: [0.9, 1.15, 0.5], detail: 12, mat: "gloss" });
        k.sphere(0.028, C.white, { at: [s * 0.18 - 0.03, 0.025, 0.597], detail: 6, mat: "glow" });
        k.sphere(0.09, "#EE8058", { at: [s * 0.37, -0.22, 0.4], squash: [1, 0.7, 0.4], detail: 10 });
      }
      k.sphere(0.08, "#A55F38", { at: [0, -0.13, 0.57], detail: 10 });
      // open smile with teeth
      const mouth = new THREE.Shape(); mouth.moveTo(-0.17, 0); mouth.lineTo(0.17, 0); mouth.quadraticCurveTo(0.15, -0.19, 0, -0.19); mouth.quadraticCurveTo(-0.15, -0.19, -0.17, 0);
      k.extrude(mouth, 0.1, "#5A1F1C", { at: [0, -0.22, 0.45], rot: [0.32, 0, 0], bevel: 0.015, curve: 5 }); k.box(0.26, 0.055, 0.05, C.white, { at: [0, -0.285, 0.51], rot: [0.32, 0, 0], r: 0.015 });
    }));

    // the tower: four parcels, one for each district of the game, the smallest on top
    const T = 2.4, base = top(T - 0.02) - Y;
    const parcel = (name, x, y, w, h, yaw, color, sign) => k.node(name, [x, base + y + h / 2, 0], () => k.group({ at: [x, base + y, 0], rot: [0, yaw, 0] }, () => {
      k.box(w, h, w, CARD, { r: 0.07, seg: 2 });
      // tape over the lid and down two sides
      k.box(w * 0.22, h * 0.36, w + 0.03, TAPE, { at: [0, h * 0.64 + 0.018, 0], r: 0.02 });
      // label with the district's colour and shape, and a barcode
      const lw = w * 0.62, lh = h * 0.52;
      k.group({ at: [0, h * 0.08, w / 2] }, () => {
        k.box(lw, lh, 0.05, C.cream, { at: [0, 0, 0.01], r: 0.015 }); k.box(lw, lh * 0.55, 0.05, color, { at: [0, lh * 0.45, 0.02], r: 0.015 });
        k.extrude(sign, 0.04, C.cream, { at: [0, lh * 0.725, 0.04], bevel: 0, scale: [lh * 0.2, lh * 0.2, 1], curve: 5 });
        for (let i = 0; i < 6; i++) k.box([0.05, 0.025, 0.04][i % 3], lh * 0.26, 0.03, C.ink, { at: [lw * (i - 2.5) * 0.14, lh * 0.1, 0.045], r: 1e-4, seg: 0 });
      });
      k.group({ at: [w / 2, h * 0.32, 0], rot: [0, Math.PI / 2, 0] }, () => { k.cyl(w * 0.2, w * 0.2, 0.05, color, { rot: [Math.PI / 2, 0, 0], sides: 18, r: 0.01 }); k.extrude(sign, 0.04, C.cream, { at: [0, 0, 0.035], bevel: 0, scale: [w * 0.11, w * 0.11, 1], curve: 5 }); });
    }));
    const dot = new THREE.Shape(); dot.absarc(0, 0, 1, 0, Math.PI * 2);
    const tx = T - X;
    parcel("parcel1", tx, 0, 1.14, 1.02, 0.08, "#22B573", dot);
    parcel("parcel2", tx - 0.12, 1.0, 1.06, 0.92, -0.2, "#F28A1D", [[-1, -0.8], [1, -0.8], [0, 1]]);
    parcel("parcel3", tx + 0.12, 1.9, 0.98, 0.86, 0.25, "#3470E8", [[-0.85, -0.85], [0.85, -0.85], [0.85, 0.85], [-0.85, 0.85]]);
    parcel("parcel4", tx - 0.06, 2.74, 0.9, 0.8, -0.12, "#A35BE8", [[0, -1.15], [1, 0], [0, 1.15], [-1, 0]]);

    // bell on the handlebar
    k.node("bell", [0.6, 1.9, 0.24], () => { k.lathe([[0, 0], [0.2, 0], [0.21, 0.04], [0.18, 0.14], [0.1, 0.2], [0, 0.22]], YELLOW, { at: [0.6, 1.92, 0.24], sides: 18, mat: "gloss" }); k.sphere(0.05, C.orange, { at: [0.6, 2.15, 0.24], detail: 8 }); });

    // flat cap with the yellow badge
    k.node("hat", [0.3, 3.1, 0], () => face(() => k.group({ at: [0, 0.05, -0.03], rot: [-0.1, 0, 0] }, () => {
      k.sphere(0.63, NAVY, { at: [0, 0.3, -0.05], squash: [1.03, 0.52, 1.06], rot: [0.1, 0, 0], detail: 24 });
      k.cyl(0.575, 0.6, 0.16, "#12283F", { at: [0, 0.17, -0.02], rot: [0.05, 0, 0], sides: 26 });
      k.sphere(0.42, "#12283F", { at: [0, 0.2, 0.5], squash: [1.05, 0.16, 0.72], rot: [0.1, 0, 0], detail: 18, mat: "gloss" });
      k.cyl(0.13, 0.13, 0.08, YELLOW, { at: [0, 0.4, 0.53], rot: [Math.PI / 2 - 0.5, 0, 0], sides: 16, r: 0.02, mat: "gloss" });
      k.sphere(0.08, NAVY, { at: [0, 0.64, -0.05], squash: [1, 0.6, 1], detail: 8 });
    })));
  });
}
