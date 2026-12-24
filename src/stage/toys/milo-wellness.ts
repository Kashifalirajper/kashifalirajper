import type { Act } from "../rig";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** How far x is from a to b, soft at both ends. */
const ease = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/** The same, but it shoots past the end a little and comes back. */
const pop = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)) - 1; return 1 + 2.9 * k ** 3 + 1.9 * k * k; };
/** Milo is modelled turned this far towards the visitor. */
const FACING = 0.3;

/** A bare hill comes to life, the bridge gets its planks, the star flies a lap and a half, then everybody breathes. */
export const act: Act = (n, { p, t, poke }) => {
  const poked = clamp(Math.min(poke * 3, (1 - poke) * 12)), hop = Math.abs(Math.sin(poke * Math.PI * 2)) * poke * 0.7;
  // 1. trees and flowers
  n.tree.scale.setScalar(0.22 + 0.78 * pop(0.03, 0.2, p)); n.tree.rotateZ(Math.sin(t * 1.1) * 0.02);
  n.pine.scale.setScalar(0.22 + 0.78 * pop(0.12, 0.29, p)); n.pine.rotateZ(Math.sin(t * 1.1 + 1) * 0.02);
  n.flowers.scale.setScalar(0.5 + 0.5 * pop(0.2, 0.36, p));
  // 2. planks hop from their pile into the bridge
  for (let i = 0; i < 3; i++) {
    const o = n[`plank${i + 1}`], k = ease(0.32 + i * 0.07, 0.44 + i * 0.07, p), wait = 1 - k;
    o.position.x -= wait * (1.8 + i * 0.41); o.position.z += wait * 0.5; o.position.y += wait * (0.12 - (i === 1 ? 0.11 : 0) + i * 0.13) + Math.sin(k * Math.PI) * 1.2;
    o.rotateY(wait * (1.2 + i * 0.12)); o.rotateX(k * Math.PI * 2);
  }
  // 3. the star flies round Milo and settles on the roof
  const lap = ease(0.44, 0.88, p) * Math.PI * 3, rest = ease(0.86, 0.96, p), c = Math.cos(lap), s = Math.sin(lap), star = n.star.position, dx = star.x - n.body.position.x, dz = star.z - n.body.position.z;
  star.x += dx * c + dz * s - dx; star.z += dz * c - dx * s - dz; star.y += Math.sin(t * 1.7) * 0.06 + Math.max(0, s) * 0.8; // over the sprout when it passes behind
  star.x += (n.house.position.x - star.x) * rest; star.z += (n.house.position.z - star.z) * rest; star.y += (n.house.position.y + 2.38 - star.y) * rest + Math.sin(rest * Math.PI) * 0.4 + hop * 0.6;
  n.star.rotateY(poke * poke * Math.PI * 4); n.star.rotateZ(rest * -0.14);
  // 4. Milo sits down, shuts his eyes and breathes
  const sit = ease(0.8, 0.93, p), breath = Math.sin(t * 1.4) * (0.012 + sit * 0.026), down = sit * 0.36 - hop, arm = sit * (1 - poked);
  const look = ease(0, 0.1, p) * 0.45 - ease(0.28, 0.34, p) * 0.8 + ease(0.4, 0.54, p) * 0.75 - ease(0.54, 0.62, p) * 0.65 + ease(0.64, 0.72, p) * 0.45 - ease(0.78, 0.86, p) * 0.2;
  n.eyes.position.sub(n.head.position);
  n.feet.position.y += hop + sit * 0.06; n.feet.position.x += sit * 0.17; n.feet.position.z += sit * 0.55; n.feet.rotateY(FACING); n.feet.rotateX(hop * 0.6 - sit * 1.15); n.feet.rotateY(-FACING);
  n.body.position.y -= down; n.body.scale.set(1 + breath, 1 + breath, 1 + breath * 1.6);
  n.head.position.y += breath * 1.4 - down; n.head.rotateY(FACING + look); n.head.rotateX(sit * 0.08); n.head.rotateZ(Math.sin(t * 0.9) * 0.025 - (1 - sit) * 0.05 + Math.sin(poke * Math.PI * 4) * poke * 0.1); n.head.rotateY(-FACING);
  n.arm.position.y -= down; n.arm.rotateY(FACING - arm * 1.35); n.arm.rotateZ(Math.sin(t * 2.4) * 0.07 * (1 - sit) - arm * 1.45 + Math.sin(poke * Math.PI * 8) * 0.4 * poked); n.arm.rotateY(-FACING);
  // the eyes ride along with the head
  const shut = ease(0.4, 0.9, sit) * (1 - poked), blink = Math.max(0, Math.sin(t * 1.3 + 0.6) * 40 - 39);
  n.eyes.position.applyQuaternion(n.head.quaternion).add(n.head.position); n.eyes.quaternion.copy(n.head.quaternion);
  n.eyes.rotateY(FACING); n.eyes.rotateX(shut * Math.PI); n.eyes.rotateY(-FACING); n.eyes.scale.y = 1 - blink * 0.9 * (1 - shut);
};
