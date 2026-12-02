import { create } from "zustand";

/** Is the live socket open? While it is, the screens poll rarely (the server pushes the news); when it is not, as before. */
export const useChatLive = create<{ connected: boolean; set: (connected: boolean) => void }>(
  (set) => ({ connected: false, set: (connected) => set({ connected }) }),
);
