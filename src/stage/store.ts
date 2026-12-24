import { create } from "zustand";
import { persist } from "zustand/middleware";

type Site = {
  /** The live 3D has replaced the pictures. */ ready: boolean;
  /** This device keeps the pictures. */ failed: boolean;
  /** Id of the section being read. */ at: string;
  /** Where the simulated agent has got to, -1 before it runs. */ agentStep: number;
  toast: string | null;
};
export const useSite = create<Site>(() => ({ ready: false, failed: false, at: "top", agentStep: -1, toast: null }));

/** null until the visitor has chosen. Remembered on this device only. */
export const useSound = create<{ on: boolean | null }>()(persist(() => ({ on: null as boolean | null }), { name: "kashif-sound", skipHydration: true }));

/** Per-frame values, outside React on purpose: scrolling writes them and sound reads them. `mood` picks a place's own background (see synth.ts). */
export const live = { mood: 0, speed: 0 };
/** One-off sounds. They do nothing until sound is on (see sound.ts). */
export const sfx = { play: (_id: string) => {}, note: (_n: number) => {} };
export const prefersStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
