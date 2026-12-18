"use client";

import { useEffect, useRef } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useExperienceStore } from "@/store/useExperienceStore";

const MAX_AUDIO_VOLUME = 0.1;

export function AudioControl() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const muted = useExperienceStore((state) => state.musicMuted);
  const volume = useExperienceStore((state) => state.volume);
  const setMuted = useExperienceStore((state) => state.setMusicMuted);
  const setVolume = useExperienceStore((state) => state.setVolume);

  useEffect(() => { if (audio.current) audio.current.volume = volume * MAX_AUDIO_VOLUME; }, [volume]);

  useEffect(() => {
    let started = false;
    const startOnFirstInteraction = () => {
      if (started || !audio.current) return;
      audio.current.volume = volume * MAX_AUDIO_VOLUME;
      audio.current.muted = false;
      audio.current.play().then(() => {
        started = true;
        setMuted(false);
        window.removeEventListener("pointerdown", startOnFirstInteraction);
      }).catch(() => audio.current?.pause());
    };
    window.addEventListener("pointerdown", startOnFirstInteraction, { passive: true });
    return () => window.removeEventListener("pointerdown", startOnFirstInteraction);
  }, [setMuted, volume]);

  const toggle = async () => {
    if (!audio.current) return;
    if (audio.current.paused) {
      audio.current.volume = volume * MAX_AUDIO_VOLUME;
      await audio.current.play();
      setMuted(false);
    } else {
      audio.current.muted = !audio.current.muted;
      setMuted(audio.current.muted);
    }
  };

  return (
    <div className="volume">
      <label htmlFor="volume">Volume</label>
      <input id="volume" type="range" min="0" max="100" value={Math.round(volume * 100)} onChange={(event) => setVolume(Number(event.target.value) / 100)} />
      <span>{Math.round(volume * 100)}%</span>
      <button className="control audio-toggle" type="button" aria-label={muted ? "Ativar música" : "Mutar música"} title={muted ? "Ativar música" : "Mutar música"} aria-pressed={!muted} onClick={toggle}>{muted ? <VolumeX size={19} strokeWidth={1.8} /> : <Volume2 size={19} strokeWidth={1.8} />}</button>
      <audio ref={audio} src="/assets/musica_natalina_original.wav" loop preload="none" />
    </div>
  );
}
