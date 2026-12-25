"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { guide } from "@/content/guide";
import { products } from "@/content/products";
import { profile } from "@/content/profile";
import { useSite, useSound } from "@/stage/store";
import { Arrow } from "./ui";

/** Resolves the running view transition once the next page has mounted its top bar. */
let arrived: (() => void) | undefined;

/** Where a #link leads. If that is inside a band, the band is opened and is the place to go: what's inside can't be scrolled to while it is still unfolding. */
const reveal = (hash: string) => { const to = document.getElementById(hash.slice(1)), band = to?.closest("details"); if (band) band.open = true; return band ?? to; };

/** The browser adds a bare history entry for #links, and Next ignores Back on those: give each one Next's own state. */
const adopt = () => { if (!history.state) history.replaceState(null, "", location.href); };

/** Notes in the current history entry where a link was followed from. null: still gliding to the entry's own #link, so that is its place. */
const note = (left?: number | null) => history.replaceState({ ...history.state, left }, "");
/** The animation frame that is waiting, and whether the visitor has touched anything since settle() began. */
let frame = 0, touched = false;

/**
 * Back and Forward lead to the noted place. The browser can't do it alone: it remembers the place only after glide() has cut
 * away from it, and a glide that is still under way pushes the page off whatever place it is given. So the place is set
 * again until the page has kept it for two frames. On a busy computer that takes a while: after the first frame, the visitor's hand ends it.
 */
function settle() {
  cancelAnimationFrame(frame); // a second quick Back or Forward: the first one's place no longer counts
  const left = history.state?.left; if (left === undefined) return;
  note(); // used once: from here on the visitor may scroll elsewhere
  let turn = 0, kept = 0; touched = false;
  const go = () => {
    if (touched && turn > 1) return;
    const was = scrollY; if (left === null) reveal(location.hash)?.scrollIntoView({ behavior: "instant" }); else scrollTo({ top: left, behavior: "instant" });
    kept = turn && Math.abs(scrollY - was) < 1 ? kept + 1 : 0; if (kept < 2 && turn++ < 8) frame = requestAnimationFrame(go);
  };
  go();
}

/**
 * Smooth scrolling belongs to links alone. As a page-wide style it also slows Back, Tab and page changes, and they cut
 * each other off. The browser only looks at the style when a scroll starts, so it is set for one click and taken off again.
 */
function glide(e: MouseEvent) {
  const a = (e.target as Element).closest?.("a");
  if (!a || a.target || a.download || a.origin !== location.origin || e.metaKey || e.ctrlKey || e.shiftKey) return;
  cancelAnimationFrame(frame);
  if (a.pathname !== location.pathname || !a.hash) { scrollTo({ top: scrollY, behavior: "instant" }); return; } // leaving: stop a glide that is under way
  const to = reveal(a.hash); if (!to) return;
  if (history.state && a.href !== location.href) note(history.state.left === null ? null : scrollY); // the link of the entry we are in adds no new one to come back from
  setTimeout(() => { adopt(); to.scrollIntoView(); if (document.documentElement.style.scrollBehavior && "onscrollend" in window) frame = requestAnimationFrame(() => note(null)); }); // the browser's own jump can't enter a band that is unfolding, and Chrome drops it when a scripted click lands during another scroll
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // A glide past ten projects is a blur, so far-off places are cut to and only the last stretch is travelled.
  const gap = to.getBoundingClientRect().top; if (Math.abs(gap) > innerHeight * 3) scrollBy({ top: gap - Math.sign(gap) * innerHeight * 1.2, behavior: "instant" });
  const s = document.documentElement.style; s.scrollBehavior = "smooth"; setTimeout(() => { s.scrollBehavior = ""; }, 100);
}

