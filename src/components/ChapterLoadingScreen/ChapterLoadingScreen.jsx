import React, { useEffect, useState } from "react";
import "./ChapterLoadingScreen.scss";

/**
 * Page de chargement dédiée aux chapitres de combat.
 * Affiche l'image correspondant au type de combat, une barre de chargement
 * avec pourcentage, puis appelle `onComplete` une fois terminée.
 * Pas de son.
 */
const COMBAT_IMAGES = {
  tir: "/images/loading-combat-arme-à-feu.webp",
  motorisé: "/images/loading-combat-voiture.webp",
  "corps-à-corps": "/images/loading-combat-rapproché.webp",
};

const ChapterLoadingScreen = ({ combatType, duration = 1800, onComplete }) => {
  const [progress, setProgress] = useState(0);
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

  // Quand la barre atteint 100 %, on signale au parent de masquer l'écran
  // (la vibration de fin se prolonge pendant ce délai)
  useEffect(() => {
    if (progress >= 100 && onComplete) {
      const t = setTimeout(onComplete, 700);
      return () => clearTimeout(t);
    }
  }, [progress, onComplete]);

  if (!imageSrc) return null;

  const isFinishing = progress >= 75;

  return (
    <div
      className={`chapter-loading-screen${isFinishing ? " is-finishing" : ""}`}
      role="status"
      aria-live="polite"
    >
      <img
        src={imageSrc}
        alt="Image de chargement du combat"
        className="chapter-loading-screen__image"
        width={600}
        height={300}
        loading="eager"
        decoding="async"
      />

      <div className="chapter-loading-screen__progress">
        <div
          className="chapter-loading-screen__bar"
          style={{ width: `${progress}%` }}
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
