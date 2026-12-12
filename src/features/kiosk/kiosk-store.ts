"use client";

import { create } from "zustand";

type KioskState = {
  token: string;
  resetTick: number;
  startedAt: number;
  lastActive: number;
  remember: (token: string) => void;
  touch: () => void;
  reset: () => void;
};

export const useKioskStore = create<KioskState>((set) => ({
  token: "",
  resetTick: 0,
  startedAt: Date.now(),
  lastActive: Date.now(),
  remember: (token) => set({ token, lastActive: Date.now() }),
  touch: () => set({ lastActive: Date.now() }),
  reset: () => set((state) => ({ token: "", resetTick: state.resetTick + 1, startedAt: Date.now(), lastActive: Date.now() })),
}));
