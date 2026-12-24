// Looks at toys without starting the site: the same rig, light and materials, in the installed Chrome.
//   node scripts/world/preview.mjs <toy...> [--out=folder] [--bg=#hex]     a contact sheet per toy: being built, moving, clicked, from the side
//   node scripts/world/preview.mjs <toy...> --still            public/toys/<toy>.webp, what shows where 3D can't
import { chromium } from "playwright-core";
import sharp from "sharp";
import fs from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { fileURLToPath } from "node:url";

const root = new URL("../../", import.meta.url), args = process.argv.slice(2), toys = args.filter((a) => !a.startsWith("--")), still = args.includes("--still");
const out = args.find((a) => a.startsWith("--out="))?.slice(6) ?? fileURLToPath(new URL(still ? "public/toys" : ".next/preview", root));
fs.mkdirSync(out, { recursive: true });
const types = { js: "text/javascript", ts: "text/javascript", gz: "application/octet-stream", webp: "image/webp" };
const html = `<!doctype html><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><body style="margin:0"><canvas id="c"></canvas>`;

/** Frames a picture on the toy itself, standing on the bottom edge, and lets its shadow fade out before the edges cut it. */
async function frame(png, size = 1000) {
  const { data, info: { width: W, height: H } } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), solid = 110; // shadows never get this opaque
  let l = W, r = 0, t = H, b = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > solid) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
  const side = Math.round(Math.max((r - l) / 0.9, (b - t) / 0.94)), left = Math.round((l + r - side) / 2), top = Math.round(b + side * 0.03 - side), fade = side * 0.12;
  if (left < 0 || top < 0 || left + side > W || top + side > H) throw new Error("the toy doesn't fit its picture: make the canvas larger");
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4 + 3; if (data[i] <= solid) { const k = Math.min(1, Math.max(0, Math.min(x - left, left + side - 1 - x, y - top) / fade)) * Math.min(1, Math.max(0, (top + side - 1 - y) / (side * 0.03))); data[i] *= k * k * (3 - 2 * k); } }
  return sharp(data, { raw: { width: W, height: H, channels: 4 } }).extract({ left, top, width: side, height: side }).resize(size, size);
}

const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
await Promise.all(toys.map(async (toy) => {
  const page = await browser.newPage(); page.on("pageerror", (e) => console.log(toy, "ERROR", e.message)); page.on("console", (m) => { if (/error|warn/.test(m.type())) console.log(toy, m.text().slice(0, 300)); });
  await page.route("**/*", (r) => {
    const path = decodeURIComponent(new URL(r.request().url()).pathname);
    if (path === "/") return r.fulfill({ contentType: "text/html", body: html });
    const file = [path, `${path}.ts`].map((p) => new URL((/^\/(src|node_modules)\//.test(p) ? "." : "./public") + p, root)).find((u) => fs.existsSync(u));
    if (!file) return r.fulfill({ status: 404, body: "" });
    const ext = file.pathname.split(".").pop(), body = fs.readFileSync(file);
    return r.fulfill({ contentType: types[ext] ?? "application/octet-stream", body: ext === "ts" ? stripTypeScriptTypes(body.toString()) : body });
  });
  await page.goto("http://toys.test/");
  const shots = await page.evaluate(async ({ toy, still }) => {
    const THREE = await import("three"), rig = await import("/src/stage/rig"), { act, screens = {} } = await import(`/src/stage/toys/${toy}`).catch(() => ({}));
    const [W, H] = still ? [1800, 1800] : [600, 480], canvas = document.getElementById("c"), gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    gl.setSize(W, H); gl.setPixelRatio(1);
    const scene = new THREE.Scene(), camera = rig.createCamera(W / H); rig.lightStage(gl, scene, true);
    const t = await rig.loadToy(toy); scene.add(t.root);
    await Promise.all(Object.entries(screens).map(([k, src]) => new Promise((ok) => { rig.showImage(gl, t.screens[k], src, ok); setTimeout(ok, 4000); })));
    const fit = Math.min((rig.VIEW * (W / H) * (still ? 0.5 : 0.72)) / Math.max(t.size.x, t.size.z * 0.8), (rig.VIEW * (still ? 0.5 : 0.72)) / t.size.y); t.root.scale.setScalar(fit);
    const cells = still ? [{ p: 0.6, built: 1, yaw: -0.42 }] : [
      { built: 0.2 }, { built: 0.45 }, { built: 0.7 }, { built: 1, p: 0, name: "built, p 0" }, { p: 0.25 }, { p: 0.5 }, { p: 0.75 }, { p: 1 },
      { p: 0.6, poke: 0.85 }, { p: 0.6, poke: 0.4 }, { p: 0.6, yaw: 1.1, name: "from the left" }, { p: 0.6, yaw: -1.2, name: "from the right" }].map((c) => ({ built: 1, p: 0, poke: 0, yaw: -0.42, ...c }));
    const imgs = cells.map((c) => { t.root.rotation.y = c.yaw; rig.pose(t, c.built, act, { p: c.p, t: 1.3 + c.p * 3, poke: c.poke ?? 0 }); gl.render(scene, camera); return { name: c.name ?? (c.built < 1 ? `built ${c.built}` : `p ${c.p}${c.poke ? ` poke ${c.poke}` : ""}`), url: canvas.toDataURL() }; });
    const i = gl.info.render; return { W, H, imgs, info: `${t.parts.length} parts, ${i.calls} draws, ${Math.round(i.triangles / 1000)}k triangles drawn with shadows, size ${t.size.toArray().map((x) => x.toFixed(1)).join(" x ")}` };
  }, { toy, still });
  const { W, H, imgs, info } = shots, png = (u) => Buffer.from(u.split(",")[1], "base64");
  if (still) { const i = await (await frame(png(imgs[0].url))).webp({ quality: 80, alphaQuality: 85, effort: 6 }).toFile(`${out}/${toy}.webp`); console.log(`${toy}.webp ${Math.round(i.size / 1024)} KB`); }
  else {
    const label = (t) => Buffer.from(`<svg width="${W}" height="40"><text x="14" y="28" font-family="sans-serif" font-weight="700" font-size="22" fill="#16121F">${t}</text></svg>`);
    await sharp({ create: { width: W * 4, height: H * 3, channels: 3, background: args.find((a) => a.startsWith("--bg="))?.slice(5) ?? "#F2C6D8" } }).composite(imgs.flatMap((s, i) => { const at = { left: (i % 4) * W, top: Math.floor(i / 4) * H }; return [{ input: png(s.url), ...at }, { input: label(s.name), ...at }]; })).png().toFile(`${out}/${toy}.png`);
    console.log(`${out}/${toy}.png  ${info}`);
  }
  await page.close();
}));
await browser.close();
