# Toys, sound and pictures

Every model is original and authored in code. There are no downloaded models, textures, HDRIs or sound effects, so there is nothing to license.

## How a toy is made

Each project has three things with the same name as its `slug` in `src/content/products.ts`:

| File | What |
|---|---|
| `scripts/world/<slug>.mjs` | The shape, written with the kit in `kit.mjs`. Every `k.node(...)` is one part, and the parts fly in in the order they are written |
| `src/stage/toys/<slug>.ts` | What it does: `p` is the scroll through its chapter (0 to 1), `t` is time, `poke` is a click |
| `public/toys/<slug>.webp` | Its picture, used on the quick view, in the dock, and wherever 3D can't start |

```powershell
npm run world -- pip-talk
```

bakes soft shade and colour bounce into the model and writes `public/world/pip-talk.glb.gz`.

```powershell
node scripts/world/preview.mjs pip-talk
```

renders a sheet of it being built, scrolled, clicked and turned, in `.next/preview`. Add `--still` to write its picture instead.

Keep a toy under 25,000 triangles and 130 KB. The models are stored gzipped because Vercel's documentation doesn't list `.glb` among the types it compresses.

## Adding a project

1. Add it to `src/content/products.ts`. It appears on the shelf, in the dock, as a chapter and on the quick view.
2. Make its toy (above) and add it to `src/stage/toys/index.ts`.
3. Give it a place on the roof: one more line in `PILE` in `src/stage/stage.ts`, then run `npm run stills`.
4. Change the numbers in the words: `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/portfolio/page.tsx` and `src/content/guide.ts`. Add its slug and the new count to `scripts/smoke.mjs`.
5. Run `npm run readme`, then add the project to `README.md`.

The quick view's title stands one toy on each of its fifteen letters: fourteen projects and the rickshaw. A sixteenth would have no letter left, so it is simply not shown there.

## How the page moves

| File | What |
|---|---|
| `src/stage/rig.ts` | Light, the four materials, loading a toy, and how it assembles |
| `src/stage/stage.ts` | Reads where the page's boxes are and puts toys in them: the pile, the shelf, the chapters, the road and the last stop. Lowers its own quality when frames are slow |
| `src/components/show/ScrollShow.tsx` | Colours flooding in, giant names, reveals, and which clips play |

It is plain three.js, without a React renderer or an animation library.

## Lettering

`kit.text` extrudes Bricolage Grotesque (SIL Open Font License) from `@fontsource/bricolage-grotesque`, a dev dependency.

## Sound

The music, the backgrounds and the effects are made in the browser by `src/stage/synth.ts`. There are no audio files. The rhythm is keherwa, parts click into place up a scale, and `sound` and `mood` in `products.ts` pick what a toy says and what plays beside it.

Sound starts when a visitor presses "See the work" or the speaker button, never by itself, and the choice is remembered. A small "Sound on" label under the speaker button says so. To start it only from the speaker button, remove `data-sound` from the link in `src/app/page.tsx`.

### The guide's voice

Five short lines in `src/content/guide.ts`, spoken by an ElevenLabs voice and shown as text at the same time. It is labelled as an AI voice and talks about Kashif, never as Kashif. Until it is recorded, the guide stays silent.

1. Make an API key at elevenlabs.io and add `ELEVENLABS_API_KEY=...` to `.env.local`. That file is never committed, and the live site doesn't need the key.
2. Run `npm run voice`. It uses about 410 characters of your quota and writes `public/voice/*.mp3`.
3. To try another voice, set `ELEVENLABS_VOICE_ID` and run it again.

ElevenLabs lists a commercial licence from its Starter plan up. Check that your plan allows use on a public website.

## Pictures made from the live page

`public/toys/pile.webp` (the loaded rickshaw) and `public/og.jpg` (the social card) are renders of the real page. Make them again after changing a toy, with the site running:

```powershell
npm run stills
```

## The README's pictures

GitHub allows no styling of its own, so the parts of `README.md` that look like the site are pictures in `docs/readme`. With the site running:

```powershell
npm run readme
```

draws them again with the site's fonts and colours, and the names in `products.ts`. The words in the README itself are typed by hand, so change those too.

`tour.webp`, `tour-phone.webp` and `tour-still.webp` are not made by that command. They are a recording of the live site from December 2026, 15 pictures a second.
