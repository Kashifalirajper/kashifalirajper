import type { Act } from "../rig";

export const screens = { menu: "/products/marukit/menu.webp" };

const ease = (x: number, a: number, b: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

/** The cloche hops onto the card's corner like a hat, the burger shows its layers, the light reads the code, and the phone turns round with the real menu. */
export const act: Act = (n, { p, t, poke }) => {
  const up = Math.sin(poke * Math.PI);

  const hat = ease(p, 0.03, 0.26), arc = Math.sin(hat * Math.PI);
  n.cloche.position.x -= hat * 2.92; n.cloche.position.z += hat * (up * 0.7 - 1.45);
  n.cloche.position.y += hat * 2.2 + arc * 0.75 + up * (1.55 - hat * 1.45);
  n.cloche.rotateY(poke * Math.PI * 4); n.cloche.rotateZ(hat * 0.6 + up * up * 0.75); // on its edge and round and round, like a dropped coin

  // layers drift apart, then stack again
  const gap = ease(p, 0.2, 0.38) * (1 - ease(p, 0.5, 0.63)), bob = Math.sin(t * 2) * 0.03 * gap;
  n.patty.position.y += gap * 0.28 + bob; n.salad.position.y += gap * 0.62 - bob; n.crown.position.y += gap * 1.0 + bob;
  n.patty.rotateY(gap * 0.6); n.salad.rotateY(gap * -0.5); n.crown.rotateZ(gap * -0.12);

  // the light runs up the code and back
  const read = Math.sin(ease(p, 0.42, 0.66) * Math.PI);
  n.scan.position.y += read * 1.85; n.scan.position.z -= read * 0.185;

  const turn = ease(p, 0.56, 0.7), rise = ease(p, 0.56, 0.94);
  n.phone.position.y += rise * 0.42 + Math.sin(t * 1.6) * 0.03 * rise; n.phone.position.z += rise * 0.38; n.phone.position.x += rise * 0.1;
  n.phone.rotateY(turn * (Math.PI + 0.36)); n.phone.rotateX(rise * 0.06); n.phone.scale.setScalar(1 + rise * 0.14);

  // the eyes look at the burger, up at its top half, then across at the phone
  n.eyes.position.x += (0.07 * hat - 0.03 * Math.sin(t * 0.7) * (1 - hat)); n.eyes.position.y += -0.06 * hat + gap * 0.06 + rise * 0.08 + up * 0.05;

  n.straw.rotateZ(Math.sin(poke * 26) * 0.35 * poke + Math.sin(t * 1.3) * 0.03);
};
