"use client";

import { Suspense, useState } from "react";
import { Scene } from "./Scene";
import { Interface } from "./Interface";
import { LoadingScreen } from "./LoadingScreen";

export function ChristmasExperience() {
  const [error] = useState<string | null>(null);
  return (
    <main className="experience">
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
      <LoadingScreen />
      <div className="vignette" />
      <header className="topbar">
        <p className="eyebrow">Uma pequena celebração</p>
        <h1>Magia de Natal</h1>
        <p className="subtitle">Que a beleza desta época ilumine cada coração.</p>
      </header>
      <Interface />
      {error && <div className="error" role="alert">Não foi possível iniciar a árvore 3D: {error}</div>}
    </main>
  );
}
