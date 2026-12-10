import React, { useState, useRef, useEffect, useCallback } from "react";
import gsap from "gsap";
import { playSound } from "../../utils/playSound";
import mouseClickSound from "../../assets/sons/mouse-click.mp3";
import "./DiceRoll.scss";

// Durée du suspense pendant lequel les faces défilent aléatoirement
const ROLL_DURATION = 900; // ms
const FACE_CYCLE_INTERVAL = 80; // ms entre chaque changement de face

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ============================================================
// DiceRoll — lancer de dés avec feedback visuel et sonore
// ------------------------------------------------------------
// - Au clic : son de clic + les faces défilent aléatoirement
//   pendant ~900 ms (suspense), dés animés en rotation GSAP.
// - À l'arrêt : rebond d'atterrissage sur les faces finales,
//   puis onResult(total) est appelé.
// - Cleanup complet des timers/tweens au démontage.
// - Respecte prefers-reduced-motion (résultat immédiat).
// ============================================================
const DiceRoll = ({ numberOfDice = 2, onResult, disabled = false }) => {
  const [diceResults, setDiceResults] = useState(Array(numberOfDice).fill(1));
  const [rolling, setRolling] = useState(false);
  const diceRefs = useRef([]);
  const timersRef = useRef([]);

  // Réinitialise l'affichage si le nombre de dés change
  useEffect(() => {
    setDiceResults(Array(numberOfDice).fill(1));
  }, [numberOfDice]);

  // Nettoyage des timers et des tweens GSAP au démontage
  useEffect(() => {
    const timers = timersRef.current;
    const diceEls = diceRefs.current;
    return () => {
      timers.forEach((t) => {
        clearTimeout(t);
        clearInterval(t);
      });
      diceEls.forEach((el) => el && gsap.killTweensOf(el));
    };
  }, []);

  const rollDice = useCallback(() => {
    if (rolling || disabled) return;
    setRolling(true);
    playSound(mouseClickSound, 0.4);

    const results = Array.from(
      { length: numberOfDice },
      () => Math.floor(Math.random() * 6) + 1
    );
    const total = results.reduce((sum, val) => sum + val, 0);

    const finish = () => {
      setDiceResults(results);
      setRolling(false);
      if (onResult) onResult(total);
    };

    // Accessibilité : résultat immédiat sans animation
    if (prefersReducedMotion()) {
      finish();
      return;
    }

    // Suspense : les faces défilent aléatoirement pendant le lancer
    const cycle = setInterval(() => {
      setDiceResults(
        Array.from(
          { length: numberOfDice },
          () => Math.floor(Math.random() * 6) + 1
        )
      );
    }, FACE_CYCLE_INTERVAL);
    timersRef.current.push(cycle);

    // Animation des dés : rotation pendant le défilement,
    // décalée par dé pour un rendu plus vivant
    diceRefs.current.forEach((el, i) => {
      if (!el) return;
      gsap.fromTo(
        el,
        { rotate: 0, scale: 1 },
        {
          rotate: "+=360",
          scale: 1.15,
          duration: ROLL_DURATION / 1000,
          ease: "power2.inOut",
          delay: i * 0.08,
        }
      );
    });

    const settleTimer = setTimeout(() => {
      clearInterval(cycle);
      finish();
      // Rebond d'atterrissage sur les faces finales
      diceRefs.current.forEach((el, i) => {
        if (!el) return;
        gsap.fromTo(
          el,
          { y: -14, scale: 1.15 },
          {
            y: 0,
            scale: 1,
            duration: 0.45,
            ease: "bounce.out",
            delay: i * 0.08,
          }
        );
      });
    }, ROLL_DURATION);
    timersRef.current.push(settleTimer);
  }, [rolling, disabled, numberOfDice, onResult]);

  return (
    <div className={`dice-roll${rolling ? " rolling" : ""}`}>
      <button
        className="roll-button"
        onClick={rollDice}
        disabled={rolling || disabled}
        aria-label={rolling ? "Lancer de dés en cours" : "Lancer les dés"}
      >
        {rolling ? "Lancer en cours..." : "Lancer les dés"}
      </button>

      <div className="dice-result" role="status" aria-live="polite">
        <p>{rolling ? "Les dés roulent..." : "Résultat :"}</p>
        <div className="dice-images">
          {diceResults.map((result, index) => (
            <img
              key={index}
              ref={(el) => {
                diceRefs.current[index] = el;
              }}
              src={`/images/face${result}.png`}
              alt={`Dé face ${result}`}
              className="dice-image"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default DiceRoll;
