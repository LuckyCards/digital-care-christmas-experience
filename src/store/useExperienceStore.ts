import { create } from "zustand";

type ExperienceState = {
  snowEnabled: boolean;
  lightsEnabled: boolean;
  rotateEnabled: boolean;
  musicMuted: boolean;
  volume: number;
  hoveredPerson: { name: string; x: number; y: number } | null;
  setSnowEnabled: (value: boolean) => void;
  setLightsEnabled: (value: boolean) => void;
  setRotateEnabled: (value: boolean) => void;
  setMusicMuted: (value: boolean) => void;
  setVolume: (value: number) => void;
  setHoveredPerson: (value: { name: string; x: number; y: number } | null) => void;
};

export const useExperienceStore = create<ExperienceState>((set) => ({
  snowEnabled: true,
  lightsEnabled: true,
  rotateEnabled: true,
  musicMuted: true,
  // Normalized slider value; 100% maps to the audio element's 10% maximum.
  volume: 0.4,
  hoveredPerson: null,
  setSnowEnabled: (snowEnabled) => set({ snowEnabled }),
  setLightsEnabled: (lightsEnabled) => set({ lightsEnabled }),
  setRotateEnabled: (rotateEnabled) => set({ rotateEnabled }),
  setMusicMuted: (musicMuted) => set({ musicMuted }),
  setVolume: (volume) => set({ volume: Math.max(0, Math.min(1, volume)) }),
  setHoveredPerson: (hoveredPerson) => set({ hoveredPerson }),
}));
