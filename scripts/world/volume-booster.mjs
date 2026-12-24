// Volume Booster: its own icon come to life, standing on a dial that goes from 100% to 600%.
// The horn points along +x, a little up and towards the viewer; AXIS in src/stage/toys/volume-booster.ts is the same direction.
import * as THREE from "three";

const BLUE = "#4A68EE", NAVY = "#2A3478", WHITE = "#FFFFFF", RED = "#FF434B", CORAL = "#FF6A70", GREEN = "#2FA86E", BEAK = "#FF8A3D";
const FRONT = 0.36; // where the dial is read, in radians from +z towards +x

export default function volumeBooster(k) {
  // foot, with the pointer that reads the dial
  k.cyl(2.18, 2.26, 0.26, WHITE, { sides: 40, r: 0.1 });
  k.group({ rot: [0, FRONT, 0] }, () => k.extrude([[-0.3, 0], [0.3, 0], [0, 0.38]], 0.34, RED, { at: [0, 0.08, 1.98], bevel: 0.05, mat: "gloss" }));

  // the dial: six marks round the side, a grip like a jar lid on top
  k.node("dial", [0, 0.6, 0], () => {
    k.lathe([[2, 0.2], [2, 1], [1.9, 1.04]], NAVY, { sides: 40, mat: "gloss" });
    const grip = Array.from({ length: 156 }, (_, i) => { const a = (i / 156) * Math.PI * 2, r = 2.08 + Math.cos(a * 26) * 0.05; return [Math.cos(a) * r, Math.sin(a) * r]; });
    k.extrude(grip, 0.26, NAVY, { at: [0, 1.0, 0], rot: [-Math.PI / 2, 0, 0], bevel: 0.05, mat: "gloss" });
    for (let i = 0; i < 6; i++) {
      [-0.3, -0.105, 0.09, 0.325].forEach((a, j) => k.group({ rot: [0, FRONT + i * 0.92 + a, 0] }, () => k.text(`${i + 1}00%`[j], 0.66, 0.16, i === 5 ? CORAL : WHITE, { at: [0, 0.4, 1.92], bevel: 0, curve: 3 })));
    }
  });

  // the blue block of the icon
  k.node("block", [0, 1.2, -0.65], () => k.box(3.7, 3.4, 1.5, BLUE, { at: [0, 1.2, -0.65], r: 0.62, seg: 4, edge: 0.55 }));

  k.group({ at: [-1.5, 2.72, 0.8], rot: [0, -0.36, -(Math.PI / 2 - 0.14)] }, () => {
    // the fat white loudspeaker
    k.node("horn", [0, 0, 0], () => {
      k.lathe([[0, 0], [0.62, 0], [0.76, 0.05], [0.82, 0.18], [0.82, 0.86], [0.85, 0.94], [1.04, 1.26], [1.24, 1.68], [1.4, 2.02], [1.46, 2.14], [1.45, 2.26], [1.36, 2.32], [1.27, 2.28], [1.24, 2.14], [0.8, 1.5], [0, 1.4]], WHITE, { sides: 40 });
      k.torus(0.83, 0.06, BLUE, { at: [0, 0.88, 0], rot: [Math.PI / 2, 0, 0], sides: 6, seg: 32, mat: "gloss" });
    });
    // the cone that thumps
    k.node("cone", [0, 1.6, 0], () => {
      k.lathe([[1.27, 2.16], [1.14, 2.1], [0.46, 1.62], [0, 1.6]], NAVY, { sides: 32 });
      k.sphere(0.44, RED, { at: [0, 1.68, 0], squash: [1, 0.72, 1], mat: "gloss", detail: 20 });
    });
    // sound rings, asleep in the ridges of the cone
    [[0.62, 1.78, CORAL], [0.84, 1.94, WHITE], [1.06, 2.1, BLUE]].forEach(([r, y, c], i) =>
      k.node(`ring${i + 1}`, [0, y, 0], () => k.torus(r, 0.1, c, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0], sides: 8, seg: 36, mat: "gloss" })));
  });

  // the neighbour, in ear defenders (like the badge it leaves its place, so neither bakes a shadow into the block)
  k.node("bird", [-1.05, 4.56, -0.55], () => k.group({ at: [-1.05, 4.56, -0.55], rot: [0, 0.35, 0], scale: 1.1 }, () => {
    for (const s of [-1, 1]) k.box(0.16, 0.08, 0.26, BEAK, { at: [s * 0.15, -0.01, 0.12], r: 0.03 });
    k.sphere(0.42, GREEN, { at: [0, 0.42, 0], squash: [1, 1.02, 0.98], detail: 20 });
    k.sphere(0.28, "#BFEBCB", { at: [0, 0.3, 0.2], squash: [1, 1, 0.8], detail: 14 });
    k.box(0.22, 0.1, 0.5, GREEN, { at: [0, 0.2, -0.5], rot: [0.35, 0, 0], r: 0.04 });
    for (const s of [-1, 1]) {
      k.sphere(0.08, WHITE, { at: [s * 0.15, 0.56, 0.35], detail: 10, mat: "gloss" });
      k.sphere(0.05, NAVY, { at: [s * 0.14, 0.56, 0.41], detail: 8, mat: "gloss" });
      k.group({ at: [s * 0.38, 0.52, 0], rot: [0, 0, -s * Math.PI / 2] }, () => k.cyl(0.19, 0.2, 0.17, RED, { sides: 16, r: 0.05, mat: "gloss" }));
    }
    k.torus(0.46, 0.05, NAVY, { at: [0, 0.5, 0], arc: Math.PI, sides: 7, seg: 16 });
    k.cone(0.1, 0.22, BEAK, { at: [0, 0.47, 0.38], rot: [Math.PI / 2 + 0.2, 0, 0], sides: 10, r: 0.02 });
  }), { occlude: false });

  // the red plus badge
  k.node("badge", [1.5, 4.55, 0.02], () => k.group({ at: [1.5, 4.55, 0.02], rot: [Math.PI / 2, 0, 0] }, () => {
    k.cyl(0.72, 0.72, 0.36, WHITE, { sides: 32, r: 0.1 });
    k.cyl(0.58, 0.58, 0.39, RED, { at: [0, 0.05, 0], sides: 28, r: 0.06, mat: "gloss" });
    k.box(0.68, 0.12, 0.2, WHITE, { at: [0, 0.42, 0], r: 0.05 });
    k.box(0.2, 0.12, 0.68, WHITE, { at: [0, 0.425, 0], r: 0.05 });
  }), { occlude: false });
}
