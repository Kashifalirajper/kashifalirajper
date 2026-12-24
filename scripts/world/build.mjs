// Bakes and exports the toys. Usage:
//   npm run world                    every toy that has a file in src/stage/toys
//   npm run world -- oddcity         only that one
//
// Baking: for every vertex we shoot rays into the hemisphere above it. Blocked rays darken the
// vertex and tint it with the colour they hit, which is where the soft contact shadows and colour
// bounce come from. It costs nothing at runtime because it ships as vertex colour.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { MeshBVH } from "three-mesh-bvh";
import { Document, NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { meshopt, weld, dedup, prune } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
import fs from "node:fs";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { Kit } from "./kit.mjs";

const OUT = fileURLToPath(new URL("../../public/world/", import.meta.url));
const RAYS = 40;

// Fibonacci-sampled cosine hemisphere around +z, reused for every vertex.
const dirs = Array.from({ length: RAYS }, (_, i) => {
  const u = (i + 0.5) / RAYS, a = i * 2.399963;
  return new THREE.Vector3(Math.sqrt(u) * Math.cos(a), Math.sqrt(u) * Math.sin(a), Math.sqrt(1 - u));
});

const lin = (hex) => new THREE.Color(hex); // THREE.Color parses hex as sRGB and stores linear

function buildScene(kit) {
  const geos = [], colors = [];
  for (const n of kit.nodes.values()) {
    if (n.occlude === false) continue;
    for (const p of n.parts) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", p.geo.attributes.position.clone());
      g.setIndex(p.geo.index.clone());
      geos.push(g);
      const c = lin(p.color);
      for (let i = 0; i < p.geo.index.count / 3; i++) colors.push(c.r, c.g, c.b);
    }
  }
  const merged = mergeGeometries(geos);
  // `indirect` keeps triangle order, so faceIndex still maps to our colour table.
  return { bvh: new MeshBVH(merged, { indirect: true }), colors, merged };
}

const ray = new THREE.Ray(), q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), nrm = new THREE.Vector3();
function shade(scene, pos, normal, reach, ground, out) {
  q.setFromUnitVectors(Z, normal);
  let open = 0, r = 0, g = 0, b = 0;
  ray.origin.copy(pos).addScaledVector(normal, 0.012);
  for (const d of dirs) {
    ray.direction.copy(d).applyQuaternion(q);
    const hit = scene.bvh.raycastFirst(ray, THREE.DoubleSide, 0, reach);
    let dist = hit ? hit.distance : Infinity, f = hit ? hit.faceIndex : -1;
    if (ground && ray.direction.y < -1e-3) {
      const t = -ray.origin.y / ray.direction.y;
      if (t > 0 && t < dist && t < reach) { dist = t; f = -1; }
    }
    if (dist === Infinity) { open += 1; continue; }
    const vis = Math.min(1, dist / reach) ** 1.2;
    open += vis;
    if (f >= 0) { const k = (1 - vis) * 0.62; r += scene.colors[f * 3] * k; g += scene.colors[f * 3 + 1] * k; b += scene.colors[f * 3 + 2] * k; }
    else { const k = (1 - vis) * 0.4; r += k; g += k; b += k; }
  }
  return out.set(open + r, open + g, open + b).multiplyScalar(1 / RAYS);
}

