/**
 * Every sound on the site, made in the browser from oscillators and noise: no audio files, so nothing to download or license.
 * No imports on purpose, so scripts can render it to a file and measure it.
 */
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
/** I, vi, IV, V, as semitones above the key. */
const CHORDS = [[0, 7, 11, 16], [-3, 4, 7, 12], [-7, 5, 9, 12], [-5, 2, 7, 14]];
/** Seven moods, each with its own key and its own background: 0 and 1 morning birds, 2 a shop till, 3 gears, 4 wind, 5 a conveyor, 6 the sea at night. */
const KEYS = [0, 0, 5, -2, 3, -2, -7];
const STEP = 60 / 84 / 2;
/** Keherwa, the eight-beat cycle under most Karachi street music: Dha Ge Na Ti, Na Ka Dhi Na. */
const BEAT = ["bn", "b", "n", "t", "n", "t", "bn", "n"];
const hz = (semis: number) => 146.83 * 2 ** (semis / 12); // from D3

export function createSynth(ctx: BaseAudioContext) {
  const gain = (v: number, to: AudioNode) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.connect(ctx.destination);
  const master = gain(0, comp), bed = gain(1, master), fx = gain(1, master), drums = gain(0, bed);

  const white = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), w = white.getChannelData(0);
  for (let i = 0; i < w.length; i++) w[i] = Math.random() * 2 - 1;
  const room = ctx.createConvolver(), tail = ctx.createBuffer(2, ctx.sampleRate * 2.4, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = tail.getChannelData(c); let low = 0; for (let i = 0; i < d.length; i++) { low += (Math.random() * 2 - 1 - low) * 0.35; d[i] = low * (1 - i / d.length) ** 3.2; } }
  room.buffer = tail; const wet = gain(0.5, bed); room.connect(wet);

  type Opt = { v: number; a?: number; d: number; to?: number; type?: OscillatorType; out?: AudioNode; rev?: number };
  const shape = (g: GainNode, t: number, { v, a = 0.004, d }: Opt) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(1e-4, t + a + d); };
  /** One note: pitch `f`, gliding to `to`. */
  const tone = (f: number, t: number, o: Opt) => {
    const s = ctx.createOscillator(), g = gain(0, o.out ?? fx); s.type = o.type ?? "sine"; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.a ?? 0) + o.d);
    shape(g, t, o); s.connect(g); if (o.rev) g.connect(gain(o.rev, room)); s.start(t); s.stop(t + (o.a ?? 0.004) + o.d + 0.05); return s;
  };
  /** One burst of filtered noise. */
  const hiss = (t: number, f: number, o: Opt & { q?: number; kind?: BiquadFilterType }) => {
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = gain(0, o.out ?? fx); s.buffer = white; s.loop = true; b.type = o.kind ?? "bandpass"; b.Q.value = o.q ?? 1;
    b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + (o.a ?? 0) + o.d);
    shape(g, t, o); s.connect(b).connect(g); s.start(t, Math.random() * 2); s.stop(t + (o.a ?? 0.004) + o.d + 0.05);
  };
  const pluck = (semis: number, t: number, v: number, out: AudioNode = bed) => { tone(hz(semis), t, { v, d: 1.1, out, rev: 0.5 }); tone(hz(semis) * 5.4, t, { v: v * 0.14, d: 0.07, out }); tone(hz(semis) * 2, t, { v: v * 0.2, d: 0.4, out }); };

  /** Sounds that never stop, each faded up at its own place. */
  const drone = (kind: BiquadFilterType, f: number, q: number, swell?: [number, number]) => {
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = gain(0, bed), breath = gain(swell ? 1 - swell[1] : 1, g); s.buffer = white; s.loop = true; b.type = kind; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(breath); s.start();
    if (swell) { const l = ctx.createOscillator(); l.frequency.value = swell[0]; l.connect(gain(swell[1], breath.gain as unknown as AudioNode)); l.start(); }
    return g;
  };
  const sea = drone("lowpass", 520, 0.4, [0.11, 0.55]), surf = drone("bandpass", 1900, 0.5, [0.083, 0.7]), wind = drone("bandpass", 380, 0.8, [0.07, 0.6]), belt = drone("lowpass", 170, 1);
  const motor = ctx.createOscillator(), putt = ctx.createOscillator(), muffle = ctx.createBiquadFilter(), engine = gain(0, bed), chop = gain(0.5, engine);
  motor.type = "sawtooth"; motor.frequency.value = 52; putt.type = "square"; putt.frequency.value = 13; muffle.type = "lowpass"; muffle.frequency.value = 260;
  motor.connect(muffle).connect(chop); putt.connect(gain(0.5, chop.gain as unknown as AudioNode)); motor.start(); putt.start();

  let next = -1, n = 0, key = 0, tour = 0;
  const near = (i: number) => Math.max(0, 1 - Math.abs(tour - i) * 1.5), chance = (p: number) => Math.random() < p, pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
  const beat = (t0: number) => {
    const i = n % 8, bar = Math.floor(n / 8), chord = CHORDS[Math.floor(bar / 2) % 4], night = near(6), t = t0 + (i % 2 ? STEP * 0.12 : 0);
    if (n % 16 === 0) {
      key = KEYS[Math.round(tour)];
      for (const c of chord) for (const cents of [-4, 5]) { const s = tone(hz(key + c), t0, { v: 0.013, a: 1.6, d: STEP * 16 + 1.2, type: "triangle", out: bed, rev: 0.35 }); s.detune.value = cents; }
    }
    if (i === 0 || (i === 5 && chance(0.4))) tone(hz(key + chord[0] - 12), t, { v: 0.085, a: 0.012, d: 1.3, out: bed });
    if (chance(i % 2 ? 0.26 : 0.52)) pluck(key + 12 + (chance(0.55) ? pick(chord) : pick(SCALE)), t, 0.03 + Math.random() * 0.03);
    const hit = BEAT[i];
    if (hit.includes("b")) tone(108, t, { v: 0.2, to: 74, d: 0.24, out: drums });
    if (hit.includes("n")) { tone(392, t, { v: 0.05, d: 0.13, out: drums }); tone(588, t, { v: 0.022, d: 0.08, out: drums }); }
    if (hit.includes("t")) hiss(t, 2600, { v: 0.045, d: 0.035, q: 1.4, out: drums });
    // Small things that only happen where they belong.
    const day = Math.max(near(0), near(1), near(2) * 0.6, near(4));
    if (day > 0.2 && chance(0.05)) for (let k = 0, f = 2700 + Math.random() * 1200; k < 2 + Math.random() * 3; k++) tone(f, t + k * 0.13, { v: 0.011 * day, a: 0.015, d: 0.07, to: f * (1.15 + Math.random() * 0.25), out: bed, rev: 0.8 });
    if (near(2) > 0.3 && chance(0.02)) { tone(1568, t, { v: 0.022, d: 0.5, out: bed, rev: 0.4 }); tone(2093, t + 0.09, { v: 0.022, d: 0.7, out: bed, rev: 0.4 }); } // a till
    if (near(3) > 0.2) { hiss(t, i % 2 ? 3400 : 2300, { v: 0.03 * near(3), d: 0.022, q: 5, out: bed }); if (chance(0.09)) tone(420 + Math.random() * 500, t, { v: 0.02 * near(3), to: 1300, d: 0.09, out: bed, rev: 0.5 }); } // gears and bubbles
    if (near(5) > 0.2 && i % 4 === 0) { hiss(t, 240, { v: 0.12 * near(5), d: 0.09, q: 1.2, out: bed }); hiss(t + 0.09, 900, { v: 0.018 * near(5), d: 0.05, out: bed }); } // rollers on the conveyor
    if (night > 0.5 && i === 4 && chance(0.12)) tone(hz(key + 24), t, { v: 0.018, a: 0.02, d: 2.2, out: bed, rev: 1 }); // a buoy bell
    n++;
  };

  /** What a toy says when it is clicked. Each project names one in src/content/products.ts. */
  const effects: Record<string, (t: number) => void> = {
    horn: (t) => { for (const at of [0, 0.19]) for (const f of [415, 523]) tone(f, t + at, { v: 0.07, a: 0.01, d: 0.13, type: "square", rev: 0.2 }); },
    hum: (t) => { tone(430, t, { v: 0.11, a: 0.1, d: 0.16, to: 640, type: "triangle" }); tone(640, t + 0.2, { v: 0.12, a: 0.03, d: 0.42, to: 380, type: "triangle", rev: 0.2 }); },
    steam: (t) => { hiss(t, 700, { v: 0.09, a: 0.5, d: 1.2, to: 2300, q: 0.7 }); tone(1750, t + 0.5, { v: 0.018, a: 0.4, d: 0.9, to: 1980, rev: 0.3 }); },
    clack: (t) => { hiss(t, 2400, { v: 0.4, d: 0.025, q: 0.6 }); tone(760, t, { v: 0.16, d: 0.06, to: 420 }); hiss(t + 0.35, 950, { v: 0.09, a: 0.5, d: 1.3, q: 0.8 }); },
    whoosh: (t) => { hiss(t, 320, { v: 0.16, a: 0.35, d: 0.5, to: 1900, q: 1.6 }); hiss(t + 0.8, 1700, { v: 0.12, a: 0.2, d: 0.6, to: 300, q: 1.6 }); },
    ship: (t) => { for (const f of [98, 147]) tone(f, t, { v: 0.16, a: 0.25, d: 1.9, type: "triangle", rev: 0.5 }); },
    till: (t) => { tone(1568, t, { v: 0.07, d: 0.5, rev: 0.4 }); tone(2093, t + 0.09, { v: 0.07, d: 0.8, rev: 0.4 }); },
    spring: (t) => { tone(180, t, { v: 0.16, d: 0.35, to: 620, type: "triangle", rev: 0.2 }); tone(620, t + 0.12, { v: 0.06, d: 0.3, to: 380, type: "triangle" }); },
  };

  return {
    master,
    /** Call often. Books the next notes and fades each place's own sounds with the journey. */
    tick(now: number, at: number, speed: number) {
      tour = at;
      const go = Math.min(1, Math.abs(speed) / 12), to = (g: AudioParam, v: number, s = 0.35) => g.setTargetAtTime(v, now, s);
      if (next < now) next = now + 0.05;
      while (next < now + 0.3) { beat(next); next += STEP; }
      to(drums.gain, (0.3 + go * 0.7) * (1 - near(6) * 0.85)); // the drums come up when the rickshaw drives
      to(engine.gain, go * 0.05, 0.12); to(motor.frequency, 48 + go * 34, 0.15); to(putt.frequency, 11 + go * 9, 0.15);
      to(sea.gain, near(6) * 0.2 + near(0) * 0.02); to(surf.gain, near(6) * 0.03); to(wind.gain, near(4) * 0.07 + near(0) * 0.025); to(belt.gain, near(5) * 0.14 + near(3) * 0.07);
    },
    play(id: string, t = ctx.currentTime + 0.01) { effects[id]?.(t); },
    /** A part of a toy clicks into place: the `n`th one, so a build climbs the scale. */
    note(n: number, t = ctx.currentTime + 0.01) { hiss(t, 1500, { v: 0.05, d: 0.02 }); pluck(key + 12 + SCALE[(n - 1) % SCALE.length] + 12 * Math.floor((n - 1) / SCALE.length % 2), t, 0.075, fx); },
    /** Plays a recording and turns the music down under it. */
    speak(b: AudioBuffer, t = ctx.currentTime) {
      const s = ctx.createBufferSource(); s.buffer = b; s.connect(gain(1.1, master)); s.start(t + 0.3);
      bed.gain.setTargetAtTime(0.35, t, 0.15); bed.gain.setTargetAtTime(1, t + 0.3 + b.duration, 0.6);
      return s;
    },
  };
}
