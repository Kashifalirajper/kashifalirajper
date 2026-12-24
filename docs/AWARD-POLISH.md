# Before submitting for an award

What would most improve the odds, in order. None of this is needed to launch.

## 1. Test on real devices (most important)

Everything so far was measured on one fast Windows desktop with a dedicated graphics card. Juries use all kinds of machines, and Awwwards has a separate mobile score.

- A mid-range Android phone, an iPhone, a MacBook on battery, and one laptop with integrated graphics.
- Safari on iOS and macOS, and Firefox. The checks here ran only in Chrome.
- If a device struggles, look at `watch()` in `src/stage/stage.ts`: it lowers the resolution, then the shadows, then falls back to pictures.

## 2. Say more about your part in the older apps

Four apps say only "Shipped mobile app", because nothing public shows more. One sentence each about what you built and one result you can prove would lift the Content score more than any effect.

## 3. Listen to the sound, then record the guide

The music, backgrounds and effects are made in code and were checked by measurement, not by ear. Listen on laptop speakers and headphones, and adjust `src/stage/synth.ts` to taste. Then record the guide's voice (see "Sound" in ASSETS.md) and listen to every line.

## 4. Film it

A 20 to 30 second capture at 60 fps: the loaded rickshaw, the pile hopping onto the shelf, three toys building themselves, the drive through the years, the parcel landing on the roof. The submission page and social posts are judged on this before anyone opens the site.

## 5. A custom domain

`kashifalirajper.vercel.app` works. A domain of your own reads as finished.

## 6. Ask five people who haven't seen it

Give them one task each: find the résumé, find what you did on OpenPocket POS, play one of the games, send an email. Watch without helping. Fix whatever makes two of them stop.

## Do not

- Show an award badge or say "award-winning" before it has won something.
- Add a loading screen. The page is readable at once, and that is an advantage.
