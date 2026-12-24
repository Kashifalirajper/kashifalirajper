import Image from "next/image";
import Link from "next/link";
import ChatWidget from "@/components/chat-widget";
import { AgentDemo } from "@/components/show/AgentDemo";
import { Backdrop } from "@/components/show/Backdrop";
import { Chapter, Scene, Shelf } from "@/components/show/Chapter";
import { Dock, TopBar } from "@/components/show/Chrome";
import { Arrow, Out } from "@/components/show/ui";
import { career } from "@/content/career";
import { lab } from "@/content/lab";
import { clientWork, products } from "@/content/products";
import { certifications, education, hq, profile, skills } from "@/content/profile";

const words = (s: string) => s.split(" ").map((w, i) => <span key={i}>{w} </span>);

export default function Home() {
  return (
    <div className="site">
      <Backdrop />
      <TopBar />
      <main id="main">
        <section className="hero" id="top" data-bg="#FBF8EF" data-ink="ink" aria-labelledby="hello">
          <h1 id="hello"><span><b>Kashif</b></span> <span><b>Ali</b></span> <span><b>Rajper</b></span></h1>
          <div className="pile" data-pile><Image className="still" src="/toys/pile.webp" alt="" width={1100} height={1040} priority sizes="(max-width: 820px) 32vh, 98vh" /></div>
          <div className="hero-foot">
            <p className="hero-sub">I design, build &amp; ship games, apps and AI products.</p>
            <p className="hero-who"><span>Technical Lead at Elevatech Solutions and founder of Wraplet, in Karachi. </span>Everything on that roof is something I made. Scroll, and it unpacks.</p>
            <p className="linkrow"><a className="btn btn-big" href="#work" data-sound="">See the work<Arrow down /></a><Link className="btn btn-line btn-big" href="/portfolio">Quick view</Link></p>
          </div>
        </section>

        <section className="shelf" id="work" data-bg="#FBF8EF" data-ink="ink" data-mood="1" aria-labelledby="work-h">
          <header data-rise><h2 id="work-h">Seven games. Seven apps.</h2><p>Pick one to jump to it, or keep scrolling and each one builds itself in front of you.</p></header>
          <Shelf products={products} />
        </section>

        {products.map((p, i) => <Chapter key={p.slug} p={p} i={i} />)}

        <section className="more" id="more" data-bg="#FBF8EF" data-ink="ink" data-mood="1" aria-labelledby="more-h">
          <header data-rise><h2 id="more-h">And ten more things I&apos;ve shipped</h2><p>Apps released with teams, hackathon work and independent projects.</p></header>
          <ul>
            {clientWork.map((c) => (
              <li key={c.slug} data-rise>
                <a href={c.links[0].href} target="_blank" rel="noreferrer">
                  <strong>{c.name}</strong><span className="more-kind">{c.kind}</span><span className="more-text">{c.text}</span><Arrow /><span className="sr-only"> (opens in a new tab)</span>
                  {c.shot && <Image src={c.shot.src} alt="" width={c.shot.w} height={c.shot.h} sizes="240px" data-wide={c.shot.w > c.shot.h || undefined} />}
                </a>
              </li>
            ))}
          </ul>
          <p data-rise><Link className="textlink" href="/portfolio#work">More about each of them</Link></p>
        </section>

        <Scene id="agent" toy="agent" name="Agents that check" lines={["Agents", "that check"]} side="right" bg="#7A44F5" ink="cream" mood={3} level={2}>
          <div className="say" data-rise>
            <p className="title">AI, with the brakes fitted</p>
            <p className="lede">Models are the easy part to add and the hard part to trust. I build the loop around them: which tools they may call, how often, and what happens when they&apos;re wrong.</p>
          </div>
          <div data-rise><AgentDemo /></div>
          <ul className="facts facts-long" data-rise>{lab.slice(0, 4).map((l) => <li key={l.id}><strong>{l.name}</strong> {l.where}</li>)}</ul>
        </Scene>

        <section className="career" id="career" data-bg="#FF6B2C" data-ink="ink" data-mood="4" data-ride aria-labelledby="career-h">
          <div className="pin"><h2 className="giant" id="career-h" style={{ "--n": 5.4, "--l": 2 } as React.CSSProperties}><span><b>The</b></span><span> <b>road</b></span></h2><div className="toybox" data-box><Image className="still" src="/toys/rickshaw.webp" alt="" width={1000} height={1000} sizes="(max-width: 820px) 80vw, 45vw" /></div></div>
          <ol>
            {career.map((m, i) => (
              <li key={m.id}>
                <p className="year" aria-hidden="true" data-again={career[i - 1]?.year === m.year || undefined}>{m.year}</p>
                <article data-rise>
                  <p className="when"><time>{m.when}</time></p>
                  <h3>{m.role}</h3>
                  <p className="org">{m.href ? <Out href={m.href}>{m.org}</Out> : m.org}<span>{m.place}</span></p>
                  <p className="sum">{m.summary}</p>
                  <ul>{m.did.map((d) => <li key={d}>{d}</li>)}</ul>
                </article>
              </li>
            ))}
          </ol>
        </section>

        <section className="about" id="about" data-bg="#FFB3D0" data-ink="ink" data-mood="0" aria-labelledby="about-h">
          <div className="about-top">
            <div className="about-photo" data-unveil><Image src="/kashif-portrait.webp" alt="Kashif Ali Rajper at his desk" fill sizes="(max-width: 820px) 92vw, 38vw" /></div>
            <div><h2 id="about-h" data-rise>About me</h2><p className="big-words" data-words>{words(profile.summary)}</p></div>
          </div>
          <dl className="skills">{skills.map((s) => <div key={s.id} data-rise><dt>{s.name}</dt><dd>{s.items.join(", ")}</dd></div>)}</dl>
          <div className="wraplet" data-rise><blockquote>{hq.belief}</blockquote><p>{hq.story}</p><p><Out className="btn" href={profile.wraplet}>Visit wraplet.app</Out></p></div>
          <p className="papers" data-rise>{education.degree}, {education.school}, {education.when}. Certificates: {certifications.map((c) => `${c.items.join(", ")} (${c.by}, ${c.when})`).join("; ")}.</p>
        </section>

        <section className="contact" id="contact" data-bg="#FFC73A" data-ink="ink" data-mood="6" data-park aria-labelledby="contact-h">
          <div className="pin"><div className="toybox" data-box><Image className="still" src="/toys/rickshaw.webp" alt="" width={1000} height={1000} sizes="(max-width: 820px) 80vw, 45vw" /></div></div>
          <div className="contact-body">
            <h2 id="contact-h" data-rise>There&apos;s room on the roof.</h2>
            <p className="lede" data-rise>A role, a product, or a problem nobody has named yet. Send it over and I&apos;ll see where it fits.</p>
            <p className="mail" data-rise><a href={`mailto:${profile.email}`}>{profile.email}</a></p>
            <p className="linkrow" data-rise><Out className="btn" href={profile.linkedin}>LinkedIn</Out><Out className="btn" href={profile.github}>GitHub</Out><a className="btn" href={profile.resume} download>Résumé<Arrow down /></a><Out className="btn" href={profile.wraplet}>Wraplet</Out></p>
            <footer><span>© 2026 Kashif Ali Rajper</span><span>{profile.location}</span><a href="#top">Back to the top</a></footer>
          </div>
        </section>
      </main>
      <Dock />
      <ChatWidget />
    </div>
  );
}
