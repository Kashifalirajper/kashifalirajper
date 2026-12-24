// Modelling kit for Kashif's World. Every prop in the world is authored in code with these
// primitives, then baked (AO + colour bounce) and exported to GLB by build.mjs.
//
// Conventions
//   - 1 unit = roughly 1 metre of toy scale. +x right, +y up, +z towards the viewer.
//   - `at` is the BOTTOM-CENTRE of box/cyl/cone/lathe/extrude, and the CENTRE of sphere/torus.
//   - colours are sRGB hex; `mat` is one of clay | gloss | metal | glow.
import * as THREE from "three";
import { Font } from "three/addons/loaders/FontLoader.js";
import { mergeVertices, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import opentype from "opentype.js";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

/** Palette. Wraplet's brand colours plus the few neutrals and greens the set needs. */
export const C = {
  cream: "#FBF8EF",
  paper: "#FFF1D6",
  sand: "#F3DDB3",
  tan: "#D9A66B",
  wood: "#B9743F",
  woodDark: "#7A4526",
  ink: "#16121F",
  inkSoft: "#2C2540",
  slate: "#4D4560",
  mist: "#D9D4E6",
  blue: "#2D5BFF",
  blueDeep: "#1731A5",
  sky: "#9CC4FF",
  orange: "#FF6B2C",
  orangeDeep: "#D9480F",
  purple: "#7A44F5",
  purpleDeep: "#4B22B0",
  lilac: "#CDB8FF",
  yellow: "#FFC73A",
  yellowDeep: "#E89B0C",
  pink: "#FF4F9A",
  blush: "#FFC2D9",
  leaf: "#2FB585",
  leafDark: "#14775A",
  lime: "#B8E986",
  road: "#3A3350",
  white: "#FFFFFF",
};

const toFont = () => {
  const file = fileURLToPath(
    new URL("../../node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff", import.meta.url),
  );
  const buf = fs.readFileSync(file);
  const f = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  const scale = 1000 / f.unitsPerEm;
  const glyphs = {};
  for (let i = 0; i < f.glyphs.length; i++) {
    const g = f.glyphs.get(i);
    for (const u of g.unicodes ?? []) {
      const o = g.path.commands
        .map((c) => {
          const n = (v) => Math.round(v * scale);
          if (c.type === "M") return `m ${n(c.x)} ${n(c.y)}`;
          if (c.type === "L") return `l ${n(c.x)} ${n(c.y)}`;
          if (c.type === "Q") return `q ${n(c.x)} ${n(c.y)} ${n(c.x1)} ${n(c.y1)}`;
          if (c.type === "C") return `b ${n(c.x)} ${n(c.y)} ${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)}`;
          return "";
        })
        .join(" ");
      glyphs[String.fromCodePoint(u)] = { ha: Math.round(g.advanceWidth * scale), o };
    }
  }
  return new Font({
    glyphs,
    familyName: "Bricolage",
    resolution: 1000,
    ascender: f.ascender * scale,
    descender: f.descender * scale,
    underlineThickness: 50,
    underlinePosition: -100,
    boundingBox: { yMin: f.tables.head.yMin * scale, yMax: f.tables.head.yMax * scale },
  });
};
let font;

/** Box with rounded edges. Large faces are subdivided so baked shading has vertices to live on. */
export function roundedBox(w, h, d, r = 0.06, seg = 2, maxEdge = 1.2) {
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
  const inner = [w / 2 - r, h / 2 - r, d / 2 - r];
  const axis = (half) => {
    const out = [];
    for (let i = seg; i >= 1; i--) out.push(-half - r * Math.tan((i / seg) * (Math.PI / 4)));
    const n = Math.max(1, Math.ceil((half * 2) / maxEdge));
    for (let i = 0; i <= n; i++) out.push(-half + (2 * half * i) / n);
    for (let i = 1; i <= seg; i++) out.push(half + r * Math.tan((i / seg) * (Math.PI / 4)));
    return out;
  };
  const ax = inner.map(axis);
  const full = [w / 2, h / 2, d / 2];
  const pos = [], nor = [], idx = [];
  const v = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (const [a, b, k] of [[1, 2, 0], [2, 0, 1], [0, 1, 2]]) {
    for (const s of [1, -1]) {
      const base = pos.length / 3;
      const U = ax[a], V = ax[b];
      for (const q of V) for (const p of U) {
        v.setComponent(a, p); v.setComponent(b, q); v.setComponent(k, s * full[k]);
        c.set(
          THREE.MathUtils.clamp(v.x, -inner[0], inner[0]),
          THREE.MathUtils.clamp(v.y, -inner[1], inner[1]),
          THREE.MathUtils.clamp(v.z, -inner[2], inner[2]),
        );
        n.subVectors(v, c).normalize();
        pos.push(c.x + n.x * r, c.y + n.y * r, c.z + n.z * r);
        nor.push(n.x, n.y, n.z);
      }
      const L = U.length;
      for (let j = 0; j < V.length - 1; j++) for (let i = 0; i < L - 1; i++) {
        const o = base + j * L + i;
        if (s > 0) idx.push(o, o + 1, o + L, o + 1, o + L + 1, o + L);
        else idx.push(o, o + L, o + 1, o + 1, o + L, o + L + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

/** Rounded rectangle outline, centred. */
export function rrect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

const V3 = (a) => new THREE.Vector3(...a);

export class Kit {
  /** nodes: Map<name, {pivot:[x,y,z], parts:[{geo, color, mat}]}>; "static" is the merged set dressing. */
  constructor(name) {
    this.name = name;
    this.nodes = new Map([["static", { pivot: [0, 0, 0], parts: [] }]]);
    this.screens = [];
    this.cur = "static";
    this.stack = [new THREE.Matrix4()];
    this._seed = 7;
  }
  get m() { return this.stack[this.stack.length - 1]; }

  /** Deterministic random in [a,b): rebuilding gives byte-identical models. */
  rnd(a = 0, b = 1) {
    this._seed = (this._seed * 1664525 + 1013904223) >>> 0;
    return a + (this._seed / 4294967296) * (b - a);
  }

  /** Run fn inside a transform. */
  group({ at = [0, 0, 0], rot = [0, 0, 0], scale = 1 } = {}, fn) {
    const s = Array.isArray(scale) ? scale : [scale, scale, scale];
    const m = new THREE.Matrix4().compose(V3(at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V3(s));
    this.stack.push(this.m.clone().multiply(m));
    fn();
    this.stack.pop();
  }

  /** A separately animatable object. `pivot` (in current space) is what it rotates and scales around. */
  node(name, pivot, fn, opts = {}) {
    if (this.nodes.has(name)) throw new Error(`duplicate node ${name}`);
    const p = V3(pivot).applyMatrix4(this.m);
    this.nodes.set(name, { pivot: p.toArray(), parts: [], ...opts });
    const prev = this.cur;
    this.cur = name;
    fn();
    this.cur = prev;
  }

  /** Rounded plane with 0..1 UVs, facing +z, that the runtime fills with a real image. `at` is its centre. */
  screen(name, w, h, { at = [0, 0, 0], rot = [0, 0, 0], r = 0.08 } = {}) {
    const g = new THREE.ShapeGeometry(rrect(w, h, r), 4);
    const p = g.attributes.position, uv = [];
    for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    const local = new THREE.Matrix4().compose(V3(at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V3([1, 1, 1]));
    g.applyMatrix4(this.m.clone().multiply(local));
    this.screens.push({ name, geo: g, node: this.cur });
  }

  /** Add raw geometry. All other primitives end up here. */
  add(geo, color, { at = [0, 0, 0], rot = [0, 0, 0], scale = 1, mat = "clay" } = {}) {
    const s = Array.isArray(scale) ? scale : [scale, scale, scale];
    const m = new THREE.Matrix4().compose(V3(at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V3(s));
    for (const k of Object.keys(geo.attributes)) if (!["position", "normal"].includes(k)) geo.deleteAttribute(k);
    if (!geo.index) geo = mergeVertices(toCreasedNormals(geo, 0.7)); // extrusions arrive faceted and unindexed
    const full = this.m.clone().multiply(m);
    geo.applyMatrix4(full);
    if (full.determinant() < 0) flip(geo);
    this.nodes.get(this.cur).parts.push({ geo, color, mat });
  }

  box(w, h, d, color, o = {}) {
    const min = Math.min(w, h, d);
    const g = roundedBox(w, h, d, o.r ?? Math.min(0.08, min * 0.3), o.seg ?? (min > 0.5 ? 2 : 1), o.edge ?? 1.2);
    g.translate(0, h / 2, 0);
    this.add(g, color, o);
  }

  /** Cylinder / cone frustum with bevelled rims. */
  cyl(rTop, rBot, h, color, o = {}) {
    const b = Math.min(o.r ?? 0.05, h / 2, Math.max(rTop, rBot) * 0.5);
    const pts = [[0, 0]];
    const rim = (R, y0, s) => {
      if (R <= b) return pts.push([R, y0]);
      for (let i = 0; i <= 2; i++) {
        const a = (i / 2) * (Math.PI / 2);
        pts.push(s > 0 ? [R - b + Math.sin(a) * b, y0 + b - Math.cos(a) * b] : [R - b + Math.cos(a) * b, y0 - b + Math.sin(a) * b]);
      }
    };
    rim(rBot, 0, 1);
    const n = Math.ceil(h / (o.edge ?? 1.2));
    for (let i = 1; i < n; i++) pts.push([rBot + ((rTop - rBot) * i) / n, (h * i) / n]);
    rim(rTop, h, -1);
    pts.push([0, h]);
    this.lathe(pts, color, { sides: Math.max(rTop, rBot) > 0.8 ? 36 : Math.max(rTop, rBot) > 0.2 ? 20 : 10, ...o });
  }
  cone(r, h, color, o = {}) { this.cyl(0.0001, r, h, color, o); }

  /** Revolve [radius, y] points around Y. Hard creases are kept where the profile turns sharply. */
  lathe(points, color, { sides = 28, arc = Math.PI * 2, ...o } = {}) {
    const g = new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(Math.max(0, x), y)), sides, 0, arc);
    this.add(g, color, o);
  }

  sphere(r, color, { squash = [1, 1, 1], detail = 20, ...o } = {}) {
    const g = new THREE.SphereGeometry(r, detail, Math.max(6, Math.round(detail * 0.6)));
    this.add(g, color, { ...o, scale: squash });
  }
  torus(R, r, color, { sides = 10, seg = 36, arc = Math.PI * 2, ...o } = {}) {
    this.add(new THREE.TorusGeometry(R, r, sides, seg, arc), color, o);
  }
  capsule(r, len, color, o = {}) {
    const g = new THREE.CapsuleGeometry(r, len, 5, o.sides ?? 14);
    g.translate(0, len / 2 + r, 0);
    this.add(g, color, o);
  }

  /** Smooth tube through points. */
  tube(points, r, color, { closed = false, seg, sides = 8, tension = 0.5, ...o } = {}) {
    const c = new THREE.CatmullRomCurve3(points.map(V3), closed, "catmullrom", tension);
    this.add(new THREE.TubeGeometry(c, seg ?? points.length * 8, r, sides, closed), color, o);
  }

  /** Extrude an XY shape along +z with a soft bevel. Pass a THREE.Shape, an array of them, or [x,y] points. */
  extrude(shape, depth, color, { bevel = 0.04, curve = 8, ...o } = {}) {
    const sh = Array.isArray(shape) && Array.isArray(shape[0]) ? new THREE.Shape(shape.map(([x, y]) => new THREE.Vector2(x, y))) : shape;
    const g = new THREE.ExtrudeGeometry(sh, {
      depth: Math.max(0.001, depth - bevel * 2), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel,
      bevelOffset: -bevel, bevelSegments: 2, curveSegments: curve,
    });
    g.translate(0, 0, bevel);
    this.add(g, color, o);
  }

  /** Extruded Bricolage Grotesque lettering. `flat` lays it on the ground, readable from +z. */
  text(str, size, depth, color, { align = "center", flat = false, at = [0, 0, 0], rot = [0, 0, 0], bevel = 0.02, track = 0, ...o } = {}) {
    font ??= toFont();
    const shapes = [];
    let x = 0;
    for (const ch of str) {
      const gl = font.data.glyphs[ch] ?? font.data.glyphs[" "];
      for (const s of font.generateShapes(ch, size)) {
        const move = (p) => { for (const c of p.curves) for (const k of ["v0", "v1", "v2", "v3"]) if (c[k] && !c[k].__m) { c[k] = c[k].clone(); c[k].x += x; c[k].__m = true; } };
        move(s); s.holes.forEach(move);
        shapes.push(s);
      }
      x += (gl.ha / 1000) * size + track * size;
    }
    const off = align === "center" ? -x / 2 : align === "right" ? -x : 0;
    this.group({ at, rot }, () => this.group({ rot: flat ? [-Math.PI / 2, 0, 0] : [0, 0, 0], at: [off, 0, 0] }, () => this.extrude(shapes, depth, color, { bevel, curve: 4, ...o })));
    return x;
  }

  // ---- shared props, so every location speaks the same shape language ----

  /** The wrapped parcel the whole journey is about. */
  parcel(at, s = 1, color = C.orange, ribbon = C.purple) {
    this.group({ at, scale: s }, () => {
      this.box(1, 0.8, 1, color, { r: 0.06 });
      this.box(0.2, 0.83, 1.03, ribbon, { at: [0, -0.01, 0], r: 0.02 });
      this.box(1.03, 0.83, 0.2, ribbon, { at: [0, -0.01, 0], r: 0.02 });
      for (const k of [-1, 1]) this.torus(0.16, 0.055, ribbon, { at: [k * 0.17, 0.92, 0], rot: [0, 0.3 * k, k * 0.5], sides: 7, seg: 16 });
      this.sphere(0.08, ribbon, { at: [0, 0.86, 0], detail: 10 });
    });
  }
}

function flip(g) {
  const i = g.index.array;
  for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; }
}
