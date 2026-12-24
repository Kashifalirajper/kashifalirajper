import type { Object3D, Vector3 } from "three";
import type { Act } from "../rig";

const { sin, cos, PI, atan2, hypot, min, max, abs, floor } = Math;
const ease = (x: number) => { x = min(1, max(0, x)); return x * x * (3 - 2 * x); };

/** One column per step of the run: request, plan, tags, places, check, result. */
const POSE = {
  roll: [0, 0, -0.3, 0.3, 0, 0],
  nod: [0.2, -0.2, 0.02, 0.04, 0.04, -0.14], turn: [0.05, 0.3, -0.55, 0.65, 0.22, 0.1], tilt: [0.05, -0.18, 0.1, -0.1, 0.12, 0], rise: [-0.06, 0.16, 0, 0, 0, 0.14],
  eyeX: [0, 0.16, -0.14, 0.14, 0, 0], eyeY: [-0.13, 0.17, 0.02, 0, 0, 0.03],
  // left hand: board, chin, tags, pointing, magnifying glass, board
  lx: [-0.86, 0.12, -1.95, 0.15, -1.05, -1.02], ly: [2.02, 3.0, 3.2, 2.35, 2.95, 2.15], lz: [0.5, 0.3, 0.68, 0.45, 0.25, 0.6],
  // right hand: board, one finger up, bench, map, board, stamp
  rx: [0.86, 1.85, 0.95, 1.8, 1.95, 1.72], ry: [2.02, 3.35, 1.68, 1.95, 2.4, 3.45], rz: [0.5, -0.1, 0.25, 0.5, 0.5, 0.1],
  boardX: [0, 0, 0, 0, 1.3, -0.12], boardY: [0.05, -0.3, -0.3, -0.3, 0.6, 0.18], boardZ: [0, -0.2, -0.2, -0.2, 0.15, 0.2], boardTilt: [-0.22, -0.85, -0.85, -0.85, -0.08, -0.1], boardFlip: [0, 0, 0, 0, PI + 0.1, PI + 0.15], boardSize: [1, 1, 1, 1, 1.05, 1.25],
};
const at = (s: number, v: number[]) => { const i = min(4, floor(s)); return v[i] + (v[i + 1] - v[i]) * (s - i); };

/** Points an arm at a spot and stretches it to get there. */
function reach(o: Object3D, x: number, y: number, z: number) {
  const dx = x - o.position.x, dy = y - o.position.y, dz = z - o.position.z, flat = hypot(dx, dz);
  o.rotateY(atan2(dx, dz)); o.rotateX(-atan2(dy, flat)); o.scale.z = hypot(flat, dy) / 1.36;
}
/** Where the head is modelled; what sits on it turns around this point too. */
const NECK = { x: 0, y: 2.85, z: -0.85 } as Vector3;
function wear(o: Object3D, head: Object3D) { o.position.sub(NECK).applyQuaternion(head.quaternion).add(head.position); o.quaternion.premultiply(head.quaternion); }

