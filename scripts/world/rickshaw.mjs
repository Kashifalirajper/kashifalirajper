// The delivery rickshaw: the visitor's vehicle. Forward is +z, wheels touch y = 0.
import * as THREE from "three";
import { C } from "./kit.mjs";

export default function rickshaw(k) {
  const wheel = (name, x, z) =>
    k.node(name, [x, 0.3, z], () => {
      k.group({ at: [x, 0.3, z], rot: [0, 0, Math.PI / 2] }, () => {
        k.cyl(0.3, 0.3, 0.2, C.ink, { at: [0, -0.1, 0], sides: 24, r: 0.06 });
        k.cyl(0.17, 0.17, 0.23, C.yellow, { at: [0, -0.115, 0], sides: 18, r: 0.03, mat: "gloss" });
        for (let i = 0; i < 5; i++) k.box(0.05, 0.25, 0.09, C.orange, { at: [Math.cos(i * 1.2566) * 0.1, -0.125, Math.sin(i * 1.2566) * 0.1], rot: [0, -i * 1.2566, 0], r: 0.01 });
      });
    });
  wheel("wheelF", 0, 1.12);
  wheel("wheelL", -0.62, -0.72);
  wheel("wheelR", 0.62, -0.72);

  k.node("body", [0, 0.3, 0], () => {
    // tub
    k.box(1.34, 0.16, 2.1, C.blueDeep, { at: [0, 0.32, -0.25], r: 0.06 });
    k.box(1.4, 0.52, 1.02, C.blue, { at: [0, 0.42, -0.82], r: 0.16, mat: "gloss" });
    // nose
    const nose = new THREE.Shape();
    nose.moveTo(0.2, 0.4); nose.lineTo(1.12, 0.4); nose.quadraticCurveTo(1.44, 0.52, 1.36, 0.86); nose.quadraticCurveTo(1.3, 1.1, 1.06, 1.18); nose.lineTo(0.94, 1.18); nose.lineTo(0.72, 0.5); nose.lineTo(0.2, 0.5);
    k.extrude(nose, 0.92, C.blue, { rot: [0, -Math.PI / 2, 0], at: [0.46, 0, 0], bevel: 0.08, mat: "gloss" });
    k.box(0.5, 0.1, 0.55, C.orange, { at: [0, 0.52, 1.14], r: 0.05, mat: "gloss" }); // mudguard
    // headlight and indicators
    k.group({ at: [0, 0.86, 1.32], rot: [Math.PI / 2 - 0.12, 0, 0] }, () => { k.cyl(0.17, 0.15, 0.12, C.yellow, { sides: 20, mat: "gloss" }); k.cyl(0.125, 0.125, 0.04, C.paper, { at: [0, 0.1, 0], sides: 18, mat: "glow" }); });
    for (const s of [-1, 1]) k.sphere(0.06, C.orange, { at: [s * 0.36, 0.92, 1.24], mat: "glow", detail: 10 });
    // truck-art face: petals round the lamp
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; k.sphere(0.045, i % 2 ? C.pink : C.cream, { at: [Math.cos(a) * 0.235, 0.86 + Math.sin(a) * 0.235, 1.345 - Math.sin(a) * 0.03], squash: [1, 1, 0.5], detail: 8 }); }
    // windscreen frame and glass
    for (const s of [-1, 1]) k.box(0.06, 0.72, 0.07, C.ink, { at: [s * 0.48, 1.12, 1.0], rot: [-0.2, 0, 0], r: 0.02 });
    k.box(0.9, 0.56, 0.03, C.sky, { at: [0, 1.2, 0.985], rot: [-0.2, 0, 0], r: 0.01, mat: "gloss" });
    // handlebar, driver seat, passenger bench
    k.tube([[-0.3, 1.12, 0.72], [0, 1.08, 0.82], [0.3, 1.12, 0.72]], 0.03, C.ink, { sides: 6 });
    k.box(0.66, 0.2, 0.42, C.orange, { at: [0, 0.6, 0.3], r: 0.08 });
    k.box(1.1, 0.24, 0.5, C.orange, { at: [0, 0.78, -0.72], r: 0.09 });
    k.box(1.1, 0.5, 0.16, C.orange, { at: [0, 0.94, -1.06], rot: [-0.14, 0, 0], r: 0.07 });
    // posts
    for (const s of [-1, 1]) for (const z of [-1.18, -0.3]) k.box(0.06, 0.82, 0.06, C.ink, { at: [s * 0.62, 0.92, z], r: 0.02 });
    // canopy: a soft arch over the cab
    const arch = new THREE.Shape();
    arch.moveTo(-0.74, 0); arch.lineTo(-0.74, 0.12); arch.quadraticCurveTo(-0.7, 0.42, -0.3, 0.46); arch.lineTo(0.3, 0.46); arch.quadraticCurveTo(0.7, 0.42, 0.74, 0.12); arch.lineTo(0.74, 0); arch.lineTo(0.64, 0); arch.quadraticCurveTo(0.6, 0.32, 0.28, 0.35); arch.lineTo(-0.28, 0.35); arch.quadraticCurveTo(-0.6, 0.32, -0.64, 0); arch.closePath();
    k.extrude(arch, 2.24, C.yellow, { at: [0, 1.62, -1.32], bevel: 0.03 });
    k.box(1.36, 0.6, 0.05, C.yellow, { at: [0, 1.34, -1.28], r: 0.02 });
    // canopy piping and scalloped fringe
    for (const z of [-1.32, -0.2, 0.92]) k.tube([[-0.75, 1.66, z], [-0.7, 1.98, z], [-0.32, 2.1, z], [0.32, 2.1, z], [0.7, 1.98, z], [0.75, 1.66, z]], 0.03, z === -0.2 ? C.pink : C.orange, { sides: 6, tension: 0.4 });
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) k.sphere(0.1, [C.pink, C.cream, C.purple][i % 3], { at: [s * 0.72, 1.6, -1.2 + i * 0.25], squash: [0.35, 1, 1], detail: 10 });
    // truck-art flanks: a row of diamonds and dots
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        k.box(0.05, 0.15, 0.15, [C.yellow, C.pink, C.yellow, C.pink][i], { at: [s * 0.7, 0.62, -1.2 + i * 0.26], rot: [Math.PI / 4, 0, 0], r: 0.01 });
        k.sphere(0.03, C.cream, { at: [s * 0.725, 0.52, -1.07 + i * 0.26], detail: 6 });
      }
      k.box(0.04, 0.05, 1.0, C.orange, { at: [s * 0.695, 0.8, -0.82], r: 0.01 });
      k.sphere(0.07, C.ink, { at: [s * 0.66, 1.5, 0.92], squash: [0.7, 1, 0.4], detail: 10 }); // mirror
    }
    // tail: plate and lights
    k.box(0.62, 0.17, 0.04, C.cream, { at: [0, 0.5, -1.36], r: 0.02 });
    k.text("KHI 2021", 0.115, 0.03, C.ink, { at: [0, 0.545, -1.38], rot: [0, Math.PI, 0], bevel: 0.002 });
    for (const s of [-1, 1]) k.sphere(0.06, C.pink, { at: [s * 0.52, 0.6, -1.33], mat: "glow", detail: 8 });
    // roof rack
    for (const s of [-1, 1]) k.tube([[s * 0.42, 2.16, -1.05], [s * 0.42, 2.2, -0.2], [s * 0.42, 2.16, 0.6]], 0.03, C.ink, { sides: 6 });
    for (const z of [-0.95, -0.2, 0.5]) k.box(0.86, 0.05, 0.06, C.ink, { at: [0, 2.13, z], r: 0.02 });
  });
  k.node("parcel", [0, 2.18, -0.22], () => k.parcel([0, 2.18, -0.22], 0.86));
}
