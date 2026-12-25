// Draws the README's pictures with the site's own fonts, colours, toys and words, into docs/readme.
// Needs the site running, Chrome, and Node 22.18 or newer.   npm run readme            (add -- --port=3001 if it is on another port)
// GitHub allows no styling of its own, so everything that should look like the site is a picture with the words in its alt text.
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { career } from "../src/content/career.ts";
import { products } from "../src/content/products.ts";
import { profile } from "../src/content/profile.ts";

const port = process.argv.find((a) => a.startsWith("--port="))?.slice(7) ?? 3000, out = "docs/readme";
const toy = (name, css) => `<img src="/toys/${name}.webp" style="position:absolute;${css}">`;
const giant = (lines, size, css = "") => `<b style="font-size:${size}px;line-height:.8;letter-spacing:-.035em;font-stretch:86%;${css}">${lines.join("<br>")}</b>`;
const tagline = "I design, build &amp; ship games, apps and AI products.";
const years = [...new Set(career.map((m) => m.year))];

/** A sheet of colour with rounded corners. What sticks out is cut off, like on the site. */
const card = (id, w, h, color, inside, ink = "ink") => `<div id="${id}" class="card" style="width:${w}px;height:${h}px;background:${color};color:var(--${ink})">${inside}</div>`;
/** Three wide tiles or four narrow ones fill a line. The gap between them is inside the picture, because GitHub allows none outside. */
const tile = (p, i) => { const wide = i % 7 < 3, w = wide ? 300 : 225; return `<div id="${p.slug}" style="width:${w}px;height:262px;padding:5px"><div class="card shelf-toy" style="background:${p.color};color:var(--${p.ink})">${toy(p.slug, `width:184px;height:184px;left:${(w - 194) / 2}px;top:0`)}<b style="font-size:${wide ? 23 : 19.5}px">${p.name}</b><span>${p.short}</span></div></div>`; };
const pill = ([id, words, color, ink]) => `<div id="${id}" class="pill" style="background:${color};color:var(--${ink})">${words}</div>`;
const road = (w, y, size) => `<i class="road" style="top:${y}px"></i>${years.map((year, i) => `<em style="left:${((i + 0.5) * w) / years.length}px;top:${y + 16}px;font-size:${size}px">${year}</em>`).join("")}`;

