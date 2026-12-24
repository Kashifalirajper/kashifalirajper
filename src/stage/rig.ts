/**
 * Everything the toys share: materials, light, loading, and how a toy puts itself together.
 * No React and no DOM beyond the canvas, so scripts/world/preview.mjs can render the very same thing outside the site.
 */
import * as THREE from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const { clamp } = THREE.MathUtils;
/** World units from the top of the window to the bottom, at the depth where toys stand. */
export const VIEW = 10;
const FOV = 26, TILT = THREE.MathUtils.degToRad(13);

export function createCamera(aspect: number) {
  const c = new THREE.PerspectiveCamera(FOV, aspect, 1, 90), d = VIEW / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  c.position.set(0, Math.sin(TILT) * d, Math.cos(TILT) * d); c.lookAt(0, 0, 0); c.updateMatrixWorld();
  return c;
}
/** The point on the plane facing the camera that is `x` right and `y` up from the middle of the window, in world units. */
export const onScreen = (x: number, y: number, out: THREE.Vector3) => out.set(x, y * Math.cos(TILT), -y * Math.sin(TILT));

/** Fine paper-clay grain in the model's own space, so it travels with a toy and needs no UVs or texture. */
function grain(m: THREE.Material, amount: number) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vGrain;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvGrain = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vGrain;
float gHash(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float gNoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(gHash(i), gHash(i+vec3(1,0,0)), f.x), mix(gHash(i+vec3(0,1,0)), gHash(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(gHash(i+vec3(0,0,1)), gHash(i+vec3(1,0,1)), f.x), mix(gHash(i+vec3(0,1,1)), gHash(i+vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
float gFade = 1.0 - smoothstep(0.02, 0.09, fwidth(vGrain.x) + fwidth(vGrain.y) + fwidth(vGrain.z));
diffuseColor.rgb *= 1.0 + (gNoise(vGrain * 26.0) - 0.5) * ${amount.toFixed(3)} * gFade + (gNoise(vGrain * 2.6) - 0.5) * ${(amount * 0.6).toFixed(3)};`);
  };
  return m;
}

/** Four materials dress every toy, so all of them share the same few shaders. */
export const materials: Record<string, THREE.Material> = {
  clay: grain(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 }), 0.09),
  gloss: grain(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32 }), 0.02),
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.75 }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
};
/** How dark a shadow is on the page. Each toy has its own floor, faded in once the toy before it has left: a floor catches every shadow that falls on it. */
export const SHADE = 0.32;

/** Sun, sky and tone. One fixed light, so a toy looks the same wherever it is on the page. */
export function lightStage(gl: THREE.WebGLRenderer, scene: THREE.Scene, shadows: boolean) {
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.06; gl.setClearColor(0, 0);
  gl.shadowMap.enabled = shadows; gl.shadowMap.type = THREE.PCFShadowMap;
  const sky = new THREE.Scene(); sky.background = new THREE.Color("#8f8aa6");
  const panel = (color: string, power: number, w: number, h: number, at: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide, toneMapped: false }));
    m.position.set(...at); m.lookAt(0, 0, 0); sky.add(m);
  };
  panel("#fff4e2", 3.2, 14, 14, [0, 10, 0.01]); panel("#ffe0c2", 2.2, 10, 6, [-10, 3, 4]); panel("#cfd8ff", 1.7, 10, 6, [10, 3, 4]); panel("#fff1d6", 0.9, 20, 20, [0, -8, 0.01]);
  const pmrem = new THREE.PMREMGenerator(gl);
  scene.environment = pmrem.fromScene(sky, 0.03).texture; scene.environmentIntensity = 0.9; pmrem.dispose();
  const sun = new THREE.DirectionalLight("#FFF1DC", 3.1); sun.position.set(-11, 22, 15);
  sun.castShadow = shadows; sun.shadow.mapSize.setScalar(2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.05;
  const c = sun.shadow.camera; c.left = -13; c.right = 13; c.top = 11; c.bottom = -11; c.near = 6; c.far = 52;
  scene.add(sun, sun.target);
  return sun;
}

/** What a toy is told every frame. A toy's `act` only reads these and poses its parts, so scrubbing back always works. */
export type Moment = {
  /** 0 to 1 as the visitor scrolls through the toy's chapter, once it is built. */ p: number;
  /** Seconds, for idle movement. Stands still at 0 when motion is reduced. */ t: number;
  /** Jumps to 1 when the toy is clicked and falls back to 0 over about 1.2 s. */ poke: number;
};
export type Nodes = Record<string, THREE.Object3D>;
export type Act = (n: Nodes, m: Moment) => void;
type Part = { o: THREE.Object3D; p: THREE.Vector3; q: THREE.Quaternion; from: THREE.Vector3; turn: THREE.Vector3; start: number };
export type Toy = {
  /** Holds the model with its middle at the origin. */ root: THREE.Group;
  size: THREE.Vector3; n: Nodes; screens: Record<string, THREE.Mesh>; parts: Part[]; floor: THREE.Mesh;
};

/** How long one part takes to fly in, as a share of the whole build. */
const FLIGHT = 0.42;
const back = (x: number) => { const k = 1.6; return 1 + (k + 1) * (x - 1) ** 3 + k * (x - 1) ** 2; };

/** Models are stored gzipped, because not every host compresses .glb. A host may also unpack them itself, so go by the first two bytes. */
async function loadModel(name: string) {
  const r = await fetch(`/world/${name}.glb.gz`);
  if (!r.ok) throw new Error(`${name}: ${r.status}`);
  let data = await r.arrayBuffer();
  const [a, b] = new Uint8Array(data, 0, 2);
  if (a === 0x1f && b === 0x8b) data = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  return (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data, "")).scene;
}

export async function loadToy(name: string): Promise<Toy> {
  const scene = await loadModel(name), n: Nodes = {}, screens: Toy["screens"] = {}, box = new THREE.Box3().setFromObject(scene), mid = box.getCenter(new THREE.Vector3());
  const movable: THREE.Object3D[] = [];
  scene.traverse((o) => {
    const raw = (o.userData.name as string) || o.name, mesh = o as THREE.Mesh; // three strips ":" and "." from names but keeps the original here
    if (!mesh.isMesh) { if (o.parent === scene) { n[raw] = o; movable.push(o); } return; }
    const mat = (mesh.material as THREE.Material).name;
    if (raw.startsWith("screen:")) { screens[raw.slice(7)] = mesh; mesh.material = new THREE.MeshBasicMaterial({ color: "#2C2540", toneMapped: false }); return; }
    if (materials[mat]) mesh.material = materials[mat];
    mesh.castShadow = mesh.receiveShadow = mat !== "glow";
  });
  scene.position.copy(mid).negate();
  // Parts fly in from where they already are, only further out, in the order the model names them.
  const last = Math.max(1, movable.length - 1), b = new THREE.Box3();
  const parts = movable.map((o, i): Part => {
    const c = b.setFromObject(o).isEmpty() ? o.position.clone() : b.getCenter(new THREE.Vector3());
    const out = c.sub(mid).multiply(new THREE.Vector3(1, 0.7, 0.8)); if (out.length() < 0.3) out.set(Math.sin(i * 2.4), 0.6, Math.cos(i * 2.4) * 0.6);
    out.normalize().multiplyScalar(5.2); out.y += 1.6; out.z = Math.max(out.z, -2) + 1.5;
    return { o, p: o.position.clone(), q: o.quaternion.clone(), from: out, turn: new THREE.Vector3(Math.sin(i * 7.1) * 2.6, Math.sin(i * 3.7) * 3, Math.sin(i * 5.3) * 2.2), start: (i / last) * (1 - FLIGHT) };
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 18).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: "#2a1a3a", transparent: true, opacity: SHADE, depthWrite: false }));
  floor.receiveShadow = true; floor.position.y = box.min.y - mid.y; floor.renderOrder = -1;
  const root = new THREE.Group(); root.add(scene, floor);
  return { root, size: box.getSize(new THREE.Vector3()), n, screens, parts, floor };
}

const e = new THREE.Euler(), q = new THREE.Quaternion();
/** Poses a toy: `built` 0 is parts all over the place, 1 is whole. Returns how many parts have landed. */
export function pose(toy: Toy, built: number, act: Act | undefined, m: Moment) {
  for (const { o, p, q: home } of toy.parts) { o.position.copy(p); o.quaternion.copy(home); o.scale.setScalar(1); }
  act?.(toy.n, m);
  let landed = 0;
  for (const { o, from, turn, start } of toy.parts) {
    const x = clamp((built - start) / FLIGHT, 0, 1);
    if (x > 0.72) landed++;
    if (x >= 1) continue;
    const k = 1 - back(x), far = 1 - x;
    o.position.addScaledVector(from, k); o.quaternion.multiply(q.setFromEuler(e.set(turn.x * far * far, turn.y * far * far, turn.z * far * far)));
    o.scale.multiplyScalar(clamp(x * 2.6, 0.0001, 1));
  }
  return landed;
}

/** The whole toy as one mesh per material, for the places where many stand together. */
export function miniature(toy: Toy) {
  pose(toy, 1, undefined, { p: 0, t: 0, poke: 0 });
  toy.root.updateMatrixWorld(true);
  const inv = toy.root.matrixWorld.clone().invert(), by = new Map<THREE.Material, { pos: number[]; nor: number[]; col: number[]; idx: number[] }>(), v = new THREE.Vector3(), m = new THREE.Matrix4(), nm = new THREE.Matrix3(), c = new THREE.Color();
  toy.root.traverse((o) => {
    const mesh = o as THREE.Mesh; if (!mesh.isMesh || mesh === toy.floor) return;
    const { position: P, normal: N, color: C } = mesh.geometry.attributes, screen = !C, mat = screen ? materials.glow : mesh.material as THREE.Material;
    const out = by.get(mat) ?? by.set(mat, { pos: [], nor: [], col: [], idx: [] }).get(mat)!, base = out.pos.length / 3;
    m.multiplyMatrices(inv, mesh.matrixWorld); nm.getNormalMatrix(m);
    if (screen) c.copy((mesh.material as THREE.MeshBasicMaterial).color);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); out.pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); out.nor.push(v.x, v.y, v.z);
      if (screen) out.col.push(c.r, c.g, c.b); else out.col.push(C.getX(i), C.getY(i), C.getZ(i));
    }
    const idx = mesh.geometry.index!; for (let i = 0; i < idx.count; i++) out.idx.push(base + idx.getX(i));
  });
  const g = new THREE.Group();
  for (const [mat, d] of by) {
    const geo = new THREE.BufferGeometry(); geo.setIndex(d.idx);
    geo.setAttribute("position", new THREE.Float32BufferAttribute(d.pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(d.nor, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(d.col, 3));
    const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = mesh.receiveShadow = mat !== materials.glow; g.add(mesh);
  }
  return g;
}

/** Puts a real image on a model's screen. It stays dark until the image arrives, or if it never does. */
export function showImage(gl: THREE.WebGLRenderer, mesh: THREE.Mesh | undefined, src: string, done?: () => void) {
  if (!mesh) return;
  const tex = new THREE.TextureLoader().load(src, () => { const m = mesh.material as THREE.MeshBasicMaterial; gl.initTexture(tex); m.map = tex; m.color.set("#ffffff"); m.needsUpdate = true; done?.(); });
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
}
