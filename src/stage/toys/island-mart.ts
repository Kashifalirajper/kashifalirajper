import type { Object3D } from "three";
import type { Act } from "../rig";

const unit = (x: number) => Math.min(1, Math.max(0, x)), ease = (x: number) => { x = unit(x); return x * x * (3 - 2 * x); };
/** Up and down again while x goes from 0 to 1. */
const arc = (x: number) => Math.sin(unit(x) * Math.PI);

/** A row of goods flies in over the deck and pops onto its shelf. */
const stock = (o: Object3D, x: number) => {
  const left = 1 - ease(x);
  o.position.x += left * 0.7; o.position.y += left * 0.1 + arc(x) * 0.25; o.position.z += left * 1.9;
  o.rotateY(left * 1.6); o.scale.setScalar(Math.max(0.0001, unit(x * 2.2) + arc((x - 0.7) / 0.3) * 0.12));
};

/** A day at the mart: the shelves fill, a customer hops in for one can, and his coins pay for the corn island. */
export const act: Act = (n, { p, t, poke }) => {
  const on = poke > 0 ? 1 : 0, out = 1 - poke, shake = Math.sin(out * 20) * poke;
  stock(n.bread, (p - 0.02) / 0.13); stock(n.milk, (p - 0.11) / 0.13); stock(n.cans, (p - 0.2) / 0.13);

  // the customer waits at the end of the jetty, turns, hops in and turns back
  const walk = unit((p - 0.2) / 0.24), away = 1 - walk, turn = ease((p - 0.15) / 0.05) - ease((p - 0.41) / 0.06);
  n.customer.position.x -= away * 0.42; n.customer.position.z += away * 1.35; n.customer.position.y += Math.abs(Math.sin(walk * Math.PI * 4)) * 0.3 - ease(away * 3) * 0.06 + Math.sin(t * 2) * 0.01;
  n.customer.rotateY(turn * 2.6 + away * 0.4); n.customer.rotateZ(Math.sin(walk * Math.PI * 8) * 0.08);

  // the can somersaults off the top shelf into his arms
  const got = ease((p - 0.48) / 0.1), togo = 1 - got;
  n.can.position.x += togo * 0.96; n.can.position.y += togo * 0.82 + arc((p - 0.48) / 0.1) * 0.15; n.can.position.z -= togo * 2.3;
  n.can.rotateX(got * Math.PI * 2); n.can.scale.setScalar(Math.max(0.0001, (0.88 + got * 0.12) * unit((p - 0.31) / 0.04)));

  // his coins fly over to the till; when clicked, the till throws them all in the air
  const pay = (p - 0.56) / 0.18, paid = ease(pay);
  n.coins.scale.setScalar(Math.max(0.0001, on ? Math.min(1.5, out * 6) * unit(poke * 3) : arc(pay) * 0.85));
  n.coins.position.x -= (1 - on) * (1 - paid) * 2.1; n.coins.position.y += on * arc(out) * 0.6 + (1 - on) * (arc(pay) * 0.35 - paid * 0.25); n.coins.position.z += on * 0.35; n.coins.rotateY(on ? out * 2.5 : (1 - paid) * 2);

  // the corn island comes over the horizon and bumps against the deck
  const dock = ease((p - 0.36) / 0.5), sea = 1 - dock, bump = arc((p - 0.84) / 0.1);
  n.corn.scale.setScalar(1 - sea * 0.68); n.corn.position.x += sea * 0.75 + bump * 0.08; n.corn.position.z -= sea * 2.1; n.corn.position.y += Math.sin(t * 1.6) * 0.03 * sea - bump * 0.05;
  n.corn.rotateY(sea * -0.6); n.corn.rotateZ(Math.sin(t * 1.3) * 0.03 * sea - bump * 0.05 + shake * 0.06);

  // the shopkeeper jumps when he is paid, when his new island lands and when you click
  n.keeper.position.y += (arc((p - 0.66) / 0.1) + arc((p - 0.86) / 0.12) + on * arc(out) * 1.3) * 0.35 + Math.abs(Math.sin(t * 2.2)) * 0.02;
  n.keeper.rotateZ(Math.sin(t * 2.2) * 0.04); n.keeper.rotateY(dock * 0.2 - 0.2);

  // palm in the breeze; the awning flaps like a wing and throws the sign about
  n.palmL.rotateZ(Math.sin(t * 1.1) * 0.02 + shake * 0.14);
  const flap = Math.min(0.03, Math.sin(out * 26) * poke * 0.24 - poke * 0.14); // down no further than the posts
  n.awning.rotateX(flap); n.sign.position.y -= flap * 1.7; n.sign.rotateX(flap * 0.6); n.sign.rotateZ(shake * 0.1);

  // the gull has seen the corn
  const fly = (p - 0.86) / 0.14, down = ease(fly);
  n.gull.position.x += down * 2.3; n.gull.position.y += arc(fly) * 0.5 - down * 2.55 + on * arc(out) * 0.8 - flap; n.gull.position.z += down * 0.7;
  n.gull.rotateY(Math.sin(t * 0.7) * 0.25 + on * out * Math.PI * 2); n.gull.rotateZ(Math.sin(p * 90) * 0.2 * arc(fly));
};