const cards = [
  card("hero", 900, 440, "var(--cream)", `<div style="padding:42px 0 0 40px">${giant(["Kashif Ali", "Rajper"], 156)}<p class="sub" style="width:400px;font-size:29px;margin-top:40px">${tagline}</p></div>${toy("pile", "height:430px;right:-26px;bottom:0")}`),
  card("hero-phone", 400, 500, "var(--cream)", `<div style="padding:28px 0 0 24px">${giant(["Kashif", "Ali", "Rajper"], 103)}<p class="sub" style="width:176px;font-size:23px;margin-top:32px">${tagline}</p></div>${toy("pile", "height:312px;right:-64px;bottom:0")}`),
  card("road", 900, 300, "var(--orange)", `<div style="padding:38px 0 0 40px">${giant(["The road"], 172, "white-space:nowrap")}</div>${road(900, 232, 26)}${toy("rickshaw", "height:330px;right:26px;top:-74px")}`),
  card("road-phone", 400, 270, "var(--orange)", `<div style="padding:26px 0 0 24px">${giant(["The", "road"], 104)}</div>${road(400, 212, 19)}${toy("rickshaw", "height:246px;right:2px;top:-32px")}`),
  card("contact", 900, 340, "var(--yellow)", `<div style="padding:52px 0 0 40px">${giant(["There’s room", "on the roof."], 84, "line-height:.88")}<p class="lede" style="width:430px;font-size:19px">A role, a product, or a problem nobody has named yet. Send it over and I’ll see where it fits.</p><p class="mail" style="font-size:25px">${profile.email}</p></div>${toy("rickshaw", "height:330px;right:14px;top:4px")}`),
  card("contact-phone", 400, 520, "var(--yellow)", `<div style="padding:32px 0 0 24px">${giant(["There’s room", "on the roof."], 62, "line-height:.88")}<p class="lede" style="width:340px;font-size:18px">A role, a product, or a problem nobody has named yet. Send it over and I’ll see where it fits.</p><p class="mail" style="font-size:23px">${profile.email}</p></div>${toy("rickshaw", "height:236px;right:20px;bottom:4px")}`),
  ...products.map(tile),
  ...[["see-the-show", "See the show", "var(--blue)", "cream"], ["quick-view", "Quick view", "var(--yellow)", "ink"], ["resume", "Résumé", "var(--orange)", "ink"], ["linkedin", "LinkedIn", "var(--purple)", "cream"], ["email", "Email", "var(--pink)", "ink"]].map(pill),
];
const css = `body > :not(#cards){display:none!important} html,body{background:transparent!important} #cards{position:absolute;left:0;top:0;width:900px} #cards *{box-sizing:border-box}
.card{position:relative;overflow:hidden;border-radius:28px} #cards b,.sub,.mail,.card em{display:block;font-family:var(--display);font-weight:800} #cards p{margin:0;position:relative;z-index:2} #cards img{max-width:none;z-index:1}
.sub{line-height:1.04;letter-spacing:-.03em;font-weight:700!important} .lede{line-height:1.4;margin-top:20px!important} .mail{width:max-content;margin-top:16px!important;letter-spacing:-.02em;border-bottom:3px solid}
.shelf-toy{display:grid;align-content:end;width:100%;height:100%;border-radius:24px;padding:0 16px 18px} .shelf-toy b{line-height:1;letter-spacing:-.035em;white-space:nowrap} .shelf-toy span{display:block;margin-top:5px;font-size:14px;line-height:1.2;white-space:nowrap}
.pill{width:max-content;height:48px;padding:0 22px;border-radius:99px;font:600 18px/48px var(--text)}
.road{position:absolute;left:0;right:0;height:5px;background:repeating-linear-gradient(90deg,var(--cream) 0 34px,transparent 34px 60px)} .card em{position:absolute;translate:-50%;font-style:normal;color:var(--cream);letter-spacing:-.03em}`;

const browser = await chromium.launch({ channel: "chrome", headless: true }), page = await browser.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
await page.goto(`http://localhost:${port}/portfolio`); await page.addStyleTag({ content: css });
await page.evaluate(async (html) => { const d = document.createElement("div"); d.id = "cards"; d.innerHTML = html; document.body.append(d); await document.fonts.ready; await Promise.all([...d.querySelectorAll("img")].map((i) => i.decode())); }, cards.join(""));
const cut = await page.evaluate(() => [...document.querySelectorAll("#cards b, #cards span, #cards p")].filter((e) => { const r = e.getBoundingClientRect(), c = e.closest(".card").getBoundingClientRect(); return e.scrollWidth > e.clientWidth + 1 || r.right > c.right || r.bottom > c.bottom; }).map((e) => e.textContent));
if (cut.length) throw new Error(`These words don't fit: ${cut.join(" | ")}`);
// Nothing is written until every picture is drawn, so a run that fails halfway doesn't mix new ones with old ones.
const drawn = [];
for (const id of await page.evaluate(() => [...document.querySelectorAll("#cards > *")].map((e) => e.id))) drawn.push([id, await sharp(await page.locator(`#cards > #${id}`).screenshot({ omitBackground: true })).webp({ quality: 86, alphaQuality: 90, effort: 6 }).toBuffer()]);
await browser.close(); await mkdir(out, { recursive: true }); for (const [id, picture] of drawn) await writeFile(`${out}/${id}.webp`, picture);
console.log(`${drawn.length} pictures in ${out}, ${Math.round(drawn.reduce((sum, [, picture]) => sum + picture.length, 0) / 1024)} KB`);
