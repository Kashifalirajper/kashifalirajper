// Measures a production build in the installed Chrome: load metrics, bytes, and frame times over a real scroll of the whole page.
//   npm run build; npm start -- -p 3112    then:   node scripts/measure.mjs --port=3112
// The GPU can't be throttled from here: real phones are the truth. Without a GPU the site shows pictures instead of toys.
import { chromium } from "playwright-core";

const port = process.argv.find((a) => a.startsWith("--port="))?.slice(7) ?? 3000, url = `http://localhost:${port}/`;
const gpu = ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"];
const desk = { viewport: { width: 1440, height: 900 } }, phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
const slow4g = { offline: false, latency: 562.5, downloadThroughput: 184_320, uploadThroughput: 84_375 }; // Lighthouse's mobile preset, devtools throttling
const runs = [
  ["desktop", gpu, desk, 1], ["desktop, CPU 4x slower", gpu, desk, 4], ["phone, CPU 4x slower, slow 4G", gpu, phone, 4, slow4g], ["quick view, phone, CPU 4x slower, slow 4G", gpu, phone, 4, slow4g, "portfolio"],
];
for (const [name, args, ctx, cpu, net, path = ""] of runs) {
  const browser = await chromium.launch({ channel: "chrome", headless: true, args }), page = await (await browser.newContext(ctx)).newPage(), cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable"); await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu }); if (net) await cdp.send("Network.emulateNetworkConditions", net);
  const kind = {}, type = {}; let total = 0;
  cdp.on("Network.responseReceived", (e) => { type[e.requestId] = /\.glb/.test(e.response.url) ? "models" : e.type; });
  cdp.on("Network.loadingFinished", (e) => { const t = type[e.requestId]; kind[t] = (kind[t] ?? 0) + e.encodedDataLength; total += e.encodedDataLength; });
  await page.addInitScript(() => {
    window.__m = { lcp: 0, el: "", cls: 0, long: 0 };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__m.lcp = e.startTime; window.__m.el = e.element?.tagName + "." + (e.element?.className ?? ""); } }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.long += Math.max(0, e.duration - 50); }).observe({ type: "longtask", buffered: true });
  });
  const t0 = Date.now(); await page.goto(url + path);
  if (!path) await page.waitForSelector("html[data-3d]", { timeout: 60_000 }).catch(() => {});
  const world = Date.now() - t0; await page.waitForTimeout(1200);
  const load = await page.evaluate(() => ({ fcp: Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0), lcp: Math.round(window.__m.lcp), on: window.__m.el, cls: +window.__m.cls.toFixed(4), blocking: Math.round(window.__m.long) }));
  const bytes = { ...kind }; const first = total;
  const drive = path ? {} : await page.evaluate(async () => {
    const t = [], end = document.documentElement.scrollHeight - innerHeight, ms = 12000; let last = performance.now(); const start = last; document.documentElement.style.scrollBehavior = "auto";
    await new Promise((done) => { const f = (now) => { t.push(now - last); last = now; const k = (now - start) / ms; scrollTo(0, end * k); if (k < 1) requestAnimationFrame(f); else done(); }; requestAnimationFrame(f); });
    t.sort((a, b) => a - b); const q = (p) => +t[Math.floor((t.length - 1) * p)].toFixed(1);
    return { fps: Math.round(t.length / (ms / 1000)), median: q(0.5), p95: q(0.95), p99: q(0.99), worst: q(1), dpr: +(document.querySelector("canvas")?.width / innerWidth).toFixed(2) };
  });
  console.log(`\n${name}\n  load  FCP ${load.fcp} ms, LCP ${load.lcp} ms (${load.on}), CLS ${load.cls}, blocking ${load.blocking} ms${path ? "" : `, all toys ${world} ms`}`);
  console.log(`  bytes ${Math.round(first / 1024)} KB:`, Object.entries(bytes).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round(v / 1024)}`).join(", "));
  if (!path) console.log(`  scroll ${drive.fps} fps, median ${drive.median} ms, p95 ${drive.p95}, p99 ${drive.p99}, worst ${drive.worst}, canvas at ${drive.dpr}x`);
  await browser.close();
}
