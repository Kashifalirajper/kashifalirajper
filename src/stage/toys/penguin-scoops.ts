import type { Act } from "../rig";

const ease = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
/** A knock that rings and dies away. */
const knock = (x: number) => (x < 0 ? 0 : Math.exp(-x * 24) * Math.cos(x * 75));
/** When each piece jumps out of the machine's bowl, and how long it is in the air. */
const PIECES = ["scoop1", "scoop2", "scoop3", "scoop4", "cherry"], START = [0.03, 0.19, 0.35, 0.51, 0.76], TRIP = 0.15;
/** Where each one waits, measured from the foot of the machine, and how small it is in there. */
const BOWL = [[0.16, 1.98, 0.2], [-0.3, 1.98, 0.14], [0.12, 2, -0.26], [-0.26, 2, -0.24], [-0.06, 2.4, 0.02]], SMALL = [0.52, 0.52, 0.52, 0.52, 0.85];
/** What every landing adds to the lean of the tower: left, right, left, far too much to the right, and the cherry sets it straight. */
const TIP = [-0.05, 0.14, -0.17, 0.27, -0.19];
const ON_HEAD = ["tailL", "tailR", "eyes"], ON_BODY = [...ON_HEAD, "head", "flipper", "cone"];
/** The penguin is modelled turned this far towards the visitor. */
const FACING = 0.3;

/** Four scoops and a cherry jump from the machine onto the cone, and the penguin leans to keep the tower up. */
export const act: Act = (n, { p, t, poke }) => {
  const q = 1 - poke, poked = Math.min(1, poke * 2, q * 12), flap = poked * Math.abs(Math.sin(q * Math.PI * 4));
  let tip = Math.sin(t * 1.7) * 0.01, dip = 0, look = -0.32, spit = 0, gone = 0;
  for (let i = 0; i < 5; i++) {
    const x = (p - START[i]) / TRIP, land = p - START[i] - TRIP;
    tip += TIP[i] * ease(land / 0.07); dip += knock(land); gone += ease(x * 4);
    if (i < 4) look += 0.6 * (ease(x) - ease((p - START[i + 1]) / 0.05 + (i < 3 ? 1 : 0))); else look += 0.6 * ease(x) - 0.3 * ease(land / 0.05);
    spit += Math.exp(-(((x + 0.12) / 0.12) ** 2)) - Math.exp(-(((x - 0.14) / 0.12) ** 2)); // the machine ducks, then stretches
  }
  const scared = ease((p - 0.67) / 0.04) * (1 - ease((p - 0.92) / 0.02)), cheer = ease((p - 0.92) / 0.05), happy = p > 0.93 ? 1 : 0;
  const hop = Math.abs(Math.sin(q * Math.PI * 2)) * poked * 0.35 + Math.sin(ease((p - 0.92) / 0.08) * Math.PI) * 0.4;

  // the machine works, and joins in at the end
  spit += Math.sin(ease((p - 0.92) / 0.08) * Math.PI * 2) * 0.8;
  const tall = 1 - spit * 0.12 + Math.sin(t * 2.2) * 0.008;
  n.machine.scale.set(1 + spit * 0.06, tall, 1 + spit * 0.06);

  // everything above the penguin's feet tips the other way than the tower, so far that one foot comes up
  const lean = tip * 0.9 + Math.sin(t * 1.2) * 0.01, c = Math.cos(lean), s = Math.sin(lean), foot = n.body.position, hx = n.head.position.x, hy = n.head.position.y, hz = n.head.position.z, rx = n.cone.position.x, ry = n.cone.position.y;
  n.head.rotateZ(lean * 0.4); n.head.rotateY(FACING + look); n.head.rotateX(-0.1 - Math.max(0, look) * 0.3); n.head.rotateZ(Math.sin(t * 0.9) * 0.02 + scared * 0.12); n.head.rotateY(-FACING);
  for (const k of ON_HEAD) { const o = n[k]; o.position.x -= hx; o.position.y -= hy; o.position.z -= hz; o.position.applyQuaternion(n.head.quaternion); o.quaternion.copy(n.head.quaternion); o.position.x += hx; o.position.y += hy; o.position.z += hz; }
  for (const k of ON_BODY) {
    const o = n[k], x = o.position.x - foot.x, y = o.position.y - foot.y;
    o.position.x = foot.x + x * c - y * s; o.position.y = foot.y + x * s + y * c + Math.abs(s) * 0.4 + hop;
  }
  n.body.rotateZ(lean); n.body.position.y += Math.abs(s) * 0.4 + hop;
  // pigtails and the free flipper: they balance, and flap like mad when clicked
  const air = Math.abs(tip) + Math.abs(dip) * 0.2 + cheer * 0.35 + flap * 1.3;
  n.tailL.rotateZ(-air - scared * 1.2 + Math.sin(t * 1.9) * 0.03); n.tailR.rotateZ(air + scared * 0.45 + Math.sin(t * 1.9 + 1) * 0.03);
  n.flipper.rotateY((cheer + scared * 0.5 + flap) * 0.6);
  n.flipper.rotateZ(lean - Math.abs(tip) * 3 - scared * (0.5 + Math.sin(p * 160) * 0.15) - cheer * 1.45 - flap * 1.5 - Math.sin(t * 1.4) * 0.05);
  // eyes: a blink now and then, wide when it nearly falls, then shut for a moment and happy arches when they open
  n.eyes.rotateY(FACING); n.eyes.rotateX(happy * Math.PI); n.eyes.rotateY(-FACING);
  n.eyes.scale.y = (1 + scared * 0.12) * Math.min(1, 0.08 + Math.abs(p - 0.93) / 0.01) * (1 - Math.max(0, Math.sin(t * 1.3 + 0.6) * 40 - 39) * 0.9 * (1 - happy));

  // the tower: every scoop sits on the one below and tips a little more
  let a = -tip * 0.35 - dip * 0.05 + flap * 0.05, x = n.cone.position.x, y = n.cone.position.y, lx = rx, ly = ry, under = 0;
  n.cone.rotateZ(a);
  for (let i = 0; i < 5; i++) {
    const o = n[PIECES[i]], u = (p - START[i]) / TRIP, w = ease(u), v = p - START[i] - TRIP, dx = o.position.x - lx, dy = o.position.y - ly, [bx, by, bz] = BOWL[i], jelly = poked * Math.sin(q * 24 - i * 1.2);
    const up = dy * (1 - under * 0.6);
    lx += dx; ly += dy; x += dx * Math.cos(a) - up * Math.sin(a); y += dx * Math.sin(a) + up * Math.cos(a);
    if (i < 4) a -= tip + jelly * 0.32;
    const flat = knock(v) * 0.22 + knock(v - 0.17) * 0.08 + jelly * 0.16, size = SMALL[i] + (1 - SMALL[i]) * ease(u * 1.6);
    under = u < 1 ? 0 : flat;
    const mx = n.machine.position.x + bx, my = n.machine.position.y + (by - (i === 4 ? Math.min(4, gone) * 0.13 : 0)) * tall, mz = n.machine.position.z + bz;
    o.position.x = mx + (x - mx) * w; o.position.y = my + (y - my) * w + Math.sin(Math.min(1, Math.max(0, u)) * Math.PI) * (2.5 - i * 0.22); o.position.z = mz + (o.position.z - mz) * w;
    o.rotateZ(a * w - w * Math.PI * 2); o.scale.set(size * (1 + flat * 0.6), size * (1 - flat), size * (1 + flat * 0.6));
  }
};
