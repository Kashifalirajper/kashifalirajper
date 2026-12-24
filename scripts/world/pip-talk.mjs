// Pip Talk: Pip the chick on his hill with one big red balloon, and the long "sss" that fills it.
// Modelled standing, balloon full. src/stage/toys/pip-talk.ts lets the air in and lifts him off.
const YELLOW = "#FFDB3F", LIGHT = "#FFE676", WING = "#FFC931", BEAK = "#FF9433", FOOT = "#F07F26", INK = "#1A1420", RED = "#F8313F", GREEN = "#62C64F", WHITE = "#FFFFFF";

export default function pipTalk(k) {
  // hill
  const hill = (r) => 0.84 * Math.pow(Math.max(0, 1 - (r / 2.5) ** 2.6), 0.8), dz = 0.8, ground = (x, z) => hill(Math.hypot(x, z / dz));
  k.lathe([[0, 0], [2.4, 0], ...[2.49, 2.42, 2.28, 2.05, 1.8, 1.55, 1.3, 1.05, 0.8, 0.55, 0.3, 0].map((r) => [r, hill(r) + 0.04])], GREEN, { sides: 44, scale: [1, 1, dz] });
  // clouds tucked round its foot
  for (const [x, y, z, r] of [[-2.15, 0.42, -0.75, 0.62], [-2.62, 0.3, -0.2, 0.44], [-1.5, 0.45, -1.35, 0.6], [2.2, 0.36, -0.95, 0.56], [2.62, 0.26, -0.45, 0.38], [1.5, 0.4, -1.5, 0.5]]) k.sphere(r, WHITE, { at: [x, Math.min(y, r * 0.86), z], squash: [1.12, 0.86, 0.95], detail: 16 });
  // daisies
  for (const [x, z, a] of [[-1.95, 0.75, 0.3], [-1.3, 1.45, 0.1]]) k.group({ at: [x, ground(x, z), z], rot: [0.55, 0, a] }, () => {
    k.cyl(0.035, 0.045, 0.24, "#3E9A38", { sides: 6 });
    for (let i = 0; i < 6; i++) { const b = i * 1.047; k.sphere(0.1, WHITE, { at: [Math.cos(b) * 0.13, 0.27, Math.sin(b) * 0.13], squash: [1, 0.5, 1], detail: 8 }); }
    k.sphere(0.08, YELLOW, { at: [0, 0.3, 0], squash: [1, 0.7, 1], detail: 8 });
  });

  // Pip: an egg with a big bottom, turned a little towards the visitor
  const X = -0.62, Y = 0.97, H = 2.6, R = 1.36;
  const rad = (y) => { const c = 1 - (2 * y) / H; return R * Math.pow(Math.max(0, 1 - c * c), 0.45) * (1 + 0.15 * c - 0.04 * c * c); };
  /** A point on his skin: height and angle from straight ahead. */
  const skin = (y, a, out = 0) => [Math.sin(a) * (rad(y) + out), y, Math.cos(a) * (rad(y) + out) * 0.94];
  k.group({ at: [X, Y, 0], rot: [0, 0.28, 0] }, () => {
    for (const [name, s] of [["footL", -1], ["footR", 1]]) k.node(name, [s * 0.5, 0.3, 0.1], () => {
      k.capsule(0.13, 0.32, FOOT, { at: [s * 0.5, -0.14, 0.14], sides: 10 });
      for (const a of [-0.55, 0, 0.55]) k.sphere(0.19, FOOT, { at: [s * 0.5 + Math.sin(a) * 0.3, -0.05, 0.4 + Math.cos(a) * 0.3], squash: [0.85, 0.62, 1.3], rot: [0, a, 0], detail: 12, mat: "gloss" });
      k.sphere(0.24, FOOT, { at: [s * 0.5, -0.04, 0.32], squash: [1.1, 0.6, 1.2], detail: 12, mat: "gloss" });
    });
    k.node("body", [0, 0, 0], () => {
      k.lathe(Array.from({ length: 25 }, (_, i) => { const y = (H * (1 - Math.cos((i / 24) * Math.PI))) / 2; return [i === 24 ? 0 : rad(y), y]; }), YELLOW, { sides: 40, scale: [1, 1, 0.94], mat: "gloss" });
      // rosy cheeks
      for (const s of [-1, 1]) k.sphere(0.23, "#FF9A72", { at: skin(1.1, s * 0.72, -0.035), rot: [-0.08, s * 0.72, 0], squash: [1, 0.66, 0.24], detail: 14 });
      // open throat, hidden until he squawks
      k.sphere(0.24, "#8E2430", { at: skin(1.04, 0, -0.07), squash: [1, 0.95, 0.5], detail: 12 });
      // upper beak: a short soft cone
      k.lathe([[0, -0.1], [0.26, -0.1], [0.27, 0], [0.2, 0.18], [0.11, 0.31], [0.05, 0.36], [0, 0.37]], BEAK, { at: skin(1.24, 0, -0.03), rot: [Math.PI / 2 + 0.3, 0, 0], scale: [1, 1, 0.62], sides: 18, mat: "gloss" });
    });
    // wings: left one hangs, right one holds the string
    for (const [name, s, turn, twist] of [["wingL", -1, -0.42, -1], ["wingR", 1, 1.92, -1.05]]) { const at = [s * 1.12, 1.36, 0]; k.node(name, at, () => k.group({ at, rot: [0, 0, turn] }, () => k.group({ rot: [0, twist, 0] }, () => {
      k.sphere(0.5, WING, { at: [0, -0.4, 0], squash: [0.5, 1.25, 1], detail: 18, mat: "gloss" });
      for (const z of [-0.29, 0, 0.29]) k.sphere(0.24, WING, { at: [0, -0.84 - (z ? 0 : 0.13), z], squash: [0.8, 1.2, 0.78], rot: [-z, 0, 0], detail: 12, mat: "gloss" });
    })), { occlude: false }); }
    // three crest feathers
    k.node("crest", [0, H - 0.12, 0], () => { for (const [a, l] of [[-0.7, 0.33], [0.7, 0.33], [0, 0.45]]) k.sphere(l, LIGHT, { at: [Math.sin(-a) * l * 0.9, H - 0.14 + Math.cos(a) * l * 0.9, a ? 0 : 0.05], rot: [0, 0, a], squash: [0.55, 1.05, 0.5], detail: 14, mat: "gloss" }); }, { occlude: false });
  });

  // the sound that fills it: s, s, s, each one bigger
  for (const [i, [x, z, size, c]] of [[0.62, 1.32, 1.05, "#FF8A2B"], [1.2, 1.08, 1.4, "#7A44F5"], [1.98, 0.62, 1.8, "#2D5BFF"]].entries()) { const y = ground(x, z + 0.1) - 0.02; k.node(`s${i + 1}`, [x, y, z], () => k.text("s", size, 0.32, c, { at: [x, y, z - 0.16], rot: [0, 0.35, 0], bevel: 0.045, mat: "gloss" }), { occlude: false }); }

  // lower beak with a tongue on it
  k.group({ at: [X, Y, 0], rot: [0, 0.28, 0] }, () => {
    const J = skin(1.12, 0, -0.06);
    k.node("jaw", J, () => { k.sphere(0.21, "#F5822A", { at: [0, J[1] - 0.01, J[2] + 0.12], squash: [1, 0.42, 1], detail: 14, mat: "gloss" }); k.sphere(0.13, "#FF6F86", { at: [0, J[1] + 0.05, J[2] + 0.13], squash: [1, 0.35, 1.1], detail: 10 }); }, { occlude: false, reach: 0.15 });
  });

  // curly string: from the wing up to the knot, with a tail
  const hand = [1.32, Y + 1.68, -0.3], knot = [1.46, hand[1] + 0.52, -0.3];
  k.node("string", hand, () => {
    const pts = []; for (let i = 0; i <= 26; i++) { const q = i / 26, y = -0.8 + q * 1.32, a = q * 20, r = 0.1 * Math.min(1, (1 - q) * 5); pts.push([hand[0] + (y > 0 ? (y / 0.52) * (knot[0] - hand[0]) : 0) + Math.cos(a) * r, hand[1] + y, hand[2] + Math.sin(a) * r]); }
    k.tube(pts, 0.036, WHITE, { sides: 5, seg: 70 });
  });
  // the balloon: half an egg on top, tapering to the knot
  const balloon = (y) => 1.14 * (y > 1.45 ? Math.sqrt(Math.max(0, 1 - ((y - 1.45) / 1.02) ** 2)) : Math.cos((1 - y / 1.45) * Math.PI / 2) ** 0.82);
  k.node("balloon", knot, () => k.group({ at: knot, rot: [0, 0, -0.14] }, () => {
    k.lathe(Array.from({ length: 23 }, (_, i) => { const y = i < 11 ? 0.04 + i * 0.141 : 1.45 + 1.02 * Math.sin(((i - 10) / 12) * Math.PI / 2); return [i === 22 ? 0 : balloon(y), y]; }), RED, { sides: 40, mat: "gloss" });
    k.cyl(0.06, 0.17, 0.2, "#D31F2E", { at: [0, -0.07, 0], sides: 14, mat: "gloss" });
    k.torus(0.13, 0.05, "#D31F2E", { at: [0, -0.03, 0], rot: [Math.PI / 2, 0, 0], sides: 6, seg: 16, mat: "gloss" });
    // the painted shine every cartoon balloon has
    const shine = (y, a) => [Math.sin(a) * (balloon(y) - 0.02), y, Math.cos(a) * (balloon(y) - 0.02)];
    k.tube([[1.5, -0.42], [1.78, -0.4], [2.02, -0.32], [2.18, -0.16]].map(([y, a]) => shine(y, a)), 0.075, "#FFD9D6", { sides: 8, seg: 14 });
    for (const [y, a] of [[1.5, -0.42], [2.18, -0.16]]) k.sphere(0.075, "#FFD9D6", { at: shine(y, a), detail: 8 });
    k.sphere(0.085, "#FFD9D6", { at: shine(1.26, -0.42), detail: 10 });
  }), { occlude: false });

  // his eyes come last
  k.group({ at: [X, Y, 0], rot: [0, 0.28, 0] }, () => k.node("eyes", [0, 1.52, rad(1.52) * 0.86], () => { for (const s of [-1, 1]) {
    k.sphere(0.23, INK, { at: skin(1.52, s * 0.42, -0.05), rot: [-0.1, s * 0.42, 0], squash: [0.92, 1.18, 0.5], detail: 18, mat: "gloss" });
    k.sphere(0.085, WHITE, { at: skin(1.63, s * 0.42 - 0.06, 0.06), squash: [1, 1, 0.5], rot: [0, s * 0.42, 0], detail: 11, mat: "glow" });
    k.sphere(0.04, WHITE, { at: skin(1.42, s * 0.42 + 0.06, 0.05), squash: [1, 1, 0.5], rot: [0, s * 0.42, 0], detail: 6, mat: "glow" });
  } }, { occlude: false, reach: 0.1 }));
}
