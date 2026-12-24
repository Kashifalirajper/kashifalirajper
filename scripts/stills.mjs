// Renders the pictures that depend on the live page, so they always match it: the loaded rickshaw and the sharing image.
// Needs the site running.   npm run stills            (add -- --port=3001 if it is on another port)
// The toys' own pictures come from:   node scripts/world/preview.mjs <toy...> --still
import { chromium } from "playwright-core";
import sharp from "sharp";

const port = process.argv.find((a) => a.startsWith("--port="))?.slice(7) ?? 3000;
const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const hide = "nextjs-portal,.topbar,.chat-widget,.dock,#edge,.still,.hero-foot .linkrow,.hero-who{display:none!important}";
await Promise.all([
  { out: "public/toys/pile.webp", w: 2400, h: 1400, css: "html,body,#paper,#wipe{background:transparent!important}main{visibility:hidden}", alpha: true },
  { out: "public/og.jpg", w: 1200, h: 630, css: ".hero{padding-top:56px!important}.hero h1{font-size:172px!important}.hero-sub{font-size:33px!important}" },
].map(async ({ out, w, h, css, alpha }) => {
  const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
  await page.goto(`http://localhost:${port}/`); await page.waitForSelector("html[data-3d]", { timeout: 60_000 }); await page.addStyleTag({ content: hide + css }); await page.waitForTimeout(1500);
  // As high as the pile's box, so the page can swap one for the other, and wide enough for the shadow.
  const clip = alpha ? await page.evaluate(() => { const r = document.querySelector("[data-pile]").getBoundingClientRect(); return { x: r.x + r.width / 2 - r.height * 0.55, y: r.y, width: r.height * 1.1, height: r.height * 1.04 }; }) : undefined;
  const img = sharp(await page.screenshot({ omitBackground: !!alpha, clip }));
  const info = await (alpha ? img.resize({ width: 1100, height: 1040 }).webp({ quality: 80, alphaQuality: 85, effort: 6 }) : img.jpeg({ quality: 86, mozjpeg: true })).toFile(out);
  console.log(out, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
}));
await browser.close();
