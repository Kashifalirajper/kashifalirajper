// End-to-end checks against a running site, in the installed Chrome. Exits non-zero if any promise is broken.
//   npm run smoke             (add -- --port=3001 if needed; works with `npm run dev` and `npm start`)
//   npm run smoke -- sound    only the scenarios with that word in their name
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const port = process.argv.find((a) => a.startsWith("--port="))?.slice(7) ?? 3000, base = `http://localhost:${port}`;
const gpu = ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"], phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const ready = (p) => p.waitForSelector("html[data-3d]", { timeout: 45_000 });
const slugs = ["oddcity", "penguin-scoops", "delivery-empire", "tiny-airport-tycoon", "scrap-to-supercar", "bolt-bots", "island-mart", "openpocket-pos", "savenest", "milo-wellness", "pip-talk", "gold-rates-pakistan", "volume-booster", "marukit"];
const to = (p, id, screens = 0) => p.evaluate(([i, k]) => scrollTo(0, document.getElementById(i).getBoundingClientRect().top + scrollY + k * innerHeight), [id, screens]);
const near = (p, id) => p.waitForFunction((i) => { const r = document.getElementById(i).getBoundingClientRect(); return r.top < innerHeight * 0.5 && r.bottom > 0; }, id, { timeout: 8000 }).catch(() => { throw new Error(`never arrived at ${id}`); });

