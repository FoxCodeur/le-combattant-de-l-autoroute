import React, { useEffect, useRef, useState } from "react";
import "./ChapterLoadingScreen.scss";

/**
 * Page de chargement dédiée aux chapitres de combat.
 * Affiche l'image correspondant au type de combat, une barre de chargement
 * avec pourcentage, puis appelle `onComplete` une fois terminée.
 * Pas de son.
 */
const COMBAT_IMAGES = {
  tir: "/images/loading-combat-arme-à-feu.webp",
  motorisé: "/images/loading-combat-vehicule.png",
  "corps-à-corps": "/images/loading-combat-rapproché.webp",
};

const ChapterLoadingScreen = ({ combatType, duration = 1800, onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isDisintegrating, setIsDisintegrating] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const announceRef = useRef(null);
  const onCompleteRef = useRef(onComplete);
  const finalTimersRef = useRef([]);
  const sequenceStartedRef = useRef(false);
  onCompleteRef.current = onComplete;
  const imageSrc = COMBAT_IMAGES[combatType] || null;

  // Animation de progression 0 -> 100 % sur `duration` ms
  useEffect(() => {
    const start = Date.now();
    let rafId;

    const tick = () => {
      const elapsed = Date.now() - start;
      const p = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(p);
      if (p < 100) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [duration]);

  // Séquence finale après 100 % (6 temps) :
  //  1. l'image s'efface presque complètement (~0,35 s), écran quasi noir
  //  2. le texte surgit avec un impact (dès ~0,35 s, ~0,25 s)
  //  3. le texte tient ~1 s (le temps de le lire)
  //  4. les lettres vibrent légèrement (~0,45 s)
  //  5. le texte se désagrège (~0,9 s)
  //  6. tout l'écran fond vers le chapitre (~0,3 s), puis onComplete
  useEffect(() => {
    if (progress < 100 || sequenceStartedRef.current) return;
    sequenceStartedRef.current = true;
    const timers = finalTimersRef.current;
    timers.push(setTimeout(() => setIsShaking(true), 1450));
    timers.push(setTimeout(() => setIsDisintegrating(true), 1900));
    timers.push(setTimeout(() => setIsLeaving(true), 2900));
    timers.push(setTimeout(() => onCompleteRef.current?.(), 3200));
  }, [progress]);

  useEffect(() => {
    const timers = finalTimersRef.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  if (!imageSrc) return null;

  const isFinishing = progress >= 75;
  const isDone = progress >= 100;

  return (
    <div
      className={`chapter-loading-screen${isFinishing ? " is-finishing" : ""}${isDone ? " is-done" : ""}${isShaking ? " is-shaking" : ""}${isDisintegrating ? " is-disintegrating" : ""}${isLeaving ? " is-leaving" : ""}`}
      role="status"
      aria-live="polite"
    >
      <div className="chapter-loading-screen__stage">
        <img
          src={imageSrc}
          alt="Image de chargement du combat"
          className="chapter-loading-screen__image"
          width={600}
          height={300}
          loading="eager"
          decoding="async"
        />
        <p
          ref={announceRef}
          className="chapter-loading-screen__announce"
          aria-hidden={!isDone}
        >
          {"QUE LE COMBAT COMMENCE\u00A0!".split("").map((char, i) => (
            <span
              key={i}
              className={`chapter-loading-screen__announce-char${i >= 7 && i <= 12 ? " chapter-loading-screen__announce-word" : ""}`}
              style={{
                "--d": `${i * 35}ms`,
                "--dx": `${((i * 37) % 21) - 10}px`,
                "--dy": `${-12 - ((i * 53) % 42)}px`,
                "--r": `${((i * 29) % 21) - 10}deg`,
              }}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
        </p>
      </div>

      <div className="chapter-loading-screen__progress">
        <div
          className="chapter-loading-screen__bar"
          style={{
            width: `${progress}%`,
            backgroundColor: `hsl(${46 - progress * 0.46} 100% ${52 - progress * 0.07}%)`,
            boxShadow: `0 0 12px hsl(${46 - progress * 0.46} 100% 50% / 0.6)`,
          }}
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        />
        <span className="chapter-loading-screen__percent">{progress}%</span>
      </div>
    </div>
  );
};

export default ChapterLoadingScreen;
