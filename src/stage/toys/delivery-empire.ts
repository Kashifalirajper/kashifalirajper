import type { Object3D } from "three";
import type { Act } from "../rig";

const { sin, cos, PI, atan2, hypot, min, max } = Math;
const ease = (x: number) => { x = min(1, max(0, x)); return x * x * (3 - 2 * x); };

/** Centre of the circle the road is cut from, its radius, and the rear axle the bike rears up on. */
const R = 9, OY = -7.95, AX = -1.1, AY = 1.585;
/** Turns a part with the bike: `w` is how far the front wheel is up, `a` how far along the road it is. */
function carry(o: Object3D, a: number, w: number, x = o.position.x, y = o.position.y) {
  const dx = x - AX, dy = y - AY, px = AX + dx * cos(w) - dy * sin(w), py = AY + dx * sin(w) + dy * cos(w) - OY;
  o.position.x = px * cos(a) - py * sin(a); o.position.y = OY + px * sin(a) + py * cos(a);
  o.rotateZ(a + w);
}
/** Per parcel: where it hangs in the air, how it tumbles, its place in the cargo box, its turn there, when it drops in. */
const parcels = [
  { air: [3.2, 1.7, 0.7], spin: [0.35, -0.4, -0.5], box: [-1.39, 2.78, 0], turn: 0, at: 0.48 },
  { air: [3.05, 3.5, 0.1], spin: [0.35, 0.3, -0.7], box: [-1.6, 3.7, -0.46], turn: 0.3, at: 0.58 },
  { air: [1.5, 4.65, -0.4], spin: [0.35, 0.4, 0.6], box: [-1.3, 3.68, 0.56], turn: -0.12, at: 0.73 },
  { air: [-1.35, 4.95, 0.3], spin: [0.4, -5.6, 0.5], box: [-1.42, 4.53, 0.12], turn: 0.42, at: 0.86 },
];

/** Rides in, bursts the tower, catches the parcels one by one; the last one is too heavy and up goes the front wheel. */
export const act: Act = (n, { p, t, poke }) => {
  const road = -1.3 + 1.75 * ease(p / 0.45), burst = ease((p - 0.29) / 0.2), last = ease((p - 0.95) / 0.05), panic = burst * (1 - ease((p - 0.6) / 0.3)), cap = ease((p - 0.36) / 0.14) * (1 - ease((p - 0.77) / 0.13)), us = 1 - ease((p - 0.12) / 0.14);
  let w = 0.3 * last + sin(t * 2) * 0.012 * last;
  for (const q of parcels) { const d = (p - q.at - 0.1) / 0.05; if (d > 0 && d < 1) w += sin(d * PI) * 0.06; }
  const a = -road / R, spin = -road / 0.6, bob = sin(t * 2.4) * 0.015;

  for (const o of [n.wheelB, n.wheelF, n.bike, n.legL, n.legR, n.body, n.head, n.bell]) carry(o, a, w);
  n.wheelB.rotateZ(spin); n.wheelF.rotateZ(spin - t * 1.5 * last);
  // he looks at us instead of the road, until it is too late; feet follow the pedals, so each leg swings and stretches from the hip
  for (const [leg, turn, len] of [[n.legL, PI / 2, 0.71], [n.legR, -PI / 2, 1.09]] as const) {
    const c = turn + spin * 0.7, x = cos(c) * 0.19, y = 0.9 - sin(c) * 0.19;
    leg.rotateZ(atan2(x, y)); leg.scale.y = hypot(x, y) / len;
  }
  n.body.rotateZ(panic * 0.14 + bob); n.body.scale.y = 1 + bob;
  n.head.position.y += bob * 1.5; n.head.position.x -= panic * 0.1; n.head.rotateZ(panic * 0.22 + bob); n.head.rotateY(-0.45 * us - 0.25 * last + sin(t * 0.8) * 0.06);
  // the cap is thrown up by the crash and comes down when it is over
  carry(n.hat, a, w); n.hat.position.y += bob * 1.5 + cap * 0.8 + sin(poke * PI) * 0.4; n.hat.position.x -= cap * 0.35; n.hat.rotateZ(cap * 0.5 + bob); n.hat.rotateY(-0.45 * us - 0.25 * last + cap * 2 + sin(t * 0.8) * 0.06);
  n.bell.rotateZ(sin(poke * 40) * 0.5 * poke); n.bell.scale.setScalar(1 + poke * 0.9);

  for (let i = 0; i < 4; i++) {
    const o = n[`parcel${i + 1}`], { air, spin: s, box, turn, at } = parcels[i], v = ease((p - at) / 0.12), sway = sin(t * 1.7) * 0.035 * i * (1 - burst);
    const x = o.position.x + sway, y = o.position.y, z = o.position.z, u = burst;
    // where it hangs, drifting a little
    const hx = x + (air[0] - x) * u, hy = y + (air[1] - y) * u + sin(u * PI) * (i === 3 ? 0.9 : 0.4) + sin(t * 1.3 + i * 2) * 0.05 * u, hz = z + (air[2] - z) * u;
    // where it lies in the cargo box, which moves with the bike
    carry(o, a * v, w * v, box[0], box[1]);
    // on the way there it passes behind his head
    o.position.x = hx + (o.position.x - hx) * v; o.position.y = hy + (o.position.y - hy) * v + sin(v * PI) * 0.45; o.position.z = hz + (box[2] - hz) * v - (i < 3 ? sin(v * PI) * 1.4 : 0);
    const f = u * (1 - v), drift = 1 + (p - 0.5) * 1.6;
    o.rotateX(s[0] * f * drift); o.rotateY(s[1] * f + turn * v); o.rotateZ(s[2] * f * drift - sway * 0.8);
  }
  // clicked: the top parcel jumps and lands again
  if (poke > 0) { n.parcel4.position.y += sin(poke * PI) * (0.75 - 0.4 * panic); n.parcel4.rotateY(poke * PI * 2); }
};
