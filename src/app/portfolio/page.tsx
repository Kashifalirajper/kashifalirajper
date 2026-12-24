import type { Metadata } from "next";
import Image from "next/image";
import ChatWidget from "@/components/chat-widget";
import { TopBar } from "@/components/show/Chrome";
import { Clip, Trailer } from "@/components/show/Clip";
import { Arrow, Out } from "@/components/show/ui";
import { career } from "@/content/career";
import { lab } from "@/content/lab";
import { clientWork, products, type Product } from "@/content/products";
import { certifications, education, languages, profile, skills } from "@/content/profile";

const title = "Quick view", description = "Everything on one page: fourteen games and apps, experience, skills and contact for Kashif Ali Rajper, Technical Lead and founder of Wraplet.";
const card = { title: `${title}. Kashif Ali Rajper`, description, images: ["/og.jpg"] };
export const metadata: Metadata = {
  title, description, alternates: { canonical: "/portfolio" },
  openGraph: { ...card, url: "/portfolio", siteName: "Kashif Ali Rajper", type: "website" }, twitter: { ...card, card: "summary_large_image" },
};

/** Fifteen letters, and fifteen things to stand on them: every project, and the rickshaw that carries them. */
const riders = [...products.map((p) => ({ slug: p.slug, name: p.name })), { slug: "rickshaw", name: "Contact" }];
const paint = (p: { color: string; ink: string }) => ({ "--c": p.color, "--t": p.ink === "ink" ? "#16121F" : "#FBF8EF" }) as React.CSSProperties;

/** "Jul 2025 – Aug 2026" as months since January 2020. */
const NOW = "Dec 2026", MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const month = (s: string) => { const [m, y] = (s === "Present" ? NOW : s).split(" "); return (Number(y) - 2020) * 12 + MONTHS.indexOf(m); };
const START = month("Oct 2020"), END = month("Dec 2026") + 1, BAR = ["#FF6B2C", "#FF4F9A", "#7A44F5", "#2D5BFF", "#FFC73A", "#0FA678", "#FF6B2C", "#7A44F5"];

function Band({ p, first }: { p: Product; first: boolean }) {
  return (
    <article className="band" style={paint(p)}>
      <details suppressHydrationWarning open={first}>
        <summary>
          <h3>{p.name}</h3><span className="band-line">{p.line}</span>
          <Image className="band-toy" src={`/toys/${p.slug}.webp`} alt="" width={420} height={420} sizes="(max-width: 820px) 124px, 260px" />
        </summary>
        <div className="band-body" id={p.slug}>
          <div className="band-media">
            {p.clip && <Clip clip={p.clip} name={p.name} />}
            {(p.clip ? p.shots.slice(0, 2) : p.shots.slice(0, 3)).map((s) => <Image key={s.src} src={s.src} alt={s.alt} width={s.w} height={s.h} data-wide={s.w > s.h || undefined} sizes={s.w <= s.h ? "(max-width: 820px) 30vw, 200px" : p.clip ? "(max-width: 820px) 46vw, 20vw" : "(max-width: 820px) 92vw, 40vw"} />)}
          </div>
          <div className="band-copy">
            <p className="status">{p.status}</p>
            <dl><dt>Why</dt><dd>{p.problem}</dd><dt>How it works</dt><dd>{p.built}</dd><dt>The hard part</dt><dd>{p.challenge}</dd><dt>My part</dt><dd>{p.contribution}</dd></dl>
            <ul className="chips" aria-label="Technologies">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        </div>
      </details>
      <div className="band-links">{p.links.map((l, i) => <Out key={l.href} className={i ? "textlink" : "btn"} href={l.href}>{l.label}</Out>)}{p.trailer && <Trailer p={p} />}</div>
    </article>
  );
}