async function build(name) {
  const t0 = performance.now();
  const mod = await import(new URL(`./${name}.mjs`, import.meta.url));
  const kit = new Kit(name);
  mod.default(kit);
  const scene = buildScene(kit);
  const doc = new Document();
  const buf = doc.createBuffer(), gscene = doc.createScene(name);
  const mats = {}, matOf = (m) => (mats[m] ??= doc.createMaterial(m));
  const acc = (arr, type, norm = false) => doc.createAccessor().setArray(arr).setType(type).setNormalized(norm).setBuffer(buf);
  let tris = 0;

  const v = new THREE.Vector3(), out = new THREE.Vector3();
  for (const [nodeName, node] of kit.nodes) {
    if (!node.parts.length && !kit.screens.some((s) => s.node === nodeName)) continue;
    const gnode = doc.createNode(nodeName).setTranslation(node.pivot);
    gscene.addChild(gnode);
    const byMat = new Map();
    for (const p of node.parts) (byMat.get(p.mat) ?? byMat.set(p.mat, []).get(p.mat)).push(p);
    for (const [mat, parts] of byMat) {
      const geos = parts.map((p) => {
        const P = p.geo.attributes.position, N = p.geo.attributes.normal, col = new Uint16Array(P.count * 4), c = lin(p.color);
        for (let i = 0; i < P.count; i++) {
          v.fromBufferAttribute(P, i); nrm.fromBufferAttribute(N, i).normalize();
          if (mat === "glow" || !isFinite(nrm.x)) out.set(1, 1, 1);
          else shade(scene, v, nrm, node.reach ?? 2.6, name !== "rickshaw", out);
          for (const [k, a, b] of [[0, c.r, out.x], [1, c.g, out.y], [2, c.b, out.z]]) col[i * 4 + k] = Math.min(65535, Math.max(0, a * b * 65535));
          col[i * 4 + 3] = 65535;
        }
        const g = new THREE.BufferGeometry();
        const pp = P.clone(); pp.applyMatrix4(new THREE.Matrix4().makeTranslation(-node.pivot[0], -node.pivot[1], -node.pivot[2]));
        g.setAttribute("position", pp); g.setAttribute("normal", N); g.setAttribute("color", new THREE.BufferAttribute(col, 4, true)); g.setIndex(p.geo.index);
        return g;
      });
      const m = mergeGeometries(geos);
      tris += m.index.count / 3;
      const prim = doc.createPrimitive().setMaterial(matOf(mat))
        .setAttribute("POSITION", acc(new Float32Array(m.attributes.position.array), "VEC3"))
        .setAttribute("NORMAL", acc(new Float32Array(m.attributes.normal.array), "VEC3"))
        .setAttribute("COLOR_0", acc(new Uint16Array(m.attributes.color.array), "VEC4", true))
        .setIndices(acc(new Uint32Array(m.index.array), "SCALAR"));
      // The mesh sits on a child so quantisation can rescale it without moving the animated pivot.
      gnode.addChild(doc.createNode(`${nodeName}.${mat}`).setMesh(doc.createMesh(`${nodeName}.${mat}`).addPrimitive(prim)));
    }
    for (const s of kit.screens.filter((x) => x.node === nodeName)) {
      const g = s.geo; g.translate(-node.pivot[0], -node.pivot[1], -node.pivot[2]);
      const prim = doc.createPrimitive().setMaterial(matOf("screen"))
        .setAttribute("POSITION", acc(new Float32Array(g.attributes.position.array), "VEC3"))
        .setAttribute("NORMAL", acc(new Float32Array(g.attributes.normal.array), "VEC3"))
        .setAttribute("TEXCOORD_0", acc(new Float32Array(g.attributes.uv.array), "VEC2"))
        .setIndices(acc(new Uint32Array(g.index.array), "SCALAR"));
      gnode.addChild(doc.createNode(`screen:${s.name}`).setMesh(doc.createMesh(`screen:${s.name}`).addPrimitive(prim)));
    }
  }

  await MeshoptEncoder.ready;
  await doc.transform(dedup({ keepUniqueNames: true }), weld(), prune({ keepLeaves: true, keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: "medium", quantizePosition: 14, quantizeTexcoord: 12 }));
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder });
  fs.mkdirSync(OUT, { recursive: true });
  const bin = gzipSync(await io.writeBinary(doc), { level: 9 }); // see loadModel in src/stage/rig.ts
  fs.writeFileSync(`${OUT}${name}.glb.gz`, bin);
  console.log(`${name.padEnd(9)} ${String(Math.round(tris / 1000)).padStart(4)}k tris  ${String(Math.round(bin.length / 1024)).padStart(5)} KB  ${((performance.now() - t0) / 1000).toFixed(1)}s`);
  return kit;
}

const want = process.argv.slice(2);
const all = fs.readdirSync(new URL("../../src/stage/toys/", import.meta.url)).map((f) => f.replace(".ts", "")).filter((n) => n !== "index");
for (const n of want.length ? want : all) await build(n);
