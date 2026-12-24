import type { Act } from "../rig";

/** Where the horn points, as modelled in scripts/world/volume-booster.mjs. */
const AXIS = [0.927, 0.14, 0.349];
const ease = (x: number, a: number, b: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

/** The dial clicks from 100% to 600%, and every click lets the sound out a little further. */
export const act: Act = (n, { p, t, poke }) => {
  const up = Math.sin(poke * Math.PI), bang = poke * poke;
  let mark = 0; // 0 is 100%, 5 is 600%
  for (let i = 0; i < 5; i++) mark += ease(p, 0.05 + i * 0.17, 0.16 + i * 0.17);
  n.dial.rotateY(-mark * 0.92);

  const along = (o: (typeof n)[string], d: number) => { o.position.x += AXIS[0] * d; o.position.y += AXIS[1] * d; o.position.z += AXIS[2] * d; };
  const beat = Math.sin(t * 7) * (0.012 + mark * 0.006), hop = Math.max(0, Math.sin(t * 7)) * mark * 0.018, size = 1 + mark * 0.02 + beat * 0.5 + bang * 0.1, thump = beat + mark * 0.04 + bang * 0.35;
  n.horn.scale.setScalar(size); n.cone.scale.setScalar(size);
  along(n.cone, thump + (size - 1) * 1.6);
  // the outermost ring leaves first and goes furthest
  for (let i = 1; i < 4; i++) {
    const out = ease(p, 0.08 + (3 - i) * 0.26, 0.5 + (3 - i) * 0.24), o = n[`ring${i}`];
    along(o, thump + (size - 1) * 1.8 + out * (0.12 + i * 0.6) + up * (0.35 + i * 0.12) + Math.sin(t * 7 - i) * 0.05 * out);
    o.scale.setScalar(1 + out * 0.42 + up * 0.15);
  }

  // everything on the dial hops to the beat
  for (const o of [n.block, n.horn, n.cone, n.ring1, n.ring2, n.ring3, n.bird, n.badge]) o.position.y += hop;

  // the bird leans away, further with every mark
  n.bird.rotateZ(mark * 0.21 + Math.sin(t * 7) * 0.006 * (1 + mark)); n.bird.position.x -= mark * 0.07; n.bird.position.y += up * 0.7; n.bird.rotateY(up * 0.8);
  // the badge grows at the top of the scale; a click flips it up and lands it
  const pop = ease(p, 0.8, 0.95);
  n.badge.position.y += pop * 0.35 + up * (1.1 - pop * 0.45); n.badge.rotateX(poke * Math.PI * 4);
  n.badge.scale.setScalar(1 + pop * 0.25 + beat);
};
