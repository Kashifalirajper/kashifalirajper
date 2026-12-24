import type { Object3D } from "three";
import type { Act, Nodes } from "../rig";

const ease = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
/** Overshoots a little before it settles: parts snap on. */
const snap = (x: number) => { x = Math.min(1, Math.max(0, x)) - 1; return 1 + 2.7 * x ** 3 + 1.7 * x ** 2; };
/** How far a step that starts at `at` and lasts `len` has got, evenly. */
const part = (p: number, at: number, len: number) => Math.min(1, Math.max(0, (p - at) / len));
/** One thump that dies away, starting at `at`. */
const thump = (p: number, at: number, len = 0.07) => (p > at && p < at + len ? Math.sin(((p - at) / len) * Math.PI * 2) * (1 - (p - at) / len) : 0);
/** Where the car stands and how far its nose is turned, as in scripts/world/scrap-to-supercar.mjs. */
const O = [0.22, 0.24, 0.1], A = 0.2, C = Math.cos(A), S = Math.sin(A);

/** Moves a part with the car body when that leans. */
const ride = (n: Nodes, o: Object3D) => { o.position.sub(n.tub.position).applyQuaternion(n.tub.quaternion).add(n.tub.position); o.quaternion.premultiply(n.tub.quaternion); };

/** An old panel: on the car at `h` 0, on the heap at 1. `at` is its spot on the car, `rot` and `size` how it lies on the heap, `open` its hinge. */
const scrap = (n: Nodes, o: Object3D, h: number, lift: number, x: number, y: number, rot: number[], size: number, open = 0) => {
  const hx = o.position.x, hy = o.position.y, hz = o.position.z;
  o.position.set(O[0] + x * C, O[1] + y + lift, O[2] + x * S);
  o.rotateY(-A).rotateZ(open).rotateZ(-rot[2]).rotateY(-rot[1]).rotateX(-rot[0]);
  ride(n, o);
  o.position.x += (hx - o.position.x) * h; o.position.y += (hy - o.position.y) * h + Math.sin(h * Math.PI) * 1.5; o.position.z += (hz - o.position.z) * h;
  o.quaternion.slerp(n.static.quaternion, h); o.rotateX(-ease(h) * Math.PI * 2);
  o.scale.setScalar(1 + (1 / size - 1) * (1 - ease(h)));
};