/** Always there: whoever is in a hurry can reach the list of work, the plain page, the résumé and contact from any point. */
export function TopBar({ plain = false }: { plain?: boolean }) {
  const router = useRouter();
  useEffect(() => {
    arrived?.(); arrived = undefined;
    if (plain && location.hash) reveal(location.hash)?.scrollIntoView();
    settle(); // back from another page
    const off = new AbortController(), on = { signal: off.signal }, path = location.pathname;
    addEventListener("popstate", (e) => { if (!e.state) return; if (location.pathname === path) settle(); else cancelAnimationFrame(frame); }, on); // no state: not Back, but a #link that was just followed
    addEventListener("scrollend", () => { if (history.state?.left === null) note(); }, on);
    addEventListener("hashchange", adopt, on); addEventListener("click", glide, { capture: true, ...on });
    for (const hand of ["wheel", "touchmove", "keydown", "pointerdown"]) addEventListener(hand, () => { touched = true; }, { passive: true, ...on });
    return () => off.abort();
  }, [plain]);
  const iris = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    const href = e.currentTarget.getAttribute("href")!, s = document.documentElement.style;
    s.setProperty("--ix", `${e.clientX}px`); s.setProperty("--iy", `${e.clientY}px`);
    document.startViewTransition(() => new Promise<void>((done) => { arrived = done; setTimeout(done, 2500); router.push(href); }));
  };
  return (
    <header className="topbar">
      <Link href="/" className="brand">Kashif<span> Ali Rajper</span></Link>
      <nav aria-label="Site">
        <a href={plain ? "/portfolio#games" : "#work"} className="topbar-link topbar-wide">Work</a>
        {!plain && <a href="#about" className="topbar-link topbar-more">About</a>}
        <Link href={plain ? "/" : "/portfolio"} onClick={iris} className="topbar-link">{plain ? "Full show" : "Quick view"}</Link>
        <a href={profile.resume} download className="topbar-link topbar-more">Résumé<Arrow down /></a>
        {!plain && <SoundButton />}
        <a href={plain ? "/portfolio#contact" : "#contact"} className="topbar-cta">Contact</a>
      </nav>
    </header>
  );
}

/** Every project, one tap away, and a sign of how far along you are. Real links, so it works without JavaScript too. */
export function Dock() {
  const at = useSite((s) => s.at), here = products.some((p) => p.slug === at);
  return (
    <>
      <div className="dock" data-here={here || undefined}>
        <nav aria-label="Projects">
          <ul>{products.map((p, i) => <li key={p.slug} data-break={(i > 0 && products[i - 1].group !== p.group) || undefined}><a href={`#${p.slug}`} aria-current={at === p.slug ? "location" : undefined} style={{ "--c": p.color } as React.CSSProperties}><Image src={`/toys/${p.slug}.webp`} alt="" width={96} height={96} /><span>{p.name}</span></a></li>)}</ul>
        </nav>
      </div>
      <Toast />
    </>
  );
}

/** Music and small sounds. Off until the visitor turns it on or presses "See the work"; the choice is remembered. */
function SoundButton() {
  const on = useSound((s) => s.on);
  useEffect(() => {
    const off = new AbortController(), once = { signal: off.signal, once: true };
    let stop: (() => void) | undefined;
    if (on === null) document.querySelector("[data-sound]")?.addEventListener("click", () => useSound.setState({ on: true }), once);
    if (on) {
      const start = () => {
        off.abort(); // whichever of the two came first
        const ctx = new AudioContext(); void ctx.resume(); // made inside the click, or Safari keeps it silent
        let gone = false; stop = () => { gone = true; void ctx.close(); };
        void import("@/stage/sound").then((m) => { if (!gone) stop = m.startSound(ctx); });
      };
      // Browsers allow sound only after a click or a key press, so a returning visitor's starts with their first one.
      if (navigator.userActivation?.hasBeenActive ?? true) start(); else for (const e of ["click", "keydown"]) addEventListener(e, start, once);
    }
    return () => { off.abort(); stop?.(); };
  }, [on]);
  return <button type="button" className="sound" aria-pressed={!!on} aria-label="Sound" title={on ? "Turn sound off" : "Turn sound on"} onClick={() => useSound.setState({ on: !on })}><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7.500h3L10.500 4v12L6 12.500H3z" fill="currentColor" />{on ? <><path d="M13.200 7.500q1.800 2.500 0 5" /><path d="M15.700 5.200q3.400 4.800 0 9.600" /></> : <path d="m13.500 8 4 4m0-4-4 4" />}</svg></button>;
}

/** What the guide is saying, for anyone who can't hear it. */
function Toast() {
  const id = useSite((s) => s.toast), line = id && guide[id];
  useEffect(() => { if (!id) return; const t = setTimeout(() => useSite.setState({ toast: null }), 8000); return () => clearTimeout(t); }, [id]);
  return <div className="toast-slot" role="status">{line && <div className="toast" key={id}><p><strong>Your guide (AI voice)</strong>{line}</p></div>}</div>;
}

export const X = () => <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
