import type { Act } from "../rig";

/** The one that carries everything. `p` is how far it has driven, in wheel turns. */
export const act: Act = (n, { p, t, poke }) => {
  for (const w of [n.wheelF, n.wheelL, n.wheelR]) w.rotateX(p * Math.PI * 2);
  n.body.position.y += Math.sin(t * 34) * 0.006 + Math.abs(Math.sin(poke * 9)) * 0.22 * poke;
};