/** The whole job: strip the wreck, drop the engine in, new shell, door, wheel, bonnet, lamps, first start. */
export const act: Act = (n, { p, t, poke }) => {
  const wheelOn = ease((p - 0.46) / 0.1), sag = 1 - ease((p - 0.52) / 0.04), done = ease((p - 0.66) / 0.04), x = 1 - poke, on = poke > 0 ? 1 : 0;
  // the car leans on its bricks, shivers when a part lands, hops onto its wheels, rears up when it starts or revs
  const rev = on * Math.sin(Math.min(1, x * 1.6) * Math.PI), start = Math.sin(ease((p - 0.7) / 0.11) * Math.PI);
  const lift = sag * 0.03 + Math.sin(ease((p - 0.62) / 0.05) * Math.PI) * 0.3 + rev * 0.06 + start * 0.04 + done * Math.sin(t * 9) * 0.004 - (Math.max(0, thump(p, 0.36)) + Math.max(0, thump(p, 0.45)) * 1.4 + Math.max(0, thump(p, 0.67)) * 1.2) * 0.08;
  n.tub.position.y += lift;
  n.tub.rotateY(-A).rotateZ(-sag * 0.05 + thump(p, 0.36) * 0.03 + rev * 0.07 + start * 0.06 + Math.sin(x * 70) * rev * 0.015).rotateX(sag * 0.06 + Math.sin(x * 90) * rev * 0.03).rotateY(A);

  // old panels fly to the heap
  scrap(n, n.oldBonnet, ease((p - 0.05) / 0.12), lift, 1.04, 0.86, [0.2, 0.3, 1.9], 0.7, 1.45 + Math.sin(t * 1.4) * 0.03);
  scrap(n, n.oldDoor, ease((p - 0.1) / 0.12), lift, 0, 1.4, [-0.3, 0.1, 0.35], 0.66);
  scrap(n, n.oldFront, ease((p - 0.16) / 0.13), lift, 1.35, 0.65, [0.25, -0.75, 0.3], 0.6);
  scrap(n, n.oldRear, ease((p - 0.21) / 0.13), lift, -0.8, 0.8, [0.1, 0.45, 0.14], 0.6);

  // the engine drops off the hook
  const fall = part(p, 0.31, 0.05);
  n.engine.position.y += lift + (1 - fall * fall) * 1.35 + Math.max(0, thump(p, 0.36)) * 0.12;
  if (!fall) n.engine.rotateZ(Math.sin(t * 1.3) * 0.05);

  // the new shell comes down in one piece
  const drop = part(p, 0.36, 0.09);
  n.shell.position.y += lift + (1 - drop * drop) * 1.7; n.shell.scale.setScalar(Math.max(0.0001, Math.min(1, drop * 4)));
  // the door swings on from the front, and opens again at the end to show off
  const hung = snap((p - 0.45) / 0.07), flap = p > 0.52 ? on * Math.sin(Math.min(1, x * 1.25) * Math.PI) : 0, wing = (1 - hung) * 0.8 + ease((p - 0.84) / 0.08);
  n.door.position.y += lift + (1 - hung) * 0.5; n.door.position.z += (1 - hung) * 1.2; n.door.scale.setScalar(Math.max(0.0001, part(p, 0.45, 0.03)));
  n.door.rotateY(-A).rotateX(-2.2 * (wing + (p < 0.84 ? flap : -flap))).rotateY(A);
  // the bonnet arrives open, then shuts
  const lid = snap((p - 0.53) / 0.05), shut = ease((p - 0.585) / 0.04);
  n.bonnet.position.y += lift + (1 - lid) * 0.9; n.bonnet.scale.setScalar(Math.max(0.0001, part(p, 0.53, 0.03)));
  n.bonnet.rotateY(-A).rotateZ((1 - shut) * 1.45 + Math.max(0, thump(p, 0.625, 0.04)) * 0.2 + rev * done * 0.12).rotateY(A);

  // the last wheel hops off the tyre stack, rolls along the front and slides on
  const w = n.wheel.position, roll = 1 - wheelOn, up = ease((roll - 0.78) / 0.22), out = ease(roll / 0.16);
  w.x -= 3.45 * roll; w.y += up * 0.5; w.z += out * 0.4 - up * 0.55; n.wheel.rotateX(-up * Math.PI / 2).rotateZ(roll * 9.5 * (1 - up));

  // lamps pop up and now and then blink; the exhaust putters, and barks when clicked
  const lamps = snap((p - 0.655) / 0.04), blink = t % 4.2 < 0.16 && t > 1 ? 0.12 : 0, cloud = on * Math.sin(Math.min(1, x * 1.15) * Math.PI);
  n.lights.position.y += lift - (1 - lamps) * 0.34 - blink; n.lights.scale.setScalar(p > 0.655 ? 1 : 0.0001);
  const puff = Math.max(cloud, start); n.puffs.scale.setScalar(Math.max(0.0001, done * (0.55 + Math.sin(t * 5) * 0.2) + puff * 2)); n.puffs.position.x -= puff * 0.45; n.puffs.position.y += puff * 0.2;

  for (const o of [n.shell, n.door, n.bonnet, n.engine, n.lights]) ride(n, o);
  if (p >= 0.56) { w.y += lift; ride(n, n.wheel); }

  // the mechanic watches the panels fly by, and jumps when it is done
  const look = ease((p - 0.06) / 0.05) - ease((p - 0.32) / 0.06), cheer = ease((p - 0.72) / 0.24);
  n.mechanic.position.y += Math.abs(Math.sin(cheer * Math.PI * 2)) * 0.45 + rev * 0.3 + Math.abs(thump(p, 0.45)) * 0.2 + Math.sin(t * 2) * 0.012;
  n.mechanic.rotateY((1 - ease(p / 0.1)) * 0.35 - look * 0.5 + Math.sin(t * 0.8) * 0.05).rotateZ(Math.sin(t * 1.1) * 0.02 + rev * Math.sin(x * 40) * 0.06);
};
