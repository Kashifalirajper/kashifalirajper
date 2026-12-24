import type { Object3D } from "three";
import type { Act } from "../rig";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/** The same, but it shoots past the end and comes back. */
const pop = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)) - 1; return 1 + 3.2 * k ** 3 + 2.2 * k * k; };
/** The wave that runs through the street after a click: each one takes off a moment after its neighbour. */
const hop = (poke: number, i: number) => (poke > 0 ? Math.sin(clamp((1 - poke - i * 0.12) / 0.4) * Math.PI) : 0);
/** `o` was measured from `base`: put it back on top of it, however that has moved and turned. */
const ride = (o: Object3D, base: Object3D) => { o.position.applyQuaternion(base.quaternion).add(base.position); o.quaternion.premultiply(base.quaternion); };
/** The rider's face is modelled turned this far to the visitor. */
const FACE = 0.72;

/** One round: the street grows, wakes up, watches a scooter go by, and then the secrets come out. */
export const act: Act = (n, { p, t, poke }) => {
  n.secret.position.sub(n.hall.position); n.crown.position.sub(n.hall.position);
  n.helmet.position.sub(n.head.position); n.head.position.sub(n.scooter.position);

  // the scooter follows the bend of the road
  const trip = ease(0.27, 0.53, p), going = Math.sin(trip * Math.PI), way = -0.82 + trip * 1.42, road = n.scooter.position;
  road.x += Math.sin(way) * 2.6; road.z += (Math.cos(way) - 1) * 1.42;
  const wheelie = Math.sin(ease(0.27, 0.39, p) * Math.PI) * 0.42 + Math.sin(ease(0.7, 0.84, p) * Math.PI) * 0.3 + hop(poke, 2.6) * 0.35;

  // 1. up they go, one after another. 2. each wakes up when the scooter has passed, and watches it go. 4. they lean in to see the secret
  const out = ease(0.48, 0.6, p), nosy = ease(0.84, 1, p);
  for (let i = 0; i < 3; i++) {
    const o = [n.tower, n.hall, n.shop][i], light = [n.lightsTower, n.lightsHall, n.lightsShop][i], side = i - 1, yaw = [-0.12, 0, 0.14][i];
    const up = pop(0.02 + i * 0.06, 0.15 + i * 0.06, p), tall = 0.45 + 0.55 * up, wide = 1 + (1 - tall) * 0.2, jump = hop(poke, i + 1);
    const look = Math.max(-1, Math.min(1, (road.x + 0.5 - o.position.x) / 1.6)) * (1 - out) - side * out, wake = (p - 0.35 - i * 0.065) / 0.04;
    const on = wake > 0 && (wake < 0.3 || wake > 0.6) && (t + 2 + i * 1.7) % 4.6 > 0.12;
    o.scale.set(wide, tall * (1 + Math.sin(t * 1.7 + i * 2) * 0.012 + jump * 0.1), wide); o.position.y += jump * 0.6;
    o.rotateZ(side * (nosy * 0.11 - up * 0.03) + Math.sin(t * 1.2 + i) * 0.012 * up); o.rotateY(on ? look * 0.12 : 0);
    light.position.copy(o.position); light.quaternion.copy(o.quaternion); light.scale.copy(o.scale);
    if (on) { light.rotateY(yaw); light.translateX(look * 0.045); light.translateY(out * 0.045); light.rotateY(-yaw); } else { light.scale.x *= 0.84; light.scale.z *= 0.84; }
  }

  // 3. the roof of City Hall turns out to be a crown, and the secret comes up under it
  const rise = pop(0.48, 0.6, p), tall = n.hall.scale.y, size = 0.68 * tall * (1 - rise) + rise;
  const swing = Math.sin((p - 0.48) * 70) * 0.16 * ease(0.48, 0.53, p) * (1 - ease(0.53, 0.7, p)) + (Math.sin(t * 2.1) * 0.035 + Math.sin((1 - poke) * 18) * poke * 0.12) * out;
  n.secret.position.y += (tall - 1) * n.secret.position.y - (1 - rise) * 1.66 * tall; n.secret.scale.setScalar(size); n.secret.rotateZ(swing); n.secret.rotateY((1 - out) * 3);
  const worn = ease(0.5, 0.58, p);
  n.crown.position.x -= Math.sin(swing) * 1.82; n.crown.position.y = Math.max(2.06 * tall, Math.cos(swing) * 1.82 * size + n.secret.position.y) + hop(poke, 2.5) * 0.25;
  n.crown.scale.setScalar(1.5 - worn * 0.5); n.crown.rotateZ(swing - worn * 0.12); n.crown.rotateY(out * Math.PI * 2);
  ride(n.secret, n.hall); ride(n.crown, n.hall);

  // the rider, and the cat that lives under his helmet
  const cat = Math.max(pop(0.7, 0.82, p), hop(poke, 2.6));
  road.y += Math.abs(Math.sin(p * 90)) * 0.03 * going + Math.sin(t * 30) * 0.004 + hop(poke, 2.6) * 0.45;
  const turn = Math.atan2(1.42 * Math.sin(way), 2.6 * Math.cos(way)); n.scooter.rotateY(turn); n.scooter.rotateX(going * 0.1); n.scooter.rotateZ(wheelie);
  n.head.rotateY(FACE + going * 0.4 + (trip - 1) * 0.35 * Math.sin(ease(0.02, 0.27, p) * Math.PI) - ease(0.46, 0.57, p) * 0.65 + Math.sin(t * 0.8) * 0.06); n.head.rotateX(-wheelie * 0.4 + Math.sin(t * 1.7) * 0.02); n.head.rotateY(-FACE);
  ride(n.head, n.scooter);
  n.helmet.rotateY(FACE); n.helmet.rotateX(-cat * 1.15); n.helmet.rotateY(-FACE);
  ride(n.helmet, n.head);

  n.tree.position.y += hop(poke, 4) * 0.5; n.tree.rotateZ(Math.sin(t * 1.3) * 0.025); n.lamp.position.y += hop(poke, 0) * 0.5;
};