const scenarios = {
  async "every project has its toy, its scene and its place on the shelf and in the dock"(p) {
    await p.goto(base); await ready(p);
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll("[data-slot]")].map((e) => e.dataset.slot)), slugs);
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll("[data-toy]:not([data-live])")].map((e) => e.id)), []);
    for (const s of slugs) { await to(p, s, 0.3); await p.waitForSelector(`.dock a[href="#${s}"][aria-current]`); }
    assert.equal(await p.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth).length), 0);
  },
  async "a toy can be grabbed, and the words above it still work"(p) {
    await p.goto(base); await ready(p); await to(p, "bolt-bots", 1); await p.waitForTimeout(1500);
    const x = 1440 * ((await p.getAttribute("#bolt-bots", "data-side")) === "left" ? 0.26 : 0.74);
    await p.mouse.move(x, 500); await p.waitForSelector("html[data-grab]"); await p.mouse.down(); await p.mouse.move(x + 80, 500, { steps: 5 }); await p.mouse.up(); await p.mouse.click(x, 500);
    await p.locator("#bolt-bots .linkrow a").first().hover(); await p.waitForSelector("html:not([data-grab])");
  },
  async "shelf and dock links land on their project, Back returns"(p) {
    await p.goto(base); await ready(p); await p.locator(".hero .btn-big").first().click(); await near(p, "work");
    await p.locator('.tile[href="#gold-rates-pakistan"]').click(); await near(p, "gold-rates-pakistan"); await p.waitForTimeout(700);
    await p.locator('.dock a[href="#oddcity"]').click(); await near(p, "oddcity"); await p.waitForTimeout(700); await p.goBack(); await near(p, "gold-rates-pakistan");
    // Back while the page is still gliding, from a place without a #link: exactly there again.
    await p.goto("about:blank"); await p.goto(base); await ready(p); await p.evaluate(() => scrollTo(0, 9000)); await p.waitForTimeout(400); await p.locator('.dock a[href="#marukit"]').click(); await p.waitForTimeout(150); await p.goBack(); await p.waitForTimeout(900); await p.waitForFunction(() => Math.abs(scrollY - 9000) < 10, null, { timeout: 8000 }).catch(() => { throw new Error("Back did not return to where the link was followed"); });
    // A link whose #hash is already in the address bar still leads there.
    for (let i = 0; i < 2; i++) { await p.locator('.dock a[href="#marukit"]').click(); await near(p, "marukit"); await p.waitForTimeout(700); await p.evaluate(() => scrollTo(0, 9000)); await p.waitForTimeout(700); }
    await p.goto("about:blank"); await p.goto(`${base}/#contact`); await ready(p); await near(p, "contact");
    await p.goto(base); await ready(p); await p.click(".topbar-cta"); await p.waitForFunction(() => { const r = document.querySelector(".contact .mail a").getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight && +getComputedStyle(document.querySelector(".contact .mail")).opacity === 1; });
    // A jump straight into the middle of a section must not leave its big name behind.
    assert.equal(await p.evaluate(() => new Promise((ok) => { const c = document.getElementById("career"); scrollTo(0, c.offsetTop + innerHeight * 4); setTimeout(() => ok(c.style.getPropertyValue("--out")), 400); })), "1.000");
  },
  async "keyboard: skip link, shelf and dock by Tab"(p) {
    await p.goto(base); await ready(p); await p.keyboard.press("Tab"); assert.equal(await p.evaluate(() => document.activeElement.className), "skip");
    await p.locator('.tile[href="#milo-wellness"]').focus(); await p.keyboard.press("Enter"); await near(p, "milo-wellness");
    await p.locator('.dock a[href="#marukit"]').focus(); await p.keyboard.press("Enter"); await near(p, "marukit");
  },
  async "the simulated agent runs to the end and says what it is"(p) {
    await p.goto(base); await ready(p); await p.locator(".agent .btn").click();
    await p.waitForFunction(() => document.querySelectorAll(".agent-log li").length === 6, null, { timeout: 15_000 }); assert.match(await p.locator(".agent").innerText(), /Simulated/);
  },
  async "gameplay clips play only in view and obey their button; trailers wait to be asked"(p) {
    let asked = 0; await p.route(/youtube/, (r) => { asked++; return r.fulfill({ contentType: "text/html", body: "trailer" }); });
    await p.goto(base); await ready(p); const v = p.locator("#delivery-empire video"), playing = () => v.evaluate((e) => !e.paused);
    assert.equal(await playing(), false); await v.scrollIntoViewIfNeeded(); await v.evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForFunction(() => !document.querySelector("#delivery-empire video").paused);
    await v.evaluate((e) => Promise.allSettled(e.closest("[data-unveil]").getAnimations().map((a) => a.finished))); // a click on a moving button makes Playwright scroll the clip away, which pauses it
    await p.locator("#delivery-empire .clip button").click(); assert.equal(await playing(), false); await to(p, "bolt-bots"); await p.waitForTimeout(400); await v.evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(500); assert.equal(await playing(), false);
    assert.equal(asked, 0); const b = p.locator("#delivery-empire button", { hasText: "trailer" }); await b.click(); await p.waitForSelector(".cinema[open] iframe"); await p.keyboard.press("Escape"); await p.waitForSelector(".cinema iframe", { state: "detached" });
    assert.match(await p.evaluate(() => document.activeElement.textContent), /trailer/); assert.ok(asked > 0);
  },
  async "phone: no sideways scroll, a tile leads to its project, turning it breaks nothing"(p) {
    await p.goto(base); await ready(p); assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 390);
    await p.locator('.tile[href="#savenest"]').tap(); await near(p, "savenest");
    for (const [width, height] of [[844, 390], [390, 844]]) { await p.setViewportSize({ width, height }); await p.waitForTimeout(500); assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0); assert.equal(await p.evaluate(() => document.getElementById("stage").width > 0), true); }
  },
  async "phone: the chat opens smoothly, a long answer is read from its start"(p) {
    let answer = "START " + "He built a game and an app. ".repeat(60); await p.route("**/api/chat", (r) => r.fulfill({ json: { message: answer, appointment: null } }));
    await p.goto(base); await ready(p); await p.locator(".chat-launcher").tap(); assert.equal(await p.locator(".chat-panel").evaluate((e) => e.getAnimations().length), 1, "the panel jumps open");
    const list = p.locator(".chat-messages"), rest = () => list.evaluate((e) => new Promise((ok) => { let y = -1, n = 0; const look = () => { n = e.scrollTop === y ? n + 1 : 0; y = e.scrollTop; if (n > 12) ok({ y, end: e.scrollHeight - e.clientHeight, answer: e.lastElementChild.getBoundingClientRect().top - e.getBoundingClientRect().top, high: e.clientHeight }); else requestAnimationFrame(look); }; look(); }));
    await p.locator(".chat-prompts button").first().tap(); await p.waitForSelector(".chat-message:nth-child(3):not(.typing)"); const long = await rest();
    assert.ok(long.answer > 0 && long.answer < long.high * 0.45, `the long answer starts at ${Math.round(long.answer)} of ${long.high}`);
    answer = "Short."; await p.fill(".chat-panel input", "And now?"); await p.locator(".chat-panel form button").tap(); await p.waitForSelector(".chat-message:nth-child(5):not(.typing)"); const short = await rest();
    assert.ok(short.end - short.y < 2, "a short answer is not at the end of the list");
    // The first button's answer comes from the content, not from the model: every project, and no coding claimed for the games he designed.
    const told = (await (await p.request.post(base + "/api/chat", { data: { messages: [{ role: "user", content: "What has Kashif built, and what was his part in it?" }] } })).json()).message, games = told.split("\n\n")[1];
    for (const s of ["ODDCITY", "Penguin Scoops", "Marukit", "Triploom", "Pride Real Estate"]) assert.ok(told.includes(s), `the answer leaves out ${s}`); assert.ok(games.includes("Bolt Bots") && !/architect|develop|coding/i.test(games), "it claims too much for the games");
  },
  async "sound: starts with See the work, stops with its button, remembers the choice"(p) {
    await p.addInitScript(() => { window.ctxs = []; window.AudioContext = class extends AudioContext { constructor() { super(); window.ctxs.push(this); } }; });
    const state = () => p.evaluate(() => window.ctxs.at(-1)?.state ?? "none"), is = (want) => p.waitForFunction((w) => (window.ctxs.at(-1)?.state ?? "none") === w, want);
    await p.goto(base); await ready(p); assert.equal(await state(), "none"); await p.click("[data-sound]"); await is("running");
    await p.click(".sound"); await is("closed"); await p.click(".sound"); await is("running");
    await p.reload(); await ready(p); assert.equal(await p.getAttribute(".sound", "aria-pressed"), "true"); await p.mouse.click(720, 80); await is("running");
  },
  async "reduced motion: nothing hidden, nothing moving"(p) {
    await p.goto(base); await ready(p);
    assert.equal(await p.evaluate(() => [...document.querySelectorAll("[data-rise], [data-unveil], [data-words] span")].filter((e) => +getComputedStyle(e).opacity < 1 || getComputedStyle(e).clipPath !== "none").length), 0);
    await to(p, "milo-wellness", 0.9); await p.waitForTimeout(900); const a = await p.screenshot(); await p.waitForTimeout(900); assert.ok(a.equals(await p.screenshot()), "the picture changed by itself");
    assert.equal(await p.evaluate(() => [...document.querySelectorAll("video")].filter((v) => !v.paused).length), 0);
  },
  async "no WebGL: pictures instead of toys, all content"(p) {
    await p.goto(base); await p.waitForTimeout(1500); assert.equal(await p.locator("canvas").count(), 0); assert.ok(await p.locator(".pile .still").isVisible()); await to(p, "pip-talk", 0.2); assert.ok(await p.locator("#pip-talk .still").isVisible());
  },
  async "no JavaScript: both pages read as documents"(p) {
    for (const path of ["/", "/portfolio"]) { await p.goto(base + path); const t = await p.evaluate(() => document.querySelector("main").textContent); for (const s of ["Technical Lead", "OpenPocket POS", "Penguin Scoops", "kashifrajperali@gmail.com"]) assert.ok(t.includes(s), `${path}: ${s}`); }
  },
  async "quick view: there and back, letters, bands, deep links, SEO files"(p) {
    await p.goto(base); await p.locator(".topbar a", { hasText: "Quick view" }).click(); await p.waitForURL("**/portfolio"); await p.waitForSelector("#experience"); await p.waitForTimeout(1000); // the iris covers the page while it opens
    assert.equal(await p.locator("h1").count(), 1); assert.equal(await p.locator(".q-letter a").count(), 15); assert.equal(await p.locator(".band").count(), 14);
    const arrived = (id) => p.waitForFunction((i) => { const d = document.getElementById(i).closest("details"), y = d.getBoundingClientRect().top; return d.open && y > -60 && y < innerHeight * 0.3; }, id, { timeout: 5000 }).catch(() => { throw new Error(`the band of ${id} is not open in view`); });
    // A band opens where it is: nothing above it may move.
    const stays = async (s) => { await s.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); const y = (await s.boundingBox()).y; await s.click(); await p.waitForTimeout(900); assert.ok(Math.abs((await s.boundingBox()).y - y) < 2, `"${await s.innerText()}" jumped away when it opened`); };
    await stays(p.locator(".band", { hasText: "Milo Wellness" }).locator("summary")); await stays(p.locator(".q-career summary").nth(3)); const ai = p.locator(".q-ai summary"); await stays(ai.nth(0)); await stays(ai.nth(1)); assert.ok(await p.evaluate(() => document.getElementById("milo-wellness").closest("details").open));
    // A toy's middle belongs to that toy, and leads to its band.
    for (const s of ["openpocket-pos", "penguin-scoops", "marukit"]) { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200); await p.click(`.q-letter a[href="#${s}"]`); await arrived(s); }
    await p.locator(".topbar .brand").click(); await p.waitForURL(`${base}/`); await ready(p);
    await p.evaluate(() => document.querySelector('a[href="/portfolio#bolt-bots"]').click()); await p.waitForURL("**/portfolio#bolt-bots"); await arrived("bolt-bots");
    await p.goto("about:blank"); await p.goto(`${base}/portfolio#pip-talk`); await arrived("pip-talk");
    for (const f of ["/sitemap.xml", "/robots.txt", "/resume.pdf", "/og.jpg"]) assert.equal((await p.request.get(base + f)).status(), 200, f);
    assert.equal((await p.request.get(base + "/nowhere")).status(), 404); assert.equal((await p.request.post(base + "/api/chat", { headers: { "content-type": "text/plain" }, data: "{}" })).status(), 415); JSON.parse(await p.locator('script[type="application/ld+json"]').first().textContent());
  },
  async "download failures: one lost toy keeps its picture, a lost rickshaw keeps them all"(p) {
    p.expected = true; await p.route("**/world/pip-talk.glb.gz", (r) => r.abort()); await p.goto(base); await ready(p); assert.ok(await p.locator('[data-slot="pip-talk"] .still').isVisible(), "the lost toy left an empty tile"); assert.ok(!(await p.locator('[data-slot="milo-wellness"] .still').isVisible())); await to(p, "pip-talk", 0.2); assert.ok(await p.locator("#pip-talk .still").isVisible()); assert.ok(!(await p.locator("#milo-wellness .still").isVisible()));
    await p.route("**/world/rickshaw.glb.gz", (r) => r.abort()); await p.goto(base); await p.waitForTimeout(3000); assert.equal(await p.locator("canvas").count(), 0); assert.ok(await p.locator(".pile .still").isVisible());
  },
};
const options = (n) => n.startsWith("phone") ? phone : n.startsWith("reduced") ? { reducedMotion: "reduce" } : n.startsWith("no JavaScript") ? { javaScriptEnabled: false } : {};

