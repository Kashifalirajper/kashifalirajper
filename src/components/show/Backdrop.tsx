"use client";
import { useEffect, useRef, useState } from "react";
import { products } from "@/content/products";
import type { createStage as Create } from "@/stage/stage";
import { prefersStill, sfx, useSite } from "@/stage/store";
import { ScrollShow } from "./ScrollShow";

/** Can this browser draw the toys at a usable speed? Software rendering counts as no. */
const hasWebGL = () => { try { return !!document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true }); } catch { return false; } };

/**
 * Everything behind the words: the colour, and the canvas the toys live on. The page is complete without it: every toy
 * also has a picture, which stays when the 3D can't start, and which shows until it has.
 */
export function Backdrop() {
  const canvas = useRef<HTMLCanvasElement>(null), [live, setLive] = useState(false);
  const ready = useSite((s) => s.ready), failed = useSite((s) => s.failed);
  useEffect(() => {
    if (!hasWebGL()) { useSite.setState({ failed: true }); return; }
    let id = 0; // the words and pictures arrive first; the 3D download never competes with them
    const go = () => { id = window.setTimeout(() => setLive(true), 60); };
    if (document.readyState === "complete") go(); else addEventListener("load", go, { once: true });
    return () => { removeEventListener("load", go); clearTimeout(id); };
  }, []);
  useEffect(() => {
    if (!live || failed) return;
    let stage: ReturnType<typeof Create> | undefined, gone = false;
    const sounds = Object.fromEntries(products.map((p) => [p.slug, p.sound]));
    void Promise.all([import("@/stage/stage"), import("@/stage/toys")]).then(([{ createStage }, { extras }]) => {
      if (gone) return;
      stage = createStage(canvas.current!, products.map((p) => p.slug), extras, {
        onReady: () => useSite.setState({ ready: true }),
        onToy: (id) => document.querySelectorAll(`[data-toy="${id}"], [data-slot="${id}"]`).forEach((e) => e.setAttribute("data-live", "")),
        onFail: () => useSite.setState({ failed: true, ready: false }),
        onLand: (n) => sfx.note(n), onPoke: (id) => sfx.play(sounds[id] ?? "horn"),
      }, prefersStill());
      cue();
      if (process.env.NODE_ENV === "development") (window as unknown as Record<string, unknown>).__stage = stage;
    }).catch((e) => { console.error("The 3D stage could not load", e); useSite.setState({ failed: true }); });
    const cue = () => stage?.cue("agent", Math.max(0, useSite.getState().agentStep) / 5);
    const unsub = useSite.subscribe((a, b) => { if (a.agentStep !== b.agentStep) cue(); });
    return () => { gone = true; unsub(); stage?.dispose(); document.querySelectorAll("[data-live]").forEach((e) => e.removeAttribute("data-live")); useSite.setState({ ready: false }); document.documentElement.removeAttribute("data-3d"); };
  }, [live, failed]);
  useEffect(() => { document.documentElement.toggleAttribute("data-3d", ready && !failed); document.documentElement.toggleAttribute("data-flat", failed); if (failed) document.querySelectorAll("[data-live]").forEach((e) => e.removeAttribute("data-live")); }, [ready, failed]);
  return (
    <>
      <div id="paper" aria-hidden="true"><div id="wipe" /></div>
      {live && !failed && <canvas ref={canvas} id="stage" aria-hidden="true" />}
      <div id="edge" aria-hidden="true" />
      <ScrollShow />
    </>
  );
}
