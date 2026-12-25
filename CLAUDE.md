# Continue here

Kashif Ali Rajper's portfolio, live at https://kashifalirajper.vercel.app. This file is for picking the work up on another computer, by Kashif or by Claude Code, which reads it on its own. The repository is public: no passwords, keys or private notes in here.

## Start on another computer

You need Git, Node 20.9 or newer, and Chrome (the checks use it).

```powershell
git clone https://github.com/Kashifalirajper/kashifalirajper.git
```

```powershell
cd kashifalirajper; git switch kashifs-world; npm install; npm run dev
```

Then open http://localhost:3000. If the folder is already there, run `git pull` instead of cloning.

Not in Git, so bring it yourself: `.env.local` with the keys, if you need the assistant, meeting emails or the voice (names are in `.env.example`). The site runs without it.

Before you leave a computer, commit and push. Before you start on the other one, pull.

## How work goes live

`main` is the live site: Vercel publishes it about a minute after every merge. Work on `kashifs-world`, push it, look at the Vercel preview, then merge a pull request into `main`.

What is finished but not live yet:

```powershell
git fetch; git log --oneline origin/main..origin/kashifs-world
```

## What Kashif decided

- The site is a scroll show, not a game. An earlier version was a 3D world to drive around in, and it was dropped because it was confusing and didn't read as a portfolio.
- Every project has its own 3D toy that builds itself on scroll. All 14 games and apps stay on the site.
- The quick view (`/portfolio`) has no 3D so that it opens at once, but it has to be fun too.
- Screenshots and clips are real. Nothing is made up: no invented numbers, clients or awards. The agent demo is labelled as simulated.
- Meeting requests are emailed only to Kashif, never to the visitor.
- "See the work" also starts the music. A "Sound on" label says so.
- Talk to Kashif in Roman Urdu, short and plain. Ask before merging into `main`.

## Where things are

| Look in | For |
|---|---|
| `src/content/` | All the words, links and facts. `products.ts` is the projects |
| `src/app/page.tsx`, `src/app/portfolio/page.tsx` | The scroll show and the quick view |
| `src/app/globals.css` | All the styling, for both pages, phones and print |
| `src/stage/`, `scripts/world/` | The 3D: how toys are placed and move, and how they are made |
| [docs/ASSETS.md](docs/ASSETS.md) | Toys, sound, voice, the README's pictures, adding a project |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Commands, Vercel, keys, limits, measured speed |
| [docs/CONTENT-SOURCES.md](docs/CONTENT-SOURCES.md) | Where every fact came from, and what was left out on purpose |
| [docs/AWARD-POLISH.md](docs/AWARD-POLISH.md) | What would improve it most |

## Good to know before changing things

- The page is stacked: colour, giant names, the 3D canvas, words, bars. The 3D is placed by reading where boxes are in the page (`data-pile`, `data-slot`, `data-toy`, `data-ride`), so moving a box in CSS moves its toy.
- "Phone layout" is one condition everywhere: `(max-width: 820px), (max-aspect-ratio: 86/100)`. `stage.ts` uses the same one, so change both.
- The first screen has three layouts: phone, normal, and wide and short windows (`min-aspect-ratio: 7/4`), where the name is on two lines to fill the space.
- Each toy has a still picture that shows until its 3D is ready, or for good if it can't load. Hide a picture only once its toy is there.
- After you change a picture, the development server can keep showing the old one for up to four hours. A production build doesn't.

## Check your work

With the site running, `npm run smoke` runs fourteen checks in Chrome. To run only some, name them: `npm run smoke -- sound`. Also run `npm run lint` and `npm run build`. Then look at the page yourself at 390 × 844, 1440 × 900 and about 2030 × 960.

## Still to do

State on 24 December 2026.

1. Test on a real Android phone, an iPhone, Safari and Firefox. So far only Chrome on one fast Windows desktop was used.
2. Ask the live assistant one question and send one test meeting request.
3. Replace `public/resume.pdf`: it says 9 products, the site shows 14.
4. Set the limits listed in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md#limit-the-two-api-routes).
5. Record the guide's voice: put the ElevenLabs key in `.env.local`, then `npm run voice`. Until then the guide is silent.
6. Write one sentence each on Kashif's part in Diet Planner, Triploom, Vertex Ride and Pride Real Estate.
7. Decide whether to commit `package-lock.json`, so that every computer and every deploy installs the same versions.
