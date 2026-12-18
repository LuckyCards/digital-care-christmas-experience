import { create } from "zustand";

type ExperienceState = {
  snowEnabled: boolean;
  lightsEnabled: boolean;
  rotateEnabled: boolean;
  musicMuted: boolean;
  volume: number;
  setSnowEnabled: (value: boolean) => void;
  setLightsEnabled: (value: boolean) => void;
  setRotateEnabled: (value: boolean) => void;
  setMusicMuted: (value: boolean) => void;
  setVolume: (value: number) => void;
};

export const useExperienceStore = create<ExperienceState>((set) => ({
  snowEnabled: true,
  lightsEnabled: true,
  rotateEnabled: true,
  musicMuted: true,
  volume: 0.04,
  setSnowEnabled: (snowEnabled) => set({ snowEnabled }),
  setLightsEnabled: (lightsEnabled) => set({ lightsEnabled }),
  setRotateEnabled: (rotateEnabled) => set({ rotateEnabled }),
  setMusicMuted: (musicMuted) => set({ musicMuted }),
  setVolume: (volume) => set({ volume }),
}));
