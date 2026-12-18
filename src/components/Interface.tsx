"use client";

import { useState } from "react";
import { CircleHelp, Sparkles, X } from "lucide-react";
import { AudioControl } from "./AudioControl";
import { useExperienceStore } from "@/store/useExperienceStore";

function LeftMouseIcon() {
  return <svg className="mouse-tutorial-icon" viewBox="0 0 48 54" aria-hidden="true"><path className="mouse-body" d="M24 3.5c-9.3 0-15 6.7-15 16v14c0 10.1 6.2 17 15 17s15-6.9 15-17v-14c0-9.3-5.7-16-15-16Z" /><path className="active-zone" d="M24 4.5c8.6 0 13.8 6.2 13.8 15.1v.8H24V4.5Z" /><path className="mouse-line" d="M24 4v14.5" /><path className="motion" d="M4 27h-2m2 0-3-3m3 3-3 3M44 27h2m-2 0 3-3m-3 3 3 3" /></svg>;
}

function RightMouseIcon() {
  return <svg className="mouse-tutorial-icon" viewBox="0 0 48 54" aria-hidden="true"><path className="mouse-body" d="M24 3.5c-9.3 0-15 6.7-15 16v14c0 10.1 6.2 17 15 17s15-6.9 15-17v-14c0-9.3-5.7-16-15-16Z" /><path className="mouse-line" d="M24 4v14.5" /><rect x="21.5" y="9" width="5" height="9" rx="2.5" className="active-wheel" /><path className="motion" d="m6 15 3-3 3 3M9 12v8m27 19-3 3-3-3m3 3v-8" /></svg>;
}

function WheelMouseIcon() {
  return <svg className="mouse-tutorial-icon" viewBox="0 0 48 54" aria-hidden="true"><path className="mouse-body" d="M24 3.5c-9.3 0-15 6.7-15 16v14c0 10.1 6.2 17 15 17s15-6.9 15-17v-14c0-9.3-5.7-16-15-16Z" /><path className="active-zone" d="M24 4.5c-8.6 0-13.8 6.2-13.8 15.1v.8H24V4.5Z" /><path className="mouse-line" d="M24 4v14.5" /><path className="motion" d="M3 13 1.5 8m1.5 5 5-1.5M45 13l1.5-5M45 13l-5-1.5" /></svg>;
}

export function Interface() {
  const [tutorialOpen, setTutorialOpen] = useState(true);
  const snow = useExperienceStore((state) => state.snowEnabled);
  const leds = useExperienceStore((state) => state.lightsEnabled);
  const rotate = useExperienceStore((state) => state.rotateEnabled);
  const setSnow = useExperienceStore((state) => state.setSnowEnabled);
  const setLeds = useExperienceStore((state) => state.setLightsEnabled);
  const setRotate = useExperienceStore((state) => state.setRotateEnabled);
  const hoveredPerson = useExperienceStore((state) => state.hoveredPerson);

  return (
    <>
      {hoveredPerson && <div className="person-tooltip" role="tooltip" style={{ left: hoveredPerson.x, top: hoveredPerson.y }}><span className="person-tooltip-icon"><Sparkles size={16} strokeWidth={1.8} /></span><span><small>ENFEITE ESPECIAL</small><strong>{hoveredPerson.name.replace(/([a-z])([A-Z])/g, "$1 $2")}</strong></span></div>}
      {tutorialOpen ? (
        <aside className="tutorial panel">
          <div className="tutorial-head">
            <div><p className="tutorial-kicker">GUIA RÁPIDO</p><h2>Explore a árvore</h2></div>
            <button className="icon-button" onClick={() => setTutorialOpen(false)} aria-label="Fechar tutorial"><X size={22} strokeWidth={1.7} /></button>
          </div>
          <div className="tutorial-item"><span><WheelMouseIcon /></span><div><strong>Botão esquerdo + arrastar</strong>Gira a câmera ao redor da árvore.</div></div>
          <div className="tutorial-item"><span><LeftMouseIcon /></span><div><strong>Botão direito + arrastar</strong>Move a câmera pelo cenário, sem girar.</div></div>
          <div className="tutorial-item"><span><RightMouseIcon /></span><div><strong>Roda do mouse</strong>Aproxima e afasta a visualização.</div></div>
          <p className="tutorial-footer">Dica: o giro automático pausa enquanto você controla a câmera.</p>
        </aside>
      ) : <button className="icon-button reopen" onClick={() => setTutorialOpen(true)} aria-label="Mostrar tutorial"><CircleHelp size={22} strokeWidth={1.7} /></button>}
      <div className="bottom-ui">
        <div className="controls panel">
          <button className="control" type="button" aria-pressed={snow} onClick={() => setSnow(!snow)}>Neve: {snow ? "ligada" : "desligada"}</button>
          <button className="control" type="button" aria-pressed={rotate} onClick={() => setRotate(!rotate)}>Giro automático: {rotate ? "ligado" : "desligado"}</button>
          <button className="control" type="button" aria-pressed={leds} onClick={() => setLeds(!leds)}>LEDs: {leds ? "acesos" : "apagados"}</button>
          <AudioControl />
        </div>
      </div>
    </>
  );
}
