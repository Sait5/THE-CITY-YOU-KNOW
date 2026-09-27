"use client";

import { motion } from "framer-motion";
import { useEffect } from "react";
import { CinematicMedia } from "./CinematicMedia";
import { EuropeMap } from "./EuropeMap";
import { LISBON } from "@/data/lisbon";

type FlightTransitionProps = { onComplete: () => void; reducedMotion: boolean };

export function FlightTransition({ onComplete, reducedMotion }: FlightTransitionProps) {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, reducedMotion ? 500 : 4200);
    return () => window.clearTimeout(timer);
  }, [onComplete, reducedMotion]);

  return (
    <section className="flight" aria-label="Переход к Лиссабону" aria-live="polite">
      <CinematicMedia scene="arrival" loop={false} />
      <motion.div className="flight-map" style={{ transformOrigin: `${LISBON.mapPosition.x}% ${LISBON.mapPosition.y}%` }} animate={reducedMotion ? { opacity: 0 } : { scale: [1, 1.3, 8], x: ["0%", "0%", `${50 - LISBON.mapPosition.x}%`], y: ["0%", "0%", `${50 - LISBON.mapPosition.y}%`], rotateX: [0, 12, 0], opacity: [1, 1, 0] }} transition={{ duration: reducedMotion ? 0 : 3.8, ease: "easeInOut" }}>
        <EuropeMap />
        <span className="map-pin map-pin-correct" style={{ left: `${LISBON.mapPosition.x}%`, top: `${LISBON.mapPosition.y}%` }}><i /><b>Лиссабон</b></span>
      </motion.div>
      <button className="flight-skip pause-button" type="button" onClick={onComplete}>Пропустить перелёт ↗</button>
      <motion.div className="flight-line" initial={{ width: 0 }} animate={{ width: reducedMotion ? "42%" : ["0%", "62%"] }} transition={{ duration: reducedMotion ? 0.2 : 1.8 }} />
      <motion.div className="flight-city" initial={{ opacity: 0 }} animate={{ opacity: reducedMotion ? 1 : [0, 0, 1] }} transition={{ duration: 2.7 }}>
        <span>38.72° N · 9.14° W</span>
        <h1>Лиссабон</h1>
        <p>Приземляемся у реки Тежу…</p>
      </motion.div>
    </section>
  );
}