/** Reads the request, plans, takes the tags, opens the map, checks its answer through the glass and stamps it. */
export const act: Act = (n, { p, t, poke }) => {
  // the first half of every step moves, the second half holds
  const raw = min(5, max(0, p * 5)), i = min(4, floor(raw)), s = i + ease((raw - i) / 0.48), is = (k: number) => max(0, 1 - abs(s - k));
  const read = is(0), think = is(1), tags = is(2), map = is(3), check = is(4), done = is(5);
  const slam = ease(1 - abs(raw - 4.66) / 0.14), jump = poke * 0.45, breath = sin(t * 2) * 0.02, roll = at(s, POSE.roll);

  n.body.position.x += roll; n.body.scale.y = 1 + breath * 0.6;
  n.head.position.x += roll; n.head.position.y += at(s, POSE.rise) + breath + jump + abs(sin(t * 3)) * 0.05 * done;
  n.head.rotateY(at(s, POSE.turn) + sin(t * 0.9) * 0.04); n.head.rotateX(at(s, POSE.nod) + slam * 0.25 - poke * 0.15); n.head.rotateZ(at(s, POSE.tilt) + sin(t * 1.4) * 0.05 * think);

  // antenna: springs up with an idea, whirls when startled
  const whirl = poke * PI * 7;
  wear(n.antenna, n.head); n.antenna.rotateY(whirl); n.antenna.rotateZ(poke * 0.75 + sin(t * 2.6) * 0.06); n.antenna.rotateY(-whirl);
  n.antenna.scale.set(1 + think * 0.45, 1 + think * 0.45 + poke * 0.3 + breath * 3, 1 + think * 0.45);

  // eyes: read along the lines, blink, squint at the glass, wink at the end
  const blink = max(0, sin(t * 1.3 + 2)) ** 80;
  for (const o of [n.eyeL, n.eyeR]) {
    const left = o === n.eyeL, big = left ? check : 0, squint = left ? 0 : (check + done) * 0.65;
    o.position.x += at(s, POSE.eyeX) + sin(t * 2.4) * 0.13 * read + (left ? -0.04 : 0.04) * poke; o.position.y += at(s, POSE.eyeY);
    wear(o, n.head); o.rotateZ(left ? 0 : -0.25 * done);
    o.scale.set(1 + big * 1.05 + poke * 0.5 + done * 0.2, (1 + big * 0.7) * (1 - squint * (1 - poke)) * (1 - blink * 0.9) + poke * 0.45, 1);
  }

  // the board: the request in front, then turned round to the plan
  for (const o of [n.card, n.mark]) {
    o.position.x += at(s, POSE.boardX); o.position.y += at(s, POSE.boardY) + breath * (read + check + done) + jump * (read + check + done) * 0.5; o.position.z += at(s, POSE.boardZ);
    o.rotateX(at(s, POSE.boardTilt) - slam * 0.12); o.rotateY(at(s, POSE.boardFlip)); o.scale.setScalar(at(s, POSE.boardSize));
  }
  n.mark.scale.multiplyScalar(max(0.0001, ease((raw - 4.62) / 0.05)));

  // tags come off the hook, the map stands up
  n.tags.position.x += tags * 0.05; n.tags.position.y += tags * (0.36 + jump) + breath * tags; n.tags.position.z += tags * 0.05; n.tags.rotateZ(sin(t * 3) * 0.1 * tags + sin(t * 1.1) * 0.03); n.tags.scale.setScalar(1 + tags * 0.3);
  n.map.position.x += map * 0.12; n.map.position.y += map * (0.42 + jump) + breath * map; n.map.position.z += map * 0.25; n.map.rotateY(map * 0.12); n.map.rotateZ(map * (sin(t * 1.6) * 0.04 - 0.06)); n.map.scale.setScalar(1 + map * 0.28);

  // the magnifying glass goes up to the left eye
  const g = n.lens, e = n.eyeL.position, wob = sin(t * 1.5) * 0.03;
  g.position.x += (e.x + 0.12 + wob - g.position.x) * check; g.position.y += (e.y + 0.05 - g.position.y) * check; g.position.z += (e.z + 0.28 - g.position.z) * check;
  g.rotateY(check * 0.25); g.rotateZ(0.45 * check); g.rotateX(1.52 * check); g.scale.setScalar(1 + check * 0.3);

  // the stamp: up, down on the plan, and up again in triumph
  const q = n.stamp, b = n.card.position, up = done * (1 - slam);
  q.position.x += (1.72 - q.position.x) * done; q.position.y += (2.95 + jump - q.position.y) * done; q.position.z += (0.1 - q.position.z) * done;
  q.position.x += (b.x + 0.5 - q.position.x) * slam; q.position.y += (b.y - 0.2 - q.position.y) * slam; q.position.z += (b.z + 0.14 - q.position.z) * slam;
  q.rotateX(slam * PI / 2); q.rotateZ(up * (sin(t * 4) * 0.1 - 0.12));

  n.armL.position.x += roll; n.armR.position.x += roll;
  reach(n.armL, at(s, POSE.lx), at(s, POSE.ly) + jump + breath, at(s, POSE.lz));
  const hx = at(s, POSE.rx) + sin(t * 5) * 0.05 * think, hy = at(s, POSE.ry) + jump + breath, hz = at(s, POSE.rz);
  reach(n.armR, hx + (b.x + 0.5 - hx) * slam, hy + (b.y - 0.2 - hy) * slam, hz + (b.z + 0.68 - hz) * slam);
};
