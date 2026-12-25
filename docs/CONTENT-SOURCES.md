# Where every claim comes from

Rule: if it isn't in one of these sources, it doesn't go on the site.

| What | Source | Lives in |
|---|---|---|
| Roles, dates, responsibilities, education, languages, certifications | `public/resume.pdf` | `src/content/profile.ts`, `src/content/career.ts` |
| The seven games | Their itch.io, Google Play, CrazyGames and Playgama pages, their own sites, and playing them | `src/content/products.ts` |
| The seven apps | wraplet.app, each app's own site, its Google Play or Chrome Web Store listing | `src/content/products.ts` |
| Tech stacks | Résumé, public GitHub repos (OpenPocket POS, TasteTrip, Easy Travel Planner), what the store pages name, what the running games report | `src/content/products.ts` |
| Other shipped apps and projects | Résumé, their public Google Play listings, their websites, the previous version of this site | `clientWork` in `src/content/products.ts` |
| The studio | wraplet.app | `hq` in `src/content/profile.ts` |
| AI demo | TasteTrip's public source: the tool names and the grounding check are real, the run on the page is scripted and labelled "Simulated" | `src/content/lab.ts` |

## Judgement calls

- **Résumé wins over the old site** for roles and dates.
- **The résumé says the studio has shipped 9 products.** This site shows fourteen, so the page doesn't print a number for the studio. Update the PDF.
- **How the games were made.** The itch.io pages openly say that AI tools helped with code and art. The page here says what Kashif did (idea, design, direction, production, release) and doesn't claim anything that contradicts them.
- **"Demo" is always said.** Delivery Empire and Tiny Airport Tycoon are free demos, and every link to them says so. Their trailers were cut from the full games, so the player adds that the demo has the first two levels.
- **Penguin Scoops' Google Play address contains "boltbots".** It is the right page. CrazyGames marks it pre-release and desktop only, so itch.io is the first button.
- **No island count for Penguin Scoops**, because its store pages give different numbers.
- **"No ads" is not claimed for any app.** Google Play labels Pip Talk and OpenPocket POS "Contains ads".
- **"Client work" is not claimed.** Google Play lists VertexAI-Chat, Diet Planner, Triploom, Vertex Ride and Pride Real Estate under App Vertices, and nothing says who they were made for. The page calls them "more things I've shipped".
- **"Open to remote"** is in the résumé's header. Change `location` in `src/content/profile.ts` when it stops being true.
- **Sohomax has no link**, because the security certificate on sohomax.co is broken and browsers show a warning. Checked in December 2026.
- **Download counts** (Milo Wellness, Gold Rates Pakistan) are the badges on their Google Play listings, checked in December 2026. Update them when the badges change.
- **Blank stacks are deliberate.** Diet Planner, Triploom, Vertex Ride and Pride Real Estate have no public evidence of their stack or of Kashif's exact part. The assistant is told to say so, and not to sum up his part across projects. Its answer to "What has he built?" is put together from these entries in `src/app/api/chat/route.ts`, not written by the model.
- **The phone number** is in the résumé PDF only. It is not printed on the page.

## Pictures and clips

| What | Source |
|---|---|
| `public/products/<game>/clip.mp4` | A few seconds of the real game, played in a browser and recorded without sound. Labelled "Real gameplay" |
| `public/products/<project>/*.webp` | Captured in the running game or site, or the project's own store screenshots |
| `public/products/marukit/menu-editor.webp` | Cropped from Marukit's own artwork to the menu editor, so its small text can be read |
| `public/products/client/` | Official Google Play listings, with alt text that says "Store artwork" (`ride` is cropped, because the full image shows a street address); `sayeagle` and `etp` come from this repo's existing PNGs |
| `public/kashif-portrait.webp` | Existing `public/kashif-portrait.png` |
| Trailers | Kashif's own videos on YouTube. Nothing loads from YouTube until a visitor presses "Watch the trailer" |
| `public/toys/` | Renders of the 3D toys. They are illustrations, not screenshots |

Left out on purpose:

- SaveNest's store images, which are drawn mock-ups that don't match the app. Only one real screen is shown. Add more captures when you have them.
- Milo's outdoor walk screenshots, because they show a real street address.
- `public/projects/florida-insurance.png` and `vertex-ai-chat.png`, which are concept illustrations, not real interfaces.
- One Triploom store image, which shows a person's email address.
