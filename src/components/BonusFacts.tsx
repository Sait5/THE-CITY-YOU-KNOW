"use client";

import { motion } from "framer-motion";

type BonusFactsProps = { facts: string[]; onContinue: () => void };

export function BonusFacts({ facts, onContinue }: BonusFactsProps) {
  return (
    <section className="bonus-screen">
      <div className="bonus-card">
        <p className="eyebrow">Точно в цель</p>
        <h1>Вы были совсем рядом</h1>
        <p className="bonus-intro">За хорошую городскую интуицию — несколько фактов перед прогулкой.</p>
        <ul>
          {facts.map((fact, index) => (
            <motion.li key={fact} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.18 }}>
              <span>0{index + 1}</span>{fact}
            </motion.li>
          ))}
        </ul>
        <button className="button button-primary" type="button" onClick={onContinue}>Исследовать город</button>
      </div>
    </section>
  );
}
