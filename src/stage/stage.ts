/**
 * The 3D half of the page: one canvas behind the words. It reads where the page's boxes are and puts toys in them.
 * Boxes are marked in the markup: [data-pile] (the loaded rickshaw), [data-slot="toy"] (the shelf), [data-toy="toy"] (a chapter,
 * with a [data-box] inside for the big view), [data-ride] (the rickshaw driving) and [data-park] (the rickshaw, unloaded).
 */
import * as THREE from "three";
import { createCamera, lightStage, loadToy, materials, miniature, onScreen, pose, SHADE, showImage, VIEW, type Act, type Toy } from "./rig";

const { clamp, damp, lerp, smoothstep, smootherstep } = THREE.MathUtils;
export type Extras = { act?: Act; screens?: Record<string, string> };
export type Hooks = {
  /** The shelf's toys have all arrived and the pile can replace its picture. */ onReady(): void;
  /** This toy can now replace its picture. */ onToy(id: string): void;
  /** No usable 3D: keep the pictures. */ onFail(): void;
  /** A part landed, the `n`th of its toy. */ onLand?(n: number): void; onPoke?(id: string): void;
};
type Box = { x: number; y: number; w: number; h: number };
type Chapter = { id: string; top: number; height: number; big: Box; side: 1 | -1 };
const mix = (a: Box, b: Box, t: number): Box => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });

/** Where each toy sits on the roof, in the rickshaw's own units: right, up, forward, turn. Bottom layer first. */
const PILE = [[-0.56, 2.2, -1.02, 0], [0.56, 2.2, -0.98, -0.3], [-0.58, 2.2, 0.02, -0.7], [0.58, 2.2, 0.04, -0.4], [0, 2.2, 0.86, -0.2], [-0.46, 3.02, -0.66, 0.1], [0.5, 3.02, -0.6, 0], [-0.42, 3.02, 0.36, -0.5], [0.48, 3.02, 0.4, 0.1], [0.02, 3.82, -0.72, -0.2], [-0.4, 3.82, 0.04, -0.3], [0.46, 3.82, 0.08, -0.6], [0.02, 4.56, -0.28, -0.8], [0.04, 5.24, -0.24, -0.4]];

