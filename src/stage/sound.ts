import { guide } from "@/content/guide";
import recorded from "@/content/guide-recorded.json"; // lines that have a file in public/voice, written by scripts/voice.mjs
import { live, sfx, useSite } from "./store";
import { createSynth } from "./synth";

const said = new Set<string>();

/** Connects the synth to the page. Returns how to switch it off. */
export function startSound(ctx: AudioContext) {
  const s = createSynth(ctx);
  s.master.gain.setTargetAtTime(1.8, ctx.currentTime, 0.7);
  sfx.play = (id) => s.play(id); sfx.note = (n) => s.note(n);
  let still = 0, voice: AudioBufferSourceNode | undefined;
  const say = async (id: string) => {
    said.add(id);
    const b = await fetch(`/voice/${id}.mp3`).then((r) => r.arrayBuffer()).then((a) => ctx.decodeAudioData(a)).catch(() => null);
    if (!b || ctx.state === "closed" || useSite.getState().at !== id) return; // they have already moved on
    voice?.stop(); voice = s.speak(b);
    useSite.setState({ toast: id });
  };
  const timer = setInterval(() => {
    s.tick(ctx.currentTime, live.mood, live.speed);
    const { at } = useSite.getState();
    still = Math.abs(live.speed) < 0.3 ? still + 1 : 0;
    if (still === 12 && (recorded as string[]).includes(at) && !said.has(at) && guide[at]) void say(at); // stopped for about 0.7 s
  }, 60);
  const hide = () => void (document.hidden ? ctx.suspend() : ctx.resume());
  document.addEventListener("visibilitychange", hide);
  return () => {
    clearInterval(timer); document.removeEventListener("visibilitychange", hide); sfx.play = sfx.note = () => {};
    s.master.gain.cancelScheduledValues(ctx.currentTime); s.master.gain.setTargetAtTime(0, ctx.currentTime, 0.08); setTimeout(() => void ctx.close(), 400);
  };
}
