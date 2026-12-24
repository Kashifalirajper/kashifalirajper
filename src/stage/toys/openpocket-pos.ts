import type { Act } from "../rig";

const part = (p: number, from: number, to: number) => { const x = Math.min(1, Math.max(0, (p - from) / (to - from))); return x * x * (3 - 2 * x); };

/** A day at the till: the shutter goes up, the goods hop on the counter, the scanner sweeps, the receipt gets longer and longer. */
export const act: Act = (n, { p, t, poke }) => {
  const ring = Math.sin(poke * 30) * poke;
  n.shutter.position.y -= (1 - part(p, 0, 0.2)) * 1.12;

  // each product starts on the phone in front of the shop and jumps up in its turn
  for (let i = 0; i < 3; i++) {
    const o = i === 0 ? n.bottle : i === 1 ? n.can : n.apple, x = part(p, 0.16 + i * 0.11, 0.32 + i * 0.11), wait = 1 - x;
    o.position.x += wait * (0.35 + i * 0.24); o.position.z += wait * 0.7; o.position.y += -0.58 * wait + 4 * x * wait * 0.45 + Math.abs(ring) * 0.16;
    o.rotateY(wait * 5); o.rotateZ(Math.sin(x * Math.PI) * 0.35);
  }

  const scan = part(p, 0.46, 0.74);
  n.beam.position.y += Math.sin(scan * Math.PI * 4) * 0.3 + Math.sin(t * 2.4) * 0.03; n.beam.position.z -= Math.sin(scan * Math.PI * 4) * 0.05;
  n.scan.scale.setScalar(1 + Math.sin(scan * Math.PI) * 0.06);

  // rest pose is half printed; the paper comes out in little jerks
  const print = part(p, 0.52, 1);
  n.receipt.position.y += -0.75 + print * 1.55 + Math.sin(print * 50) * 0.02 * (1 - print); n.receipt.rotateZ(Math.sin(t * 1.4) * 0.012 * print); n.receipt.position.y += Math.abs(ring) * 0.12;

  // clicked: the till rings, the awning flaps and the coins jump
  n.awning.rotateX(-Math.abs(ring) * 0.26 + Math.sin(t * 1.6) * 0.006); n.awning.position.y += Math.abs(ring) * 0.1;
  const x = 1 - poke, jump = 4 * x * poke;
  n.coinA.position.y += jump * 0.7; n.coinA.rotateZ(x * poke * 2.2);
  n.coinB.position.y += jump * 1.7; n.coinB.rotateX(x * Math.PI * 4 * (poke > 0 ? 1 : 0));
};