export function createStage(canvas: HTMLCanvasElement, ids: string[], extras: Record<string, Extras>, hooks: Hooks, reduced: boolean) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const scene = new THREE.Scene(), coarse = matchMedia("(pointer: coarse)").matches, weak = (navigator.hardwareConcurrency || 4) <= 3;
  const sun = lightStage(gl, scene, !weak); if (coarse) sun.shadow.mapSize.setScalar(1024);
  let camera = createCamera(1), vw = 1, vh = 1, dead = false, dpr = Math.min(devicePixelRatio, weak ? 1 : coarse ? 1.5 : 2);
  const toys = new Map<string, Toy>(), minis = new Map<string, { g: THREE.Group; fit: number; hot: number }>();
  let rick: Toy | undefined, ready = false;

  // ---------- where things are on the page ----------
  let chapters: Chapter[] = [], slots = new Map<string, Box>(), pile: Box | undefined, ride: (Box & { top: number; height: number }) | undefined, park: typeof ride, tall = false, stacked = false;
  const box = (el: Element): Box => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + scrollY + r.height / 2, w: r.width, h: r.height }; };
  /** A box inside something sticky, centred on its own left and top: where it is while its section is pinned. */
  const pinned = (section: Element) => { const b = section.querySelector<HTMLElement>("[data-box]")!, r = section.getBoundingClientRect(); return { x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight, top: r.top + scrollY, height: r.height }; };
  const measure = () => {
    vw = canvas.clientWidth; vh = canvas.clientHeight; 
    // The phone layout in globals.css, and the part of it where words pass below a toy instead of beside it: not on a phone held sideways.
    tall = matchMedia("(max-width: 820px), (max-aspect-ratio: 86/100)").matches; stacked = matchMedia("(max-width: 820px) and (min-height: 521px), (max-aspect-ratio: 86/100)").matches;
    chapters = [...document.querySelectorAll<HTMLElement>("[data-toy]")].map((el) => { const { top, height, ...big } = pinned(el); return { id: el.dataset.toy!, top, height, big, side: el.dataset.side === "left" ? -1 : 1 }; });
    slots = new Map([...document.querySelectorAll<HTMLElement>("[data-slot]")].map((el) => [el.dataset.slot!, box(el)]));
    const one = (s: string) => document.querySelector(s); const p = one("[data-pile]"), r = one("[data-ride]"), k = one("[data-park]");
    pile = p ? box(p) : undefined; ride = r ? pinned(r) : undefined; park = k ? pinned(k) : undefined;
    if (canvas.width !== Math.round(vw * dpr) || canvas.height !== Math.round(vh * dpr)) { gl.setPixelRatio(dpr); gl.setSize(vw, vh, false); camera = createCamera(vw / vh); }
    dirty = true;
  };
  const seen = new ResizeObserver(measure); seen.observe(canvas); seen.observe(document.getElementById("main")!);

  // ---------- pointer: look, spin, poke ----------
  const eye = { x: 0, y: 0, tx: 0, ty: 0 }, off = new AbortController(), on = { signal: off.signal, passive: true };
  let grabbed: string | null = null, moved = 0, lastX = 0, dirty = true;
  const spin = new Map<string, { at: number; v: number }>(), poke = new Map<string, number>(), hit = new Map<string, Box>();
  const under = (e: PointerEvent) => { if ((e.target as Element).closest?.("a, button, input, video, dialog, header, .toy-body > *, .chat-widget")) return null; for (const [id, b] of hit) if (Math.abs(e.clientX - b.x) < b.w / 2 && Math.abs(e.clientY - b.y) < b.h / 2) return id; return null; };
  addEventListener("pointermove", (e) => {
    eye.tx = (e.clientX / vw) * 2 - 1; eye.ty = (e.clientY / vh) * 2 - 1;
    if (grabbed && e.pointerType === "mouse") { const s = spin.get(grabbed) ?? { at: 0, v: 0 }, dx = e.clientX - lastX; s.at += dx * 0.009; s.v = dx * 0.5; spin.set(grabbed, s); moved += Math.abs(dx); dirty = true; }
    else if (e.pointerType === "mouse") document.documentElement.toggleAttribute("data-grab", !!under(e));
    lastX = e.clientX;
  }, on);
  addEventListener("pointerdown", (e) => { grabbed = e.button ? null : under(e); moved = 0; lastX = e.clientX; }, on);
  addEventListener("pointerup", (e) => { if (grabbed && moved < 6 && under(e) === grabbed) { poke.set(grabbed, 1); hooks.onPoke?.(grabbed); dirty = true; } grabbed = null; }, on);
  addEventListener("pointercancel", () => { grabbed = null; }, on);

  // ---------- one frame ----------
  const at = new THREE.Vector3(), to = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e1 = new THREE.Euler();
  const point = (x: number, y: number, out: THREE.Vector3) => onScreen(((x - vw / 2) / vh) * VIEW, ((vh / 2 - y) / vh) * VIEW, out);
  const fitOf = (size: THREE.Vector3, b: Box) => Math.min((b.w / vh) * VIEW / Math.max(size.x, size.z * 0.8), (b.h / vh) * VIEW / size.y);
  const landed = new Map<string, number>();
  let soft = scrollY, drive = 0, speed = 0, time = 0, anything = true, small = -1;
  /** `agent` is acted out by the page's own demo rather than by scrolling. */
  const cue = new Map<string, number>();

  const shade = (toy: Toy, k: number) => { (toy.floor.material as THREE.Material).opacity = SHADE * k; };
  /** How far a drag has turned this toy. Let go, it runs on for a moment and then settles facing front again. */
  const turned = (id: string, dt: number) => {
    const s = spin.get(id); if (!s) return 0;
    if (grabbed !== id) { s.at += s.v * dt; s.v = damp(s.v, 0, 2.2, dt); if (Math.abs(s.v) < 0.4) s.at = damp(s.at, Math.round(s.at / (Math.PI * 2)) * Math.PI * 2, 2.5, dt); }
    return s.at;
  };

  const chapter = (c: Chapter, y: number, dt: number) => {
    const toy = toys.get(c.id); if (!toy) return;
    const now = (y - c.top) / vh, s = reduced ? now : (soft - c.top) / vh, end = c.height / vh - 1, seen = now > -0.8 && now < end + 0.9;
    toy.root.visible = seen; hit.delete(c.id);
    if (!seen) { landed.delete(c.id); return; }
    anything = true;
    shade(toy, smoothstep(now, -0.15, 0.1));
    const beside: Box = stacked ? { x: vw / 2, y: vh * 0.25, w: vw * 0.8, h: vh * 0.27 } : { x: vw * (0.5 + c.side * 0.24), y: vh * 0.55, w: vw * 0.4, h: vh * 0.62 };
    const b = smootherstep(s, 0.14, 0.66), where = mix(c.big, beside, reduced ? Math.round(b) : b);
    where.y += clamp(-now, 0, 1) * vh * 0.4 - Math.max(0, now - end) * vh;
    const built = reduced ? 1 : clamp((s + 0.62) / 0.8, 0, 1), p = cue.get(c.id) ?? (reduced ? 0.7 : clamp((s - 0.1) / Math.max(0.4, end - 0.1), 0, 1));
    const n = pose(toy, built, extras[c.id]?.act, { p, t: time, poke: poke.get(c.id) ?? 0 });
    const was = landed.get(c.id); if (was !== undefined && n > was) hooks.onLand?.(n); landed.set(c.id, n);
    const k = poke.get(c.id) ?? 0, squash = Math.sin(k * 14) * 0.09 * k;
    toy.root.rotation.set(eye.y * 0.05, -c.side * lerp(0.42, 0.5, b) + Math.sin(time * 0.6) * 0.05 + (p - 0.5) * 0.5 * c.side + eye.x * 0.16 + turned(c.id, dt), 0);
    toy.root.scale.setScalar(fitOf(toy.size, where)).multiply(at.set(1 - squash * 0.6, 1 + squash, 1 - squash * 0.6));
    point(where.x, where.y, toy.root.position);
    if (built > 0.9) hit.set(c.id, where);
  };

  /** The rickshaw's own three scenes: loaded at the top, driving through the years, and parked with an empty roof at the end. */
  const rickshaw = (y: number, dt: number) => {
    if (!rick || !ready) return; // until the rest is here, its pictures are still on the page
    const r = rick.root; let b: Box | undefined, yaw = 0.62, lean = 0, load = 0, dark = 1;
    road.visible = ghost.visible = false; rick.n.parcel.visible = false; hit.delete("rickshaw");
    if (pile && y < vh * 1.7) {
      const s = y / vh - wait() + (tall ? 0.2 : 0), away = smoothstep(s, 0.6, 1.25); b = { ...pile, y: pile.y - y, x: pile.x + away * vw * 0.9 }; if (!tall) b.y += clamp(s, 0, 0.6) * vh * 0.55; /* on phones the words come right below it */ yaw = lerp(0.5, 1.45, smoothstep(s, 0.45, 0.8)); lean = away * 0.07; load = 1;
      if (ready) speed = away > 0 && away < 1 ? 5 : 0;
    } else if (ride && y > ride.top - vh * 0.9 && y < ride.top + ride.height) {
      const s = ((reduced ? y : soft) - ride.top) / vh, end = ride.height / vh - 1, inn = smoothstep(s, -0.75, 0.05), out = Math.max(0, (y - ride.top) / vh - end);
      b = { ...ride, x: ride.x - (1 - inn) * vw + out * vw * 1.3 }; yaw = 1.12; road.visible = true; dark = smoothstep(s, -0.25, 0);
      speed = (y - soft) / vh * 14 + (reduced ? 0 : 1.4); lean = clamp(speed * 0.006, -0.08, 0.08);
    } else if (park && y > park.top - vh) {
      const s = ((reduced ? y : soft) - park.top) / vh, inn = smootherstep(s, -0.8, -0.1); b = { ...park, x: park.x - (1 - inn) * vw * 1.1, y: park.y - (tall ? y - park.top : Math.min(0, y - park.top) * 0.12) };
      yaw = lerp(1.3, 0.62, smoothstep(s, -0.35, 0)); speed = inn < 1 ? (1 - inn) * 9 : 0; const drop = reduced ? 1 : tall ? smoothstep(s, -0.3, -0.02) : smoothstep(s, 0.02, 0.3); ghost.visible = drop < 1; rick.n.parcel.visible = drop > 0.02; load = 2 + drop;
    }
    r.visible = !!b; if (!b) return; shade(rick, dark);
    anything = true; drive += speed * dt * 0.5;
    pose(rick, 1, extras.rickshaw?.act, { p: drive, t: time, poke: poke.get("rickshaw") ?? 0 });
    if (load > 2) { const d = load - 2; rick.n.parcel.position.y += (1 - d) * 4; rick.n.parcel.rotateY((1 - d) * 3); }
    // Loaded, the box has to hold the pile as well.
    const size = load === 1 ? at.set(2.7, 6.3, 2.6) : at.set(2.2, 3.5, 2.4), f = Math.min((b.w / vh) * VIEW / size.x, (b.h / vh) * VIEW / size.y);
    r.scale.setScalar(f); point(b.x, b.y + (b.h / 2) - ((rick.size.y / 2) * f / VIEW) * vh, r.position);
    r.rotation.set(-lean, yaw + eye.x * 0.1 + turned("rickshaw", dt), 0); r.updateMatrixWorld();
    dashes.forEach((d, i) => { d.position.z = 6.5 - ((((drive * 1.9 + i * 1.3) % 13) + 13) % 13); });
    ghost.position.y = 1.35 + Math.sin(time * 2) * 0.06; hit.set("rickshaw", { ...b, w: Math.min(b.w, 3 * f / VIEW * vh) });
  };

  /** The shelf's toys: on the roof at the top of the page, then a hop each into their own place. */
  const shelf = (y: number, dt: number) => {
    if (!rick || !ready) return;
    let i = 0;
    for (const id of ids) {
      const m = minis.get(id), slot = slots.get(id), [px, py, pz, turn] = PILE[i % PILE.length], order = i++;
      if (!m || !slot) continue;
      const sy = slot.y - y, s = (reduced ? y : soft) / vh - wait();
      m.g.visible = sy > -slot.h && (y < vh * 1.4 || sy < vh + slot.h); if (!m.g.visible) continue;
      anything = true;
      const h = reduced ? (s > 0.35 ? 1 : 0) : smootherstep(s, 0.1 + (PILE.length - order) * 0.018, 0.5 + (PILE.length - order) * 0.018);
      m.hot = damp(m.hot, hot === id ? 1 : 0, 9, dt);
      // On the roof.
      const local = to.set(px, py + 0.42 - rick.size.y / 2 + 0.02, pz), jig = reduced ? 0 : Math.abs(Math.sin(time * 2.1 + order)) * 0.012 * (order > 8 ? 2 : 1);
      local.y += jig; rick.root.localToWorld(local); q1.copy(rick.root.quaternion).multiply(q2.setFromEuler(e1.set(0, turn, 0)));
      const onRoof = rick.root.scale.x * m.fit * 1.06;
      // In its place.
      point(slot.x, sy - m.hot * slot.h * 0.06, at); const there = Math.min(slot.w, slot.h) / vh * VIEW * m.fit * 0.86 * (1 + m.hot * 0.12), arc = Math.sin(Math.PI * h);
      m.g.position.copy(local).lerp(at, h); m.g.position.y += arc * 1.3; m.g.position.z += arc * 1.6;
      m.g.quaternion.copy(q1).slerp(q2.setFromEuler(e1.set(0.1, -0.45 + eye.x * 0.25 + m.hot * Math.sin(time * 3) * 0.5, 0)), h); if (arc > 0.01) m.g.rotateY(arc * 2.4);
      m.g.scale.setScalar(lerp(onRoof, there, h));
    }
  };
  /** Screens to scroll before the whole pile has been in view: 0 on wide windows, some on phones, where it starts below the words. */
  const wait = () => pile ? Math.max(0, (pile.y + pile.h / 2 - vh) / vh) : 0;
  let hot: string | null = null;
  addEventListener("pointerover", (e) => { hot = (e.target as Element).closest?.("[data-hot]")?.getAttribute("data-hot") ?? null; dirty = true; }, on);
  addEventListener("focusin", (e) => { hot = (e.target as Element).closest?.("[data-hot]")?.getAttribute("data-hot") ?? null; dirty = true; }, on);
  addEventListener("scroll", () => { dirty = true; }, on);

  // Props that only the rickshaw needs: the road's dashes, and the outline of a parcel that isn't there yet.
  const road = new THREE.Group(), dashes = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.62), new THREE.MeshBasicMaterial({ color: "#FBF8EF", toneMapped: false })); road.add(m); return m; });
  const ghost = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.95, 0.8, 0.95)), new THREE.LineDashedMaterial({ color: "#16121F", dashSize: 0.1, gapSize: 0.07 })); ghost.computeLineDistances();

  // ---------- speed: step down when frames are slow, give up if it still crawls ----------
  const sharp = dpr; let frames = 0, since = 0, strikes = 0, before = 0, capped = false;
  const watch = (ms: number) => {
    if (capped) return; if (document.hidden || ms > 400) { frames = since = 0; return; }
    since += ms; if (++frames < 70) return;
    const fps = 1000 * frames / since; frames = since = 0;
    if (fps > 42) { strikes = 0; return; }
    if (++strikes < 2) return; strikes = 0;
    // About 30 a second and the last step changed nothing: a battery saver sets that pace, not the graphics chip.
    if (before && fps > 27 && fps < before * 1.15) { capped = true; dpr = sharp; measure(); return; } before = fps;
    if (dpr > 1) { dpr = Math.max(1, dpr - 0.5); measure(); } else if (gl.shadowMap.enabled) { gl.shadowMap.enabled = false; sun.castShadow = false; scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) m.needsUpdate = true; }); } else if (fps < 14) fail();
  };

  let last = performance.now(), raf = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const ms = now - last, dt = Math.min(ms / 1000, 0.05); last = now;
    if (reduced && !dirty) return; // with reduced motion a frame is only drawn when something changed
    dirty = false; const y = scrollY;
    if (!reduced) { time += dt; soft = Math.abs(y - soft) > vh * 2.5 ? y : damp(soft, y, 9, dt); eye.x = damp(eye.x, eye.tx, 4, dt); eye.y = damp(eye.y, eye.ty, 4, dt); } else soft = y;
    for (const [id, k] of poke) { const v = reduced ? 0 : k - dt * 0.85; if (v <= 0) poke.delete(id); else poke.set(id, v); }
    anything = false;
    for (const c of chapters) chapter(c, y, dt);
    rickshaw(y, dt); shelf(y, dt);
    const draw = anything ? 1 : 0; if (draw || small !== 0) { gl.render(scene, camera); if (draw && !reduced) watch(ms); } else frames = since = 0; small = draw;
  };

  const fail = () => { if (dead) return; dispose(); hooks.onFail(); };
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (canvas.isConnected) fail(); }, { signal: off.signal });
  const dispose = () => { dead = true; cancelAnimationFrame(raf); off.abort(); seen.disconnect(); for (const m of Object.values(materials)) m.dispose(); /* they outlive this renderer and would hold on to it */ gl.dispose(); document.documentElement.removeAttribute("data-grab"); };

  /** Nearest first, so whoever opens a link to the middle of the page gets that toy before the others. */
  const load = async () => {
    measure();
    const near = (id: string) => { const c = chapters.find((x) => x.id === id); return c ? Math.abs(c.top - scrollY) : 0; };
    try {
      rick = await loadToy("rickshaw"); if (dead) return;
      rick.root.add(road); road.position.y = -rick.size.y / 2 + 0.02; rick.root.add(ghost); rick.root.visible = false; scene.add(rick.root); raf = requestAnimationFrame(frame);
      const list = [...new Set([...ids, ...chapters.map((c) => c.id)])].sort((a, b) => near(a) - near(b));
      const next = async (): Promise<void> => {
        const id = list.shift(); if (!id || dead) return;
        const toy = await loadToy(id).catch((e) => { console.error(`The toy "${id}" could not load`, e); return null; }); if (dead) return;
        if (toy) {
          if (ids.includes(id)) { const g = miniature(toy); g.visible = false; scene.add(g); minis.set(id, { g, fit: 1 / Math.max(toy.size.x, toy.size.y, toy.size.z * 0.8), hot: 0 }); }
          for (const [k, src] of Object.entries(extras[id]?.screens ?? {})) showImage(gl, toy.screens[k], src, () => { dirty = true; });
          toy.root.visible = false; scene.add(toy.root); toys.set(id, toy); dirty = true; hooks.onToy(id);
        }
        return next();
      };
      await Promise.all([next(), next(), next()]); if (dead) return;
      await gl.compileAsync(scene, camera).catch(() => {}); if (dead) return;
      ready = dirty = true; hooks.onReady();
    } catch (e) { console.error("The 3D stage could not start", e); fail(); }
  };
  void load();
  return { dispose, cue: (id: string, p: number) => { cue.set(id, p); dirty = true; }, stats: () => ({ calls: gl.info.render.calls, triangles: gl.info.render.triangles, dpr, shadows: gl.shadowMap.enabled }) };
}
