import type { Act } from "../rig";

const ease = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
/** Where each stack of coins waits on the ground (x, z), its number of coins, and how it leans once it is in the nest. */
const LOOSE = [[-1.6, 1.4, 3, 0.35, 0.2], [2.75, 0.3, 3, 0.1, -0.35], [-0.55, 1.3, 2, 0.4, -0.05], [-2.65, 1.65, 3, 0.05, 0.35], [0.5, 1.5, 2, 0.35, -0.2], [1.55, 1.72, 2, -0.3, -0.1]];
/** The nest is modelled turned this far towards the visitor. */
const FACING = 0.36;

/** Loose change jumps into the nest, the egg rises with every stack, the sparkle flashes, and the nest closes its hands around it all. */
export const act: Act = (n, { p, t, poke }) => {
  const jump = Math.abs(Math.sin(poke * Math.PI * 2)) * poke;
  let full = 0;
  // 1. the coins, one stack after another
  for (let i = 0; i < 6; i++) {
    const o = n[`coins${i + 1}`], [x, z, count, rx, rz] = LOOSE[i], from = 0.03 + i * 0.08, up = ease(from, from + 0.17, p), over = 1 - ease(from + 0.055, from + 0.15, p), flat = 1 - up, out = Math.sin(Math.min(1, up * 1.6) * Math.PI);
    full += ease(from + 0.12, from + 0.19, p) / 6;
    o.position.x += (x - o.position.x) * over + x * out * 0.15; o.position.z += (z - o.position.z) * over + z * out * 0.7; o.position.y += (count * 0.083 - o.position.y) * flat + Math.sin(up * Math.PI) * (i === 1 ? 3.2 : 2.4) + jump * (0.35 + (i % 3) * 0.25);
    o.rotateY(FACING); o.rotateZ(-rz * flat); o.rotateX(-rx * flat + over * (1 - over) * 4 * 0.9 + up * Math.PI * 2); o.rotateY(-FACING);
  }
  // 2. the egg rides up on them; its sparkle stays on it, then leaps off and flashes
  const flash = Math.sin(ease(0.6, 0.82, p) * Math.PI), hug = ease(0.84, 0.97, p);
  n.sparkle.position.sub(n.egg.position);
  n.egg.position.y += full * 0.95 - 0.95 + hug * 0.22 + jump * 1.1 + Math.sin(t * 1.5) * 0.02;
  n.egg.rotateY(FACING); n.egg.rotateZ(Math.sin(t * 1.3) * 0.025 + Math.sin(full * Math.PI * 6) * 0.07 + Math.sin(poke * Math.PI * 4) * poke * 0.22 - hug * 0.1); n.egg.rotateY(-FACING);
  n.sparkle.position.applyQuaternion(n.egg.quaternion).add(n.egg.position); n.sparkle.quaternion.copy(n.egg.quaternion);
  n.sparkle.position.x += flash * 0.12; n.sparkle.position.y += flash * 0.12; n.sparkle.position.z += flash * 0.6;
  n.sparkle.rotateY(FACING); n.sparkle.rotateZ(Math.sin(ease(0.6, 0.82, p) * Math.PI * 2) * 0.4 + poke * poke * Math.PI * 2); n.sparkle.rotateY(-FACING);
  n.sparkle.scale.setScalar(0.95 + flash * 0.85 + hug * 0.3 + Math.sin(t * 2.6) * 0.05);
  // 3. the nest gives with every landing and closes a little at the end
  const give = Math.sin(full * Math.PI * 12) * 0.012 * (1 - hug), close = hug * 0.05 + jump * -0.05 + Math.sin(t * 1.5) * 0.006;
  n.bandL1.rotateZ(-close - give); n.bandR1.rotateZ(close + give); n.bandL2.rotateZ(-close); n.bandR2.rotateZ(close);
};
