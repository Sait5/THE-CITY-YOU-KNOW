"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useCallback, useState } from "react";
import { DESTINATION, distanceKm } from "@/lib/geography";
import type { Coordinates } from "@/data/types";
import { GuessMap } from "./GuessMap";
import { PanoramaChallenge } from "./PanoramaChallenge";
import { LisbonFilm } from "./LisbonFilm";

type Stage = "challenge" | "map" | "film";

export function LisbonJourney() {
  const [stage, setStage] = useState<Stage>("challenge");
  const [timedOut, setTimedOut] = useState(false);
  const [showBonus, setShowBonus] = useState(false);
  const openMap = useCallback((reason: "early" | "timeout") => {
    setTimedOut(reason === "timeout");
    setStage("map");
  }, []);
  const confirmGuess = useCallback((guess: Coordinates | null) => {
    setShowBonus(Boolean(guess && distanceKm(guess, DESTINATION) <= 60));
    setStage("film");
  }, []);

  return <MotionConfig reducedMotion="user">
    <main className="app-shell">
      <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo({ top: 0, behavior: "instant" })}>
        <motion.div key={stage} className="stage" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .35 }}
          onAnimationComplete={definition => {
            if (typeof definition === "object" && "opacity" in definition && definition.opacity === 1) {
              const heading = document.querySelector<HTMLElement>("main h1");
              if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
            }
          }}>
          {stage === "challenge" && <PanoramaChallenge onFinish={openMap} />}
          {stage === "map" && <GuessMap onConfirm={confirmGuess} timedOut={timedOut} />}
          {stage === "film" && <LisbonFilm showBonus={showBonus} onRestart={() => { setStage("challenge"); setShowBonus(false); }} />}
        </motion.div>
      </AnimatePresence>
    </main>
  </MotionConfig>;
}

