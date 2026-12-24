import type { Act } from "../rig";

const ease = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
/** The wing tip that holds the string: Pip swings from here once he is off the ground. */
const HX = 1.32, HY = 2.65;

/** A long "sss" fills the balloon, and the balloon takes Pip for a ride. */
export const act: Act = (n, { p, t, poke }) => {
  const air = ease(p / 0.46), up = ease((p - 0.44) / 0.46), yelp = Math.sin(Math.min(1, poke * 1.6) * Math.PI / 2);

  // each s hops as the sound runs through it
  n.s1.position.y += Math.sin(ease(p / 0.2) * Math.PI) * 0.4; n.s1.rotateZ(Math.sin(t * 2.2) * 0.06);
  n.s2.position.y += Math.sin(ease((p - 0.12) / 0.2) * Math.PI) * 0.5; n.s2.rotateZ(Math.sin(t * 2.2 - 0.8) * 0.06);
  n.s3.position.y += Math.sin(ease((p - 0.26) / 0.22) * Math.PI) * 0.6; n.s3.rotateZ(Math.sin(t * 2.2 - 1.6) * 0.06);

  // the balloon: from a sad little blob to a big one, squashed when clicked
  const size = 0.28 + air * 0.72, rise = ease((p - 0.44) / 0.36) * 0.8 + up * Math.sin(t * 1.5) * 0.05, taut = 0.35 + air * 0.65;
  n.string.scale.y = taut; n.string.position.y += rise;
  n.balloon.position.y += rise - 0.52 * (1 - taut); n.balloon.rotateZ((1 - air) * -0.9 + up * 0.12 + Math.sin(t * 1.1) * 0.03);
  n.balloon.scale.set(size * (1 + yelp * 0.24), size * (1 - yelp * 0.36), size * (1 + yelp * 0.24));

  // Pip hangs from his wing tip and swings from one side to the other
  const a = up * (0.28 * Math.cos(ease((p - 0.72) / 0.28) * 2)) + up * Math.sin(t * 1.5 + 1) * 0.04, c = Math.cos(a), s = Math.sin(a), breath = Math.sin(t * 2) * 0.01;
  for (const o of [n.body, n.eyes, n.jaw, n.crest, n.wingL, n.wingR, n.footL, n.footR]) {
    const dx = o.position.x - HX, dy = o.position.y - HY;
    o.position.x = HX + dx * c - dy * s; o.position.y = HY + dx * s + dy * c + rise; o.rotateZ(a);
  }
  n.body.scale.set(1 - breath, 1 + breath, 1 - breath);

  // feet dangle and paddle, the free wing flaps, the beak opens
  const kick = Math.sin(p * 34 + t * 5) * 0.35 * up;
  n.footL.rotateX(up * 0.45 + kick); n.footR.rotateX(up * 0.45 - kick); n.footL.position.y -= up * 0.2; n.footR.position.y -= up * 0.2;
  n.wingL.rotateZ(-up * (1.1 - Math.cos((p - 0.75) * 25) * 0.5 + Math.sin(t * 9) * 0.2) - yelp * 1.5 - Math.sin(t * 2) * 0.03);
  n.crest.rotateZ(Math.sin(t * 2.4) * 0.05); n.crest.scale.y = 1 + yelp * 0.5;
  n.jaw.rotateX(yelp * 0.7 + up * 0.3); n.jaw.position.y -= yelp * 0.18; n.jaw.scale.setScalar(1 + yelp * 0.15);
  n.eyes.scale.setScalar(1 + yelp * 0.15); if (t % 3.7 < 0.12 && t > 1) n.eyes.scale.y = 0.1;
};
