// Records the guide's lines (src/content/guide.ts) with ElevenLabs into public/voice. Run once, and again when a line changes.
//   npm run voice               every line, about 410 characters of your ElevenLabs quota
//   npm run voice -- top work   only these
// Needs ELEVENLABS_API_KEY in .env.local. ELEVENLABS_VOICE_ID picks another voice.
import fs from "node:fs";
import { guide } from "../src/content/guide.ts";

try { process.loadEnvFile(".env.local"); } catch { /* the key may be set in the terminal instead */ }
const { ELEVENLABS_API_KEY: key, ELEVENLABS_VOICE_ID: voice = "JBFqnCBsd6RMkjVDRZzb" } = process.env;
if (!key) { console.error("Add ELEVENLABS_API_KEY=... to .env.local first. You can make a key at https://elevenlabs.io/app/settings/api-keys"); process.exit(1); }

const list = "src/content/guide-recorded.json", wanted = process.argv.slice(2), ids = wanted.length ? wanted : Object.keys(guide);
fs.mkdirSync("public/voice", { recursive: true });
for (const id of ids) {
  if (!guide[id]) { console.error(`No line called "${id}". There is: ${Object.keys(guide).join(", ")}`); process.exit(1); }
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_64`, {
    method: "POST", headers: { "xi-api-key": key, "Content-Type": "application/json" }, body: JSON.stringify({ text: guide[id], model_id: "eleven_multilingual_v2" }),
  });
  if (!r.ok) { console.error(`${id}: ElevenLabs answered ${r.status}. ${(await r.text()).slice(0, 300)}`); process.exit(1); }
  fs.writeFileSync(`public/voice/${id}.mp3`, Buffer.from(await r.arrayBuffer()));
  // Listed as soon as it exists, so a run that stops halfway still counts.
  fs.writeFileSync(list, JSON.stringify([...new Set([...JSON.parse(fs.readFileSync(list, "utf8")), id])]) + "\n");
  console.log(`ok    ${id}`);
}
