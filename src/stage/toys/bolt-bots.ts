import type { Object3D } from "three";
import type { Act } from "../rig";

const ease = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
/** Where each bolt starts: its hole in the plate, measured from its socket in the box. The middle one goes first, the top one last. */
const FROM = [[-3.7, 0.88, -0.44], [-3.844, 0.555, -0.44], [-5.356, 1.205, -0.44]], START = [0.02, 0.16, 0.3], TRIP = 0.25;
/** How far bolt `i` is on its way through the air. */
const way = (p: number, i: number) => ease(((p - START[i]) / TRIP - 0.2) / 0.58);

const fly = (o: Object3D, p: number, i: number) => {
  const x = (p - START[i]) / TRIP, out = ease(x / 0.28), into = ease((x - 0.72) / 0.28), m = way(p, i), air = Math.sin(m * Math.PI) ** 0.7; // up and over his head
  o.position.x += FROM[i][0] * (1 - m); o.position.y += FROM[i][1] * (1 - m) + air * 2.9; o.position.z += FROM[i][2] * (1 - m) + (out - into) * 0.6 + air * 0.6;
  o.rotateX(-m * Math.PI * 2); o.rotateZ((out + into) * Math.PI * 2);
};

/** One level of the game: three bolts leave the plate for the star box, the plate drops, everybody is happy. */
export const act: Act = (n, { p, t, poke }) => {
  fly(n.boltA, p, 0); fly(n.boltB, p, 1); fly(n.boltC, p, 2);

  // the plate swings on its last bolt, then slides down the board
  const swing = ease((p - 0.2) / 0.07), drop = ease((p - 0.35) / 0.1);
  n.plate.rotateZ(-swing * (0.95 + Math.sin((p - 0.2) * 90) * 0.35 * Math.max(0, 1 - (p - 0.2) / 0.16)) + drop * 0.5);
  n.plate.position.y -= drop * 0.18; n.plate.position.z += drop * 0.1;

  // won: the lamp comes on, Bolt jumps for joy, the box shuts its eyes and rocks
  const won = ease((p - 0.54) / 0.04), cheer = ease((p - 0.54) / 0.08), jump = Math.sin(ease((p - 0.56) / 0.28) * Math.PI) * 0.7, end = ease((p - 0.82) / 0.18);
  const rock = Math.sin(ease((p - 0.56) / 0.44) * Math.PI * 3) * 0.1 + end * 0.12, c = Math.cos(rock), s = Math.sin(rock);
  for (const o of [n.boxEyes, n.boltA, n.boltB, n.boltC]) {
    if (p < 0.56) break;
    const dx = o.position.x - n.box.position.x, dy = o.position.y - n.box.position.y;
    o.position.x = n.box.position.x + dx * c - dy * s; o.position.y = n.box.position.y + dx * s + dy * c; o.rotateZ(rock);
  }
  if (p >= 0.56) n.box.rotateZ(rock);
  n.boxEyes.rotateX((1 - won) * Math.PI);
  const joy = ease((p - 0.55) / 0.13); n.joy.scale.setScalar(Math.max(0.001, joy)); n.joy.position.y += (1 - joy) * -0.7 + end * 0.3 + Math.sin(t * 1.6) * 0.05; n.joy.rotateY((1 - joy) * -2.2);

  // Bolt watches every bolt go by; when clicked, his head unscrews and screws back on
  const look = way(p, 0) - ease((p - 0.2) / 0.06) + way(p, 1) - ease((p - 0.34) / 0.05) + way(p, 2), x = 1 - poke, on = poke > 0 ? 1 : 0;
  const spin = on * Math.PI * 2 * (1 + 2.6 * (x - 1) ** 3 + 1.6 * (x - 1) ** 2), yaw = look * (1 - won) * 0.45 + won * 0.3 + Math.sin(t * 0.9) * 0.04 + spin;
  for (const o of [n.body, n.armL, n.armR, n.head, n.eyes, n.lamp]) o.position.y += jump;
  for (const o of [n.head, n.eyes, n.lamp]) { o.position.y += Math.sin(t * 1.8) * 0.02 + on * Math.sin(x * Math.PI) * 0.6; o.rotateY(yaw); }
  n.eyes.position.x += Math.sin(yaw) * 0.6; n.eyes.position.z += (Math.cos(yaw) - 1) * 0.6;
  n.eyes.rotateX((1 - won) * Math.PI); n.eyes.scale.y = t % 3.4 < 0.12 && t > 1 ? 0.12 : 1;
  const wave = Math.sin(t * 1.8) * 0.05 + poke * 0.8;
  n.armL.rotateZ(-cheer * (1.35 - end * 0.9) - wave); n.armR.rotateZ(cheer * (1.35 + end * 0.2) + wave);
  n.lamp.scale.setScalar(0.3 + won * (0.7 + Math.sin(t * 3) * 0.06));
};
