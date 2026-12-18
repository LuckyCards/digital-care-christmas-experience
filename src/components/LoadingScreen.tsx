"use client";

import { useProgress } from "@react-three/drei";
import { useEffect, useState } from "react";

export function LoadingScreen() {
  const { active, loaded, total, item } = useProgress();
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const [trackedTotal, setTrackedTotal] = useState(0);
  const percentage = trackedTotal > 0 ? Math.min(100, Math.round((loaded / trackedTotal) * 100)) : 0;

  useEffect(() => {
    if (total > trackedTotal) setTrackedTotal(total);
  }, [total, trackedTotal]);

  useEffect(() => {
    if (!active && trackedTotal > 0 && loaded >= trackedTotal) {
      setFading(true);
      const timer = window.setTimeout(() => setVisible(false), 650);
      return () => window.clearTimeout(timer);
    }
    setVisible(true);
    setFading(false);
  }, [active, loaded, trackedTotal]);

  if (!visible) return null;
  

  return (
    <div className={`loading-screen${fading ? " is-fading" : ""}`} role="status" aria-live="polite">
      <div className="loading-card">
        <div className="loading-kicker">DIGITAL CARE 2 YOU 2026</div>
        <h2>Preparando a magia</h2>
        <p>{percentage < 100 ? "Carregando a árvore, o céu e as luzes..." : "Tudo pronto."}</p>
        <div className="loading-progress" aria-label={`Carregamento ${percentage}%`}>
          <span style={{ width: `${percentage}%` }} />
        </div>
        <div className="loading-meta"><strong>{percentage}%</strong><span>{trackedTotal > 0 ? `${Math.min(loaded, trackedTotal)} de ${trackedTotal} itens` : "Contando itens..."}</span></div>
        <div className="loading-item">{item || "Preparando a cena"}</div>
      </div>
    </div>
  );
}
