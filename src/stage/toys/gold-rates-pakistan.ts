import type { Act } from "../rig";

// What each arrow link turns away from the icon's zigzag, in radians, at p = 0, 1/4, 1/2, 3/4 and 1.
const A = [-0.5, 0.05, 0.25, 0.05, 0], B = [0.45, 0.95, -0.45, -0.1, 0], C = [-0.6, -0.1, -0.85, -0.3, 0];
/** How far the scale leans to the gold (+) or the weights (-). */
const LEAN = [0.32, -0.3, 0.2, -0.09, 0];
const at = (k: number[], p: number) => { const x = Math.min(p, 0.9999) * 4, i = Math.floor(x), f = x - i; return k[i] + (k[i + 1] - k[i]) * f * f * (3 - 2 * f); };

/** The rate climbs, dips and climbs again while the scale finds its balance. */
export const act: Act = (n, { p, t, poke }) => {
  // clicked: the top bar jumps, and its landing shakes everything else
  const x = 1 - poke, air = x < 0.5 ? x * 2 : 1, thud = poke > 0 && x > 0.5 ? Math.sin((x - 0.5) * 50) * (1 - x) * 2 : 0;
  n.barTop.position.y += 4 * air * (1 - air) * 1.3; n.barTop.rotateZ(Math.sin(air * Math.PI * 2) * 0.22);
  n.barL.rotateZ(Math.abs(thud) * 0.05); n.barR.rotateZ(-Math.abs(thud) * 0.05);

  const a = at(A, p) + Math.sin(t * 1.3) * 0.012 + thud * 0.03, b = at(B, p) + Math.sin(t * 1.3 + 1) * 0.02, c = at(C, p) + Math.sin(t * 1.3 + 2) * 0.02 + thud * 0.05;
  const bx = Math.cos(a) * 1.4 - Math.sin(a) - 1.4, by = Math.sin(a) * 1.4 + Math.cos(a) - 1;
  const cx = Math.cos(b) * 0.95 + Math.sin(b) * 0.55 - 0.95, cy = Math.sin(b) * 0.95 - Math.cos(b) * 0.55 + 0.55;
  n.arrowA.rotateZ(a);
  n.arrowB.rotateZ(b); n.arrowB.position.x += bx; n.arrowB.position.y += by;
  n.arrowC.rotateZ(c); n.arrowC.position.x += bx + cx; n.arrowC.position.y += by + cy;

  const lean = at(LEAN, p) + Math.sin(t * 1.7) * 0.02 + thud * 0.2, dx = 0.86 * (1 - Math.cos(lean)), dy = 0.86 * Math.sin(lean);
  n.beam.rotateZ(lean);
  n.panL.position.x += dx; n.panL.position.y -= dy; n.panL.rotateZ(thud * 0.12);
  n.panR.position.x -= dx; n.panR.position.y += dy; n.panR.rotateZ(-thud * 0.12);

  n.glint.position.y += n.barTop.position.y - 1.42; n.glint.rotateZ(t * 0.4 + p * 3); n.glint.scale.setScalar(0.75 + Math.sin(t * 2.2) * 0.25);
};
