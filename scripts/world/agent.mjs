// The agent: a robot at its workbench with one tool for every step it takes. It faces +z.
import * as THREE from "three";
import { C, rrect } from "./kit.mjs";

const CREAM = "#FFF6E3", SHADE = "#F1DDB8", FACE = "#221A3A", ORANGE = "#FF7A33", YELLOW = "#FFD043", PINK = "#FF5FA2", EYE = "#FFE27A";
const TOP = 1.4; // height of the bench

export default function agent(k) {
  const flat = [Math.PI / 2, 0, 0]; // lays a cylinder on its side, facing +z
  const free = { occlude: false }; // tools move about, so they leave no baked shadow behind

  // --- workbench: orange cabinet, thick yellow top, four name plates ---
  k.box(4.9, 1.2, 1.45, ORANGE, { at: [0, 0.06, 0.55], r: 0.18, seg: 3 });
  k.box(4.6, 0.2, 1.2, "#C94E17", { at: [0, 0, 0.55], r: 0.05 });
  k.box(5.4, 0.26, 1.8, YELLOW, { at: [0, TOP - 0.26, 0.55], r: 0.12, seg: 3 });
  for (const [x, w, name] of [[-1.82, 0.88, "TAGS"], [-0.68, 1.06, "CHECK"], [0.56, 1.1, "RESULT"], [1.76, 1.0, "PLACES"]]) {
    k.box(w + 0.1, 0.46, 0.07, CREAM, { at: [x, 0.46, 1.25], r: 0.03 });
    k.text(name, 0.22, 0.04, FACE, { at: [x, 0.61, 1.31], bevel: 0, curve: 2 });
  }
  // stand for the tags, tray for the stamp
  k.cyl(0.3, 0.34, 0.12, PINK, { at: [-2.0, TOP - 0.02, 0.35], sides: 18 }); k.cyl(0.055, 0.055, 1.5, PINK, { at: [-2.0, TOP, 0.35], sides: 8 });
  k.tube([[-2.0, TOP + 1.42, 0.35], [-2.0, TOP + 1.56, 0.42], [-2.0, TOP + 1.5, 0.62], [-2.0, TOP + 1.42, 0.66]], 0.055, PINK, { sides: 7 });
  k.cyl(0.36, 0.38, 0.1, FACE, { at: [1.12, TOP - 0.02, 1.0], sides: 20, r: 0.03 });

  // --- robot: one big wheel, bean body ---
  k.node("body", [0, 0.6, -0.95], () => {
    k.sphere(0.58, FACE, { at: [0, 0.58, -0.95], squash: [0.62, 1, 1], detail: 22 });
    for (const s of [-1, 1]) k.cyl(0.26, 0.3, 0.14, YELLOW, { at: [s * 0.36 - s * 0.05, 0.58, -0.95], rot: [0, 0, -s * Math.PI / 2], sides: 18, mat: "gloss" });
    k.lathe([[0, 0.85], [0.6, 0.85], [0.86, 1.02], [0.98, 1.4], [0.94, 2.0], [0.72, 2.45], [0.36, 2.62], [0, 2.64]], CREAM, { at: [0, 0, -0.95], sides: 30, scale: [1, 1, 0.82] });
    k.torus(0.955, 0.06, ORANGE, { at: [0, 1.2, -0.95], rot: flat, scale: [1, 0.82, 1], sides: 6, seg: 30 });
    k.cyl(0.24, 0.3, 1.1, SHADE, { at: [0, 2.5, -0.9], sides: 16 }); // long neck, for when the head jumps
    // heart lamp on the chest, shoulder caps
    k.cyl(0.2, 0.2, 0.1, YELLOW, { at: [0.42, 2.12, -0.31], rot: [flat[0] - 0.25, 0, 0.35], sides: 16, r: 0.03, mat: "gloss" });
    for (const s of [-1, 1]) k.sphere(0.34, ORANGE, { at: [s * 0.98, 2.1, -0.8], squash: [0.85, 1, 1], detail: 16, mat: "gloss" });
  });

  // --- arms: straight hoses along +z with a mitten at the end, so the act can aim and stretch them ---
  for (const s of [-1, 1]) k.node(s < 0 ? "armL" : "armR", [s * 1.02, 2.1, -0.8], () => k.group({ at: [s * 1.02, 2.1, -0.8] }, () => {
    k.cyl(0.13, 0.13, 1.15, SHADE, { rot: flat, sides: 12, r: 0.02 });
    for (let i = 0; i < 6; i++) k.torus(0.135, 0.045, i % 2 ? ORANGE : CREAM, { at: [0, 0, 0.32 + i * 0.13], sides: 6, seg: 14 });
    k.cyl(0.2, 0.17, 0.16, ORANGE, { at: [0, 0, 1.06], rot: flat, sides: 14, mat: "gloss" });
    k.sphere(0.25, CREAM, { at: [0, 0, 1.36], squash: [0.85, 0.9, 1.05], detail: 16 });
    k.sphere(0.12, CREAM, { at: [-s * 0.2, 0.1, 1.3], squash: [0.8, 0.9, 1.4], rot: [0, -s * 0.4, 0], detail: 10 });
  }));

  // --- head: a soft box with a dark face, ears, cheeks and a smile ---
  k.node("head", [0, 2.85, -0.85], () => {
    k.box(2.5, 1.75, 1.6, CREAM, { at: [0, 2.85, -0.85], r: 0.48, seg: 3 });
    k.extrude(rrect(2.06, 1.32, 0.42), 0.14, FACE, { at: [0, 3.74, -0.14], bevel: 0.05, curve: 4, mat: "gloss" });
    for (const s of [-1, 1]) {
      k.cyl(0.4, 0.44, 0.24, ORANGE, { at: [s * 1.2, 3.72, -0.85], rot: [0, 0, -s * Math.PI / 2], sides: 22, r: 0.06, mat: "gloss" });
      k.cyl(0.2, 0.22, 0.16, YELLOW, { at: [s * 1.38, 3.72, -0.85], rot: [0, 0, -s * Math.PI / 2], sides: 16, r: 0.05, mat: "gloss" });
      k.sphere(0.13, PINK, { at: [s * 0.74, 3.42, -0.005], squash: [1.1, 0.7, 0.25], detail: 12, mat: "glow" });
    }
    k.torus(0.17, 0.045, EYE, { at: [0, 3.47, 0.01], rot: [0, 0, Math.PI + 0.3], arc: Math.PI - 0.6, sides: 6, seg: 12, mat: "glow" });
    k.cyl(0.24, 0.3, 0.14, ORANGE, { at: [0, 4.56, -0.85], sides: 16, r: 0.05, mat: "gloss" });
  });

  // --- tools ---
  // map with nine pins, one for each place it finds
  k.node("map", [2.0, TOP + 0.05, 0.35], () => k.group({ at: [2.0, TOP + 0.02, 0.35], rot: [-0.22, 0, 0] }, () => {
    for (let i = 0; i < 3; i++) k.group({ at: [(i - 1) * 0.46, 0, 0], rot: [0, i % 2 ? 0.28 : -0.28, 0] }, () => { k.box(0.49, 1.2, 0.07, CREAM, { r: 0.02 }); k.box(0.43, 1.08, 0.04, ["#8FD9A8", "#A9DDF7", "#8FD9A8"][i], { at: [0, 0.06, 0.03], r: 0.01 }); });
    k.tube([[-0.62, 0.35, 0.1], [-0.3, 0.55, 0.12], [0.05, 0.42, 0.12], [0.35, 0.7, 0.14], [0.62, 0.9, 0.1]], 0.035, CREAM, { sides: 5, seg: 16 });
    [[-0.58, 0.85], [-0.42, 0.42], [-0.3, 0.98], [-0.1, 0.68], [0.06, 0.24], [0.16, 0.95], [0.36, 0.5], [0.5, 1.05], [0.6, 0.66]].forEach(([x, y], i) => { const c = [PINK, ORANGE, YELLOW][i % 3]; k.sphere(0.085, c, { at: [x, y + 0.13, 0.2], detail: 8, mat: "gloss" }); k.add(new THREE.ConeGeometry(0.06, 0.16, 6, 1, true), c, { at: [x, y + 0.02, 0.17], rot: [Math.PI + 0.3, 0, 0] }); });
  }), free);
  // two tags on a ring: a bowl of ramen and a record
  k.node("tags", [-2.0, TOP + 1.42, 0.66], () => {
    const tag = (x, color, tilt, fn) => k.group({ at: [-2.0, TOP + 1.36, 0.68 + x * 0.2], rot: [0, 0, tilt] }, () => {
      const s = new THREE.Shape(); s.moveTo(-0.17, 0.02); s.lineTo(0.17, 0.02); s.lineTo(0.34, -0.2); s.lineTo(0.34, -0.92); s.lineTo(-0.34, -0.92); s.lineTo(-0.34, -0.2); s.closePath();
      k.extrude(s, 0.12, color, { bevel: 0.04 }); k.torus(0.07, 0.03, CREAM, { at: [0, -0.12, 0.12], sides: 5, seg: 12 }); k.group({ at: [0, -0.55, 0.12] }, fn);
    });
    k.torus(0.13, 0.035, CREAM, { at: [-2.0, TOP + 1.4, 0.7], sides: 6, seg: 16 });
    tag(-0.3, PINK, -0.66, () => { k.cyl(0.22, 0.22, 0.05, FACE, { rot: flat, sides: 20, r: 0.01, mat: "gloss" }); k.cyl(0.09, 0.09, 0.05, YELLOW, { at: [0, 0, 0.03], rot: flat, sides: 12, r: 0.01 }); });
    tag(0.6, CREAM, 0.42, () => {
      const bowl = new THREE.Shape(); bowl.moveTo(-0.24, 0.02); bowl.lineTo(0.24, 0.02); bowl.quadraticCurveTo(0.2, -0.24, 0.09, -0.24); bowl.lineTo(-0.09, -0.24); bowl.quadraticCurveTo(-0.2, -0.24, -0.24, 0.02);
      k.extrude(bowl, 0.08, ORANGE, { bevel: 0.01, curve: 5 }); for (let i = 0; i < 3; i++) k.sphere(0.075, YELLOW, { at: [(i - 1) * 0.11, 0.04, 0.04], detail: 8 }); k.box(0.03, 0.36, 0.03, FACE, { at: [0.1, 0, 0.03], rot: [0, 0, -0.5], r: 0.01 });
    });
  });
  // magnifying glass: an open ring, the eye grows behind it
  k.node("lens", [-0.72, TOP + 0.1, 1.08], () => k.group({ at: [-0.72, TOP + 0.09, 1.08], rot: [-Math.PI / 2 + 0.05, 0, -1.1] }, () => {
    k.torus(0.44, 0.085, YELLOW, { sides: 7, seg: 26, mat: "gloss" }); k.capsule(0.1, 0.5, PINK, { at: [0, -1.1, 0], sides: 10 }); k.cyl(0.08, 0.08, 0.2, YELLOW, { at: [0, -0.56, 0], sides: 10, mat: "gloss" });
  }), free);
  // rubber stamp
  k.node("stamp", [1.12, TOP + 0.08, 1.0], () => k.group({ at: [1.12, TOP + 0.08, 1.0] }, () => {
    k.cyl(0.29, 0.29, 0.1, PINK, { sides: 20, r: 0.03 }); k.cyl(0.24, 0.32, 0.18, ORANGE, { at: [0, 0.08, 0], sides: 20, r: 0.04, mat: "gloss" }); k.cyl(0.09, 0.14, 0.36, YELLOW, { at: [0, 0.22, 0], sides: 12, mat: "gloss" }); k.sphere(0.2, YELLOW, { at: [0, 0.68, 0], squash: [1, 0.85, 1], detail: 14, mat: "gloss" });
  }), free);

  // the board it works on: the request on the front, the plan with its eight stops on the back
  const at = [0, 2.1, 0.5];
  k.node("card", at, () => k.group({ at }, () => {
    k.extrude(rrect(1.5, 1.14, 0.14), 0.12, PINK, { at: [0, 0, -0.06], bevel: 0.03, curve: 4 });
    k.box(1.3, 0.94, 0.03, C.white, { at: [0, -0.47, 0.055], r: 0.01 }); k.box(1.3, 0.94, 0.03, C.white, { at: [0, -0.47, -0.085], r: 0.01 });
    // front: sun for the trip, record, bowl, and a line of writing
    k.cyl(0.16, 0.16, 0.05, YELLOW, { at: [-0.42, 0.17, 0.08], rot: flat, sides: 16, r: 0.01 }); for (let i = 0; i < 8; i++) k.group({ at: [-0.42, 0.17, 0.09], rot: [0, 0, (i * Math.PI) / 4] }, () => k.box(0.04, 0.07, 0.03, ORANGE, { at: [0, 0.19, 0], r: 1e-4, seg: 0 }));
    k.cyl(0.21, 0.21, 0.05, FACE, { at: [0.02, 0.17, 0.08], rot: flat, sides: 20, r: 0.01, mat: "gloss" }); k.cyl(0.08, 0.08, 0.05, PINK, { at: [0.02, 0.17, 0.1], rot: flat, sides: 12, r: 0.01 });
    const bowl = new THREE.Shape(); bowl.absarc(0, 0, 0.2, Math.PI, Math.PI * 2); bowl.closePath();
    k.extrude(bowl, 0.06, ORANGE, { at: [0.45, 0.17, 0.07], bevel: 0.01, curve: 6 }); for (let i = 0; i < 3; i++) k.sphere(0.06, YELLOW, { at: [0.36 + i * 0.09, 0.2, 0.1], detail: 8 });
    for (const [w, y] of [[1.0, -0.2], [0.66, -0.34]]) k.box(w, 0.07, 0.03, "#B9A8E6", { at: [-0.52 + w / 2, y, 0.065], r: 1e-4, seg: 0 });
    // back: eight stops, seven ticked green and one still open
    k.group({ rot: [0, Math.PI, 0] }, () => { for (let i = 0; i < 8; i++) { const x = i < 4 ? -0.56 : -0.08, y = 0.31 - (i % 4) * 0.2; k.box(0.13, 0.13, 0.05, i === 6 ? ORANGE : "#2FB585", { at: [x, y - 0.065, 0.11], r: 1e-4, seg: 0 }); k.box(0.26, 0.07, 0.03, "#A996E0", { at: [x + 0.24, y - 0.035, 0.11], r: 1e-4, seg: 0 }); } });
  }), free);
  // the stamped mark, on the back of the board
  k.node("mark", at, () => k.group({ at: [at[0] - 0.4, at[1] - 0.16, at[2]], rot: [0, Math.PI, 0.16] }, () => {
    k.cyl(0.33, 0.33, 0.05, PINK, { at: [0, 0, 0.11], rot: flat, sides: 24, r: 0.015 }); k.torus(0.265, 0.018, CREAM, { at: [0, 0, 0.165], sides: 4, seg: 24 });
    k.extrude([[-0.2, 0.02], [-0.11, 0.11], [-0.04, 0.03], [0.14, 0.22], [0.23, 0.13], [-0.04, -0.15]], 0.06, CREAM, { at: [-0.01, -0.03, 0.14], bevel: 0.01 });
  }), free);

  // --- antenna: spring and lamp ---
  k.node("antenna", [0, 4.65, -0.85], () => k.group({ at: [0, 4.66, -0.85] }, () => {
    const pts = []; for (let i = 0; i <= 24; i++) pts.push([Math.cos(i * 0.9) * 0.1, i * 0.021, Math.sin(i * 0.9) * 0.1]);
    k.tube(pts, 0.03, YELLOW, { sides: 5, seg: 60 }); k.sphere(0.23, PINK, { at: [0, 0.66, 0], detail: 18, mat: "gloss" }); k.sphere(0.07, C.white, { at: [-0.08, 0.76, 0.15], squash: [1.2, 0.8, 0.5], detail: 8, mat: "glow" });
  }));
  // eyes, last to light up
  for (const s of [-1, 1]) k.node(s < 0 ? "eyeL" : "eyeR", [s * 0.44, 3.78, 0.02], () => k.extrude(rrect(0.32, 0.5, 0.16), 0.06, EYE, { at: [s * 0.44, 3.78, -0.01], bevel: 0.015, curve: 4, mat: "glow" }));
}