/** The one-page version: no scrolling show and no 3D download. Works without JavaScript. */
export default function Portfolio() {
  let i = 0;
  return (
    <div className="quick">
      <TopBar plain />
      <main id="main">
        <section className="q-hero" id="top" aria-label="Kashif Ali Rajper">
          <h1 aria-label="Kashif Ali Rajper">
            {["KASHIF", "ALI RAJPER"].map((line) => (
              <span className="q-line" key={line}>
                {[...line].map((ch, n) => { if (ch === " ") return <i key={n} />; const r = riders.at(i++); return <span className="q-letter" key={n} style={{ "--i": i } as React.CSSProperties}>{r && <a href={r.slug === "rickshaw" ? "#contact" : `#${r.slug}`} aria-label={r.name}><Image src={`/toys/${r.slug}.webp`} alt="" width={260} height={260} loading="eager" sizes="(max-width: 820px) 18vw, 170px" /><em>{r.name}</em></a>}<b aria-hidden="true">{ch}</b></span>; })}
              </span>
            ))}
          </h1>
          <div className="q-intro">
            <p className="lede">{profile.summary.split(". ").slice(0, 2).join(". ")}.</p>
            <p>{profile.roles[0]}. {profile.location}</p>
            <p className="linkrow"><a className="btn" href={`mailto:${profile.email}`}>Email me</a><a className="btn btn-line" href={profile.resume} download>Résumé<Arrow down /></a><Out className="btn btn-line" href={profile.linkedin}>LinkedIn</Out><Out className="btn btn-line" href={profile.github}>GitHub</Out></p>
          </div>
        </section>

        {([["game", "Games"], ["app", "Apps"]] as const).map(([group, name]) => (
          <section className="q-bands" id={`${group}s`} key={group} aria-labelledby={`q-${group}`}>
            <h2 id={`q-${group}`}>{name}</h2>
            {products.filter((p) => p.group === group).map((p, n) => <Band key={p.slug} p={p} first={group === "game" && n === 0} />)}
          </section>
        ))}

        <section className="q-more" id="work" aria-labelledby="q-more"><h2 id="q-more">Shipped with teams, and on my own</h2>
          <ul>
            {clientWork.map((c) => (
              <li key={c.slug} id={c.slug}>
                {c.shot && <Image src={c.shot.src} alt={c.shot.alt} width={c.shot.w} height={c.shot.h} data-wide={c.shot.w > c.shot.h || undefined} sizes="(max-width: 820px) 80vw, 300px" />}
                <h3>{c.name}</h3><p className="q-kind">{c.kind}</p><p>{c.text}</p><p>{c.role}{c.stack.length > 0 && ` ${c.stack.join(", ")}.`}</p>
                <p className="q-links">{c.links.map((l) => <Out key={l.href} className="textlink" href={l.href}>{l.label}</Out>)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="q-career" id="experience" aria-labelledby="q-career"><h2 id="q-career">Six years, on one line</h2>
          <div className="q-years" aria-hidden="true">{[2021, 2022, 2023, 2024, 2025, 2026].map((y) => <span key={y} style={{ left: `${((month(`Jan ${y}`) - START) / (END - START)) * 100}%` }}>{y}</span>)}</div>
          <ol>
            {career.map((m, n) => {
              const [a, b] = m.when.split(" – ").map(month), at = ((a - START) / (END - START)) * 100, w = ((b + 1 - a) / (END - START)) * 100;
              return (
                <li key={m.id}>
                  <details open={n === career.length - 1}>
                    <summary style={{ "--at": `${at}%`, "--w": `${w}%`, "--c": BAR[n], "--t": ["#7A44F5", "#2D5BFF"].includes(BAR[n]) ? "#FBF8EF" : "#16121F" } as React.CSSProperties}><i /><span><h3>{m.role}</h3> {m.org}, <time>{m.when}</time></span></summary>
                    <div className="q-job"><p className="lede">{m.summary}</p><ul>{m.did.map((d) => <li key={d}>{d}</li>)}</ul><p>{m.place}{m.href && <>. <Out className="textlink" href={m.href}>{new URL(m.href).host.replace("www.", "")}</Out></>}</p><ul className="chips" aria-label="Technologies">{m.stack.map((s) => <li key={s}>{s}</li>)}</ul></div>
                  </details>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="q-ai" id="ai" aria-labelledby="q-ai"><Image src="/toys/agent.webp" alt="" width={700} height={700} sizes="(max-width: 820px) 60vw, 34vw" /><div><h2 id="q-ai">AI that has to be right</h2>
          <ul>{lab.map((l) => <li key={l.id}><details><summary><h3>{l.name}</h3></summary><p>{l.body}</p><ul>{l.points.map((x) => <li key={x}>{x}</li>)}</ul></details></li>)}</ul></div>
        </section>

        <section className="q-skills" id="skills" aria-labelledby="q-skills"><h2 id="q-skills">What I work with</h2>
          {skills.map((s) => <div key={s.id}><h3>{s.name}</h3><ul>{s.items.map((x) => <li key={x}>{x}</li>)}</ul><p>{s.proof}</p></div>)}
          <div><h3>Papers</h3><p className="q-papers">{education.degree}, {education.school}, {education.when}. {languages.join(", ")}.</p><ul className="q-certs">{certifications.map((c) => <li key={c.by + c.when}><strong>{c.by}</strong>, {c.when}: {c.href ? <Out className="textlink" href={c.href}>{c.items.join(", ")}</Out> : c.items.join(", ")}</li>)}</ul></div>
        </section>

        <section className="q-contact" id="contact" aria-labelledby="q-contact">
          <h2 id="q-contact">There&apos;s room on the roof.</h2>
          <p className="mail"><a href={`mailto:${profile.email}`}>{profile.email}</a></p>
          <p className="linkrow"><Out className="btn" href={profile.linkedin}>LinkedIn</Out><Out className="btn" href={profile.github}>GitHub</Out><Out className="btn" href={profile.wraplet}>Wraplet</Out><a className="btn" href={profile.resume} download>Résumé<Arrow down /></a></p>
          <Image src="/toys/rickshaw.webp" alt="" width={800} height={800} sizes="(max-width: 820px) 80vw, 40vw" />
          <footer><span>© 2026 Kashif Ali Rajper</span><span>{profile.location}</span></footer>
        </section>
      </main>
      <ChatWidget />
    </div>
  );
}