const [normal, bare] = await Promise.all([gpu, ["--disable-gpu", "--disable-3d-apis"]].map((args) => chromium.launch({ channel: "chrome", headless: true, args })));
const words = process.argv.slice(2).filter((a) => !a.startsWith("--")), todo = Object.entries(scenarios).filter(([n]) => !words.length || words.some((w) => n.includes(w))), results = [];
const worker = async () => {
  for (let next; (next = todo.shift());) {
    const [name, run] = next, ctx = await (name.startsWith("no WebGL") ? bare : normal).newContext({ viewport: { width: 1440, height: 900 }, ...options(name) }), p = await ctx.newPage(), errors = [];
    p.setDefaultTimeout(15_000); p.on("pageerror", (e) => errors.push(e.message)); p.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) errors.push(m.text()); });
    try { await run(p); if (!p.expected) assert.deepEqual(errors, [], "console errors"); console.log("ok   ", name); results.push(true); } catch (e) { console.log("FAIL ", name, "\n      ", String(e.message).split("\n").slice(0, 8).join("\n       ")); results.push(false); } finally { await ctx.close(); }
  }
};
await Promise.all(Array.from({ length: 6 }, worker)); // more at once and the GPU, not the site, is what gets tested
await Promise.all([normal.close(), bare.close()]);
process.exit(results.every(Boolean) ? 0 : 1);
