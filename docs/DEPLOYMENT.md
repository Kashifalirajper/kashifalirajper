# Running and deploying

## On your machine

Node 20.9 or newer.

```powershell
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server on port 3000 |
| `npm run build` then `npm start` | Production build, served locally |
| `npm run lint` | ESLint |
| `npm run smoke` | Fourteen end-to-end checks in your installed Chrome, against a running site. `-- --port=3001` if it isn't on 3000, `-- sound` for only the checks with that word in their name |
| `npm run measure` | Load times, bytes and frame times of a production build, on four device profiles. About 75 seconds |
| `npm run world -- pip-talk` | Rebuild one 3D toy, or all of them without a name (see [ASSETS.md](ASSETS.md)) |
| `npm run stills` | Re-render the picture of the loaded rickshaw and the social card from the running site |
| `npm run readme` | Redraw the README's pictures from the running site, in your installed Chrome. Needs Node 22.18 or newer |
| `npm run voice` | Record the guide's voice with your own ElevenLabs key |

The built models are committed, so a deploy never runs `npm run world`.

## Vercel

The existing project keeps working: same framework, same build command, same domain.

1. Replace `public/resume.pdf`: it still says the studio shipped 9 products, and the site shows fourteen.
2. Push the branch. Vercel builds a preview.
3. Check the preview on a real phone, not only in a desktop browser's phone mode.
4. Merge to the production branch.

### Environment variables

Both features already existed and use the same variables as before. The site works without them; the assistant then asks visitors to email instead, and the reason is in the server log.

| Variable | Used by | Needed |
|---|---|---|
| `OPENAI_API_KEY` | "Ask Kashif AI" | For the assistant |
| `OPENAI_MODEL` | "Ask Kashif AI" | Optional |
| `SMTP_USER`, `SMTP_APP_PASSWORD` | Meeting request emails, through Gmail | For meeting requests |
| `APPOINTMENT_EMAIL` | Where meeting requests go | Optional |

### Limit the two API routes

`/api/chat` and `/api/appointment` are public and have no rate limit of their own. They refuse posts from other websites, but not from a script. Before you launch:

- In the Vercel project, open Firewall and add a rate-limit rule for paths starting with `/api/`, for example 20 requests per minute per IP address.
- Set a monthly spending limit on the OpenAI project behind `OPENAI_API_KEY`.

Meeting requests are emailed only to you, and replying goes to the visitor. Visitors don't get a copy: that would let anyone send mail from your Gmail account to a stranger. `node scripts/meeting-email.mjs` checks this without sending anything.

### Pin the dependencies

`.gitignore` excludes `package-lock.json`, so each deploy installs the newest versions that match `package.json`. Removing that line and committing the lockfile makes every deploy install what was tested.

### If the domain changes

Change `url` in `src/content/profile.ts`. The canonical URL, sitemap, robots file, social card and structured data all read it.

## Measured performance

`npm run measure` on the production build, December 2026. One Windows desktop with a GeForce RTX 5070 Ti, in Chrome. The processor and network can be slowed down for a test, the graphics card cannot, so the frame rates say little about real phones.

| Profile | Largest paint | Layout shift | Main thread blocked | 3D live after | Frames while scrolling | Downloaded |
|---|---|---|---|---|---|---|
| Desktop | 0.6 s | 0 | 465 ms | 1.5 s | 59 fps, 95% within 17 ms | 2.8 MB |
| Desktop, processor 4× slower | 0.8 s | 0 | 721 ms | 2.1 s | 54 fps, 95% within 17 ms | 2.8 MB |
| Phone size, processor 4× slower, slow 4G | 2.6 s | 0 | 656 ms | 21 s | 56 fps, 95% within 17 ms | 2.9 MB |
| Quick view, same phone profile | 2.0 s | 0.04 | 113 ms | none | none | 0.8 MB |

Most of the blocked time is a browser starting its graphics for the first time. In a browser that already had, the longest pause on desktop was about 60 ms.

Until the 3D is live, the visitor sees a still image of the same scene and can use the whole page. A machine with no usable graphics card draws about 4 frames a second, so after a few seconds of that the site goes back to the still image.

## After deploying

- Open `/`, `/portfolio`, `/sitemap.xml` and `/robots.txt`.
- Paste the address into LinkedIn's Post Inspector to refresh the cached social card.
- Submit the sitemap in Google Search Console.
- Ask the assistant one question and send one test meeting request.
