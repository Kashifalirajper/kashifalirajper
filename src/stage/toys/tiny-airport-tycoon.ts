import type { Act } from "../rig";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** How far x is from a to b, soft at both ends. */
const ease = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const TAU = Math.PI * 2;
/** The runway is modelled turned this far towards the visitor. */
const HEAD = 0.73, COS = Math.cos(HEAD), SIN = Math.sin(HEAD);
/** The lap round the tower, for an angle of 0 to a full turn: along the runway, away from the visitor, and up. */
const wide = (a: number) => a > Math.PI ? 3.1 : 2.5; // a wider turn on the way back, to stay clear of the tower
const along = (a: number) => wide(a) * Math.sin(a) - 0.5 * (1 - Math.cos(a));
const away = (a: number) => 2.05 * (1 - Math.cos(a));
const height = (a: number) => 2.45 * ease(0.12, 1.75, Math.min(a, TAU - a));

/** Bags hop into the pelican's bill, the propellers start, it flies a lap round the tower and lands. */
export const act: Act = (n, { p, t, poke }) => {
  const plane = n.plane, riders = [n.bill, n.propL, n.propR, n.eyes], x = 1 - poke, on = poke > 0 ? 1 : 0;

  // 1. three suitcases, one gulp each
  let gulp = 0, open = 0;
  for (let i = 0; i < 3; i++) {
    const o = n[`bag${i === 0 ? 3 : i}`], from = 0.03 + i * 0.08, k = clamp((p - from) / 0.12), go = ease(0, 0.75, k), into = ease(0.6, 1, k), m = o.position;
    // round the wing tip in a high arc, then sideways into the bill
    const dx = n.bill.position.x + COS * 0.6 - m.x, dz = n.bill.position.z + SIN * 0.6 - m.z, f = (dx * COS + dz * SIN) * go, b = (dx * SIN - dz * COS) * into - Math.sin(go * Math.PI) * 1.1;
    m.x += f * COS + b * SIN; m.z += f * SIN - b * COS; m.y += (n.bill.position.y - 0.12 - m.y) * go + Math.sin(go * Math.PI) * 1.3;
    o.rotateX(go * TAU); o.scale.setScalar(k > 0.97 ? 0.001 : 1 - ease(0.7, 1, k) * 0.45);
    gulp += Math.sin(clamp((p - from - 0.115) / 0.05) * Math.PI); open = Math.max(open, (i ? ease(from + 0.03, from + 0.07, p) : 1) * (1 - ease(from + 0.115, from + 0.13, p)));
  }

  // 2. to 4. propellers and take-off, a lap, landing
  const a = ease(0, 1, clamp((p - 0.36) / 0.6) ** 0.85) * TAU, run = ease(0.31, 0.36, p) * (1 - ease(0.95, 0.99, p)), air = height(a) / 2.45, turn = Math.sin(a / 2);
  const slope = (height(a + 0.02) - height(a - 0.02)) / Math.hypot(along(a + 0.02) - along(a - 0.02), away(a + 0.02) - away(a - 0.02));
  // clicked: a loop from the ground, a roll in the air
  const spin = on * TAU * ease(0, 0.85, x), loop = air < 0.3 ? spin : 0, roll = spin - loop, lift = (1 - Math.cos(loop)) * 0.85 + Math.sin(loop) ** 2 * 0.6, wag = Math.sin(t * 1.3) * 0.02 + Math.sin(t * 40) * 0.006 * run * (1 - air);
  for (const o of riders) o.position.sub(plane.position);
  const f = along(a) + Math.sin(loop) * 0.5, b = away(a) - lift * 0.28;
  plane.position.x += f * COS + b * SIN; plane.position.z += f * SIN - b * COS; plane.position.y += height(a) + lift + air * Math.sin(t * 1.7) * 0.05;
  const s = 1 - 0.34 * turn; plane.scale.set(s * (1 + gulp * 0.05), s * (1 - gulp * 0.07), s * (1 + gulp * 0.05));
  plane.rotateY(-HEAD + Math.atan2(2.05 * Math.sin(a), wide(a) * Math.cos(a) - 0.5 * Math.sin(a))); plane.rotateZ(Math.atan(slope) * 0.62 + loop); plane.rotateX(wag + roll - 0.42 * ease(0.5, 1.6, Math.min(a, TAU - a))); plane.rotateY(HEAD);
  for (const o of riders) { o.position.multiply(plane.scale).applyQuaternion(plane.quaternion).add(plane.position); o.quaternion.copy(plane.quaternion); o.scale.copy(plane.scale); o.rotateY(-HEAD); }
  n.propL.rotateX(t * 0.4 + run * (t * 21 + p * 90)); n.propR.rotateX(-t * 0.4 - run * (t * 21 + p * 90));
  n.bill.rotateZ(0.36 - open * 0.42 - on * poke * 0.3 - Math.sin(t * 1.3) * 0.02);
  const happy = ease(0.94, 0.965, p) * (1 - on), blink = Math.max(0, Math.sin(t * 1.3 + 0.6) * 40 - 39);
  n.eyes.rotateZ(happy * Math.PI); n.eyes.scale.y *= 1 - blink * 0.9 * (1 - happy);
  for (const o of riders) o.rotateY(HEAD);

  // the employee waves it off, ducks under the wing and cheers it home
  const duck = ease(0.38, 0.44, p) * (1 - ease(0.52, 0.58, p)), cheer = ease(0.93, 0.97, p), hop = cheer * Math.abs(Math.sin(t * 4)) * 0.16 + on * Math.abs(Math.sin(x * Math.PI * 3)) * poke * 0.3;
  n.kid.scale.y = 1 - duck * 0.45; n.kid.position.y += hop; n.arms.position.y += hop - duck * 0.32;
  n.arms.rotateZ(Math.sin(t * 2.2) * 0.12 + Math.sin(p * 60) * 0.22 * (1 - cheer)); n.arms.rotateX(duck * 0.9 - cheer * 0.2);

  // the sock turns after the plane and flaps when clicked, the tractor jumps a little at every gulp
  n.sock.rotateY(-0.5 * turn * Math.sin(a) + Math.sin(t * 0.9) * 0.12 + Math.sin(t * 34) * 0.35 * poke); n.sock.rotateZ(Math.sin(t * 1.9) * 0.05 - 0.12 + air * 0.12 + Math.sin(t * 27) * 0.4 * poke);
  n.tractor.position.y += gulp * 0.03;
};
