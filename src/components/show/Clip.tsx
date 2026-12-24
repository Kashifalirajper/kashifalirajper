"use client";
import { useRef, useState } from "react";
import type { Product } from "@/content/products";
import { X } from "./Chrome";

/** A silent loop of real gameplay. ScrollShow plays it while it is on screen; the button is there for anyone who wants it still. */
export function Clip({ clip, name }: { clip: NonNullable<Product["clip"]>; name: string }) {
  const v = useRef<HTMLVideoElement>(null), [on, setOn] = useState(false);
  const flip = () => { const x = v.current!; if (x.paused) { delete x.dataset.paused; void x.play(); } else { x.dataset.paused = "1"; x.pause(); } };
  // loading="lazy" holds the poster back until it is near. React's types don't know it on a video yet, and older browsers ignore it.
  return (
    <figure className="shot clip" data-unveil data-tall={clip.h > clip.w || undefined}>
      <video ref={v} src={clip.src} poster={clip.poster} width={clip.w} height={clip.h} muted loop playsInline preload="none" {...{ loading: "lazy" }} aria-label={clip.alt} onPlay={() => setOn(true)} onPause={() => setOn(false)} />
      <button type="button" onClick={flip} aria-label={`${on ? "Pause" : "Play"} the ${name} clip`}><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d={on ? "M4 3h3v10H4zM9 3h3v10H9z" : "M4 2.500 13 8l-9 5.500z"} fill="currentColor" /></svg></button>
      <figcaption>Real gameplay</figcaption>
    </figure>
  );
}

/** Nothing is asked of YouTube until someone wants the trailer. */
export function Trailer({ p: { trailer: id, name, status } }: { p: Product }) {
  const d = useRef<HTMLDialogElement>(null), [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn-line" onClick={() => { setOpen(true); d.current!.showModal(); }}>Watch the trailer</button>
      <dialog ref={d} className="cinema" aria-label={`${name} trailer`} onClose={() => setOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <button type="button" className="x" onClick={() => d.current!.close()} aria-label="Close the trailer"><X /></button>
        {open && <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={`${name} trailer`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />}
        <p>{status.startsWith("Free demo") && "The trailer also shows later levels of the full game. The demo has the first two. "}Not playing? <a href={`https://youtu.be/${id}`} target="_blank" rel="noreferrer">Watch it on YouTube</a></p>
      </dialog>
    </>
  );
}
