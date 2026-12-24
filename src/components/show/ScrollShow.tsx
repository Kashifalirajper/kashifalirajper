"use client";
import { useEffect } from "react";
import { live, prefersStill, useSite, useSound } from "@/stage/store";

const clamp = (x: number) => Math.min(1, Math.max(0, x)), smooth = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
const colour = { ink: "#16121F", cream: "#FBF8EF" };

/** Turns scrolling into the show: colours flooding in, big names rising and parting, pictures unveiling. Scrolling itself is never touched. */
export function ScrollShow() {
  useEffect(() => {
    const html = document.documentElement, main = document.getElementById("main")!, paper = document.getElementById("paper")!, wipe = document.getElementById("wipe")!;
    void useSound.persist.rehydrate();
    const still = prefersStill(), off = new AbortController(), on = { passive: true, signal: off.signal };
    const parts = [...main.children].filter((e): e is HTMLElement => e instanceof HTMLElement && !!e.dataset.bg);
    let tops: { el: HTMLElement; top: number; h: number; big: HTMLElement | null; mood: number; e?: number }[] = [], vh = innerHeight, raf = 0, lastY = scrollY, lastT = performance.now(), words: { el: HTMLElement; top: number; kids: HTMLElement[] }[] = [];
    const measure = () => {
      vh = innerHeight;
      tops = parts.map((el) => { const r = el.getBoundingClientRect(); return { el, top: r.top + scrollY, h: r.height, big: el.querySelector<HTMLElement>(".giant"), mood: Number(el.dataset.mood ?? 0) }; });
      words = [...main.querySelectorAll<HTMLElement>("[data-words]")].map((el) => ({ el, top: el.getBoundingClientRect().top + scrollY, kids: [...el.children] as HTMLElement[] }));
      paint();
    };
    const paint = () => {
      raf = 0; const y = scrollY;
      let i = 0; while (i < tops.length - 1 && tops[i + 1].top <= y + vh * 0.62) i++;
      const next = tops[i], prev = tops[Math.max(0, i - 1)], r = i ? clamp((y + vh * 0.62 - next.top) / (vh * 0.6)) : 1, k = still ? Math.round(r) : smooth(r);
      paper.style.backgroundColor = prev.el.dataset.bg!; wipe.style.backgroundColor = next.el.dataset.bg!; wipe.style.clipPath = k >= 1 ? "none" : `circle(${(k * 128).toFixed(1)}vmax at 50% 108%)`;
      const seen = k * 1.28 * Math.max(innerWidth, vh) > Math.hypot(innerWidth * 0.36, vh * 1.08 - 40) ? next : prev; // the colour behind the top bar, which the flood reaches last
      html.style.setProperty("--fg", colour[(seen.el.dataset.ink ?? "ink") as "ink"]); html.style.setProperty("--bg", seen.el.dataset.bg!);
      const at = r > 0.5 ? next : prev; live.mood = at.mood;
      if (at.el.id !== useSite.getState().at) { useSite.setState({ at: at.el.id }); html.dataset.at = at.el.id; }
      for (const t of tops) {
        if (!t.big) continue; const e = Math.min(1.4, Math.max(-1.1, (y - t.top) / vh)); if (e === t.e) continue; t.e = e; // off screen it stays at one end, also after a jump
        t.el.style.setProperty("--in", still ? "1" : smooth((e + 0.72) / 0.62).toFixed(3)); t.el.style.setProperty("--out", (still ? Math.round(smooth((e - 0.1) / 0.5)) : smooth((e - 0.1) / 0.5)).toFixed(3));
      }
      if (!still) for (const w of words) { const p = (y + vh * 0.86 - w.top) / (vh * 0.62), n = w.kids.length; w.kids.forEach((s, j) => { s.style.opacity = String(0.22 + 0.78 * clamp(p * (n + 8) - j)); }); }
    };
    const onScroll = () => { const now = performance.now(), dt = Math.max(8, now - lastT); live.speed = live.speed * 0.6 + (Math.abs(scrollY - lastY) / vh / dt * 1000) * 6 * 0.4; lastY = scrollY; lastT = now; raf ||= requestAnimationFrame(paint); };
    const calm = setInterval(() => { if (performance.now() - lastT > 90) live.speed *= 0.55; }, 60);
    addEventListener("scroll", onScroll, on);
    matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", () => location.reload(), on); // everything here and in 3D was set up for the old choice; the place on the page is kept
    const size = new ResizeObserver(measure); size.observe(main); addEventListener("resize", measure, on); measure();

    // Things below the fold start hidden and unveil as they arrive. Without JavaScript nothing is ever hidden.
    const show = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { e.target.setAttribute("data-in", ""); show.unobserve(e.target); } }, { rootMargin: "0px 0px -12% 0px" });
    if (!still) { const all = main.querySelectorAll("[data-rise], [data-unveil]"); all.forEach((e) => { if (e.getBoundingClientRect().top < innerHeight) e.setAttribute("data-in", ""); else show.observe(e); }); html.setAttribute("data-show", ""); }

    // Gameplay clips play while they are on screen, silently, unless the visitor pauses them or prefers no motion.
    const play = new IntersectionObserver((list) => { for (const { target, isIntersecting } of list) { const v = target as HTMLVideoElement; if (isIntersecting && !v.dataset.paused) void v.play().catch(() => {}); else v.pause(); } }, { threshold: 0.35 });
    if (!still) main.querySelectorAll("video").forEach((v) => play.observe(v));
    return () => { off.abort(); size.disconnect(); show.disconnect(); play.disconnect(); clearInterval(calm); cancelAnimationFrame(raf); html.removeAttribute("data-show"); delete html.dataset.at; html.style.removeProperty("--fg"); html.style.removeProperty("--bg"); };
  }, []);
  return null;
}
