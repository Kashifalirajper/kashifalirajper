import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Product } from "@/content/products";
import { Arrow, Out } from "./ui";
import { Clip, Trailer } from "./Clip";

/** A pinned scene: the big name, the toy in front of it, and then the words scrolling past beside it. */
export function Scene({ id, toy, name, lines, side, bg, ink, mood = 0, level = 3, children, still = true }: { id: string; toy: string; name: string; lines: readonly string[]; side: "left" | "right"; bg: string; ink: "ink" | "cream"; mood?: number; level?: 2 | 3; children: ReactNode; still?: boolean }) {
  const H = `h${level}` as "h3";
  return (
    <section className="scene" id={id} data-toy={toy} data-side={side} data-bg={bg} data-ink={ink} data-mood={mood} aria-label={name} style={{ "--c": bg, "--t": ink === "ink" ? "#16121F" : "#FBF8EF" } as React.CSSProperties}>
      <div className="pin">
        <H className="giant" aria-label={name} style={{ "--n": Math.max(4.6, ...lines.map((l) => l.length)), "--l": lines.length } as React.CSSProperties}>{lines.map((l, i) => <span key={l}>{i > 0 && " "}<b>{l}</b></span>)}</H>
        <div className="toybox" data-box>{still && <Image className="still" src={`/toys/${toy}.webp`} alt="" width={1000} height={1000} sizes="(max-width: 820px) 90vw, 60vh" />}</div>
      </div>
      <div className="toy-body">{children}</div>
    </section>
  );
}

/** One project: what it is, where to get it, and what it really looks like. */
export function Chapter({ p, i }: { p: Product; i: number }) {
  const wide = p.shots.filter((s) => s.w > s.h), tall = p.shots.filter((s) => s.w <= s.h);
  return (
    <Scene id={p.slug} toy={p.slug} name={p.name} lines={p.lines} side={i % 2 ? "left" : "right"} bg={p.color} ink={p.ink} mood={p.mood}>
      <div className="say" data-rise>
        <p className="kind">{p.kind}</p>
        <p className="title" aria-hidden="true">{p.name}</p>
        <p className="lede">{p.line}</p>
        <p className="status">{p.status}</p>
      </div>
      <div className="linkrow" data-rise>{p.links.map((l, n) => <Out key={l.href} className={n ? "btn btn-line" : "btn"} href={l.href}>{l.label}</Out>)}{p.trailer && <Trailer p={p} />}</div>
      {p.clip && (p.clip.h > p.clip.w ? <div className="duo"><Clip clip={p.clip} name={p.name} />{tall[0] && <Image data-unveil="" src={tall[0].src} alt={tall[0].alt} width={tall[0].w} height={tall[0].h} sizes="(max-width: 820px) 44vw, 20vw" />}</div> : <Clip clip={p.clip} name={p.name} />)}
      {!p.clip && wide[0] && <div className="shot" data-unveil><Image src={wide[0].src} alt={wide[0].alt} width={wide[0].w} height={wide[0].h} sizes="(max-width: 820px) 92vw, 44vw" /></div>}
      {tall.length > 0 && !p.clip && <div className="fan" data-n={Math.min(3, tall.length)} data-rise>{tall.slice(0, 3).map((s) => <Image key={s.src} src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="(max-width: 820px) 32vw, 15vw" />)}</div>}
      {(p.clip || wide.length > 1) && wide.length > 1 && <div className="pair" data-rise>{(p.clip ? wide : wide.slice(1)).slice(0, 2).map((s) => <Image key={s.src} src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="(max-width: 820px) 46vw, 22vw" />)}</div>}
      <ul className="facts" data-rise>{p.features.slice(0, 4).map((f) => <li key={f}>{f}</li>)}</ul>
      <p data-rise><Link className="textlink" href={`/portfolio#${p.slug}`}>More about {p.name}</Link></p>
    </Scene>
  );
}

/** Every project at once. The toys hop off the rickshaw into these places. */
export function Shelf({ products }: { products: Product[] }) {
  return (
    <>
      {([["game", "Games"], ["app", "Apps"]] as const).map(([group, title]) => (
        <div className="shelf-row" key={group}>
          <h3>{title}</h3>
          <ul>
            {products.filter((p) => p.group === group).map((p) => (
              <li key={p.slug}>
                <a className="tile" href={`#${p.slug}`} data-hot={p.slug} style={{ "--c": p.color, "--t": p.ink === "ink" ? "#16121F" : "#FBF8EF" } as React.CSSProperties}>
                  <span className="slot" data-slot={p.slug}><Image className="still" src={`/toys/${p.slug}.webp`} alt="" width={300} height={300} sizes="(max-width: 820px) 31vw, 180px" /></span>
                  <strong>{p.name}</strong><span>{p.short}</span><Arrow down />
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}
