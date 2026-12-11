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
  motorisé: "/images/loading-combat-voiture.webp",
  "corps-à-corps": "/images/loading-combat-rapproché.webp",
};

const ChapterLoadingScreen = ({ combatType, duration = 1800, onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isDisintegrating, setIsDisintegrating] = useState(false);
  const canvasRef = useRef(null);
  const announceRef = useRef(null);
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

  // Séquence finale après 100 % (5 temps) :
  //  1. l'image fond seule (~0,35 s)
  //  2. le texte d'annonce apparaît dans le noir (dès ~0,45 s, ~0,35 s)
  //  3. le texte tient ~1 s (le temps de le lire)
  //  4. le texte se désagrège en particules (~0,6 s)
  //  5. tout l'écran fond vers le chapitre (~0,3 s), puis onComplete
  useEffect(() => {
    if (progress >= 100 && onComplete) {
      const disintegrateTimer = setTimeout(() => setIsDisintegrating(true), 1800);
      const leaveTimer = setTimeout(() => setIsLeaving(true), 2400);
      const doneTimer = setTimeout(onComplete, 2700);
      return () => {
        clearTimeout(disintegrateTimer);
        clearTimeout(leaveTimer);
        clearTimeout(doneTimer);
      };
    }
  }, [progress, onComplete]);

  // Désagrégation du texte en particules (canvas), jouée une seule fois
  useEffect(() => {
    if (!isDisintegrating) return;

    const canvas = canvasRef.current;
    const announce = announceRef.current;
    if (!canvas || !announce) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return; // fondu CSS classique seulement

    const margin = 24;
    const rect = announce.getBoundingClientRect();
    const fontSize = parseFloat(window.getComputedStyle(announce).fontSize);
    const words = announce.textContent.trim().split(/\s+/);
    const wordNodes = Array.from(announce.querySelectorAll("span"));

    const canvasWidth = Math.ceil(rect.width + margin * 2);
    const canvasHeight = Math.ceil(rect.height + margin * 2);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = canvasWidth * dpr;
    canvas.height = canvasHeight * dpr;
    canvas.style.width = `${canvasWidth}px`;
    canvas.style.height = `${canvasHeight}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const offCanvas = document.createElement("canvas");
    offCanvas.width = canvasWidth * dpr;
    offCanvas.height = canvasHeight * dpr;
    const offCtx = offCanvas.getContext("2d");
    if (!offCtx) return;
    offCtx.scale(dpr, dpr);
    offCtx.font = `600 ${fontSize}px Oswald, sans-serif`;
    offCtx.textBaseline = "middle";

    let x = margin;
    const y = margin + rect.height / 2;
    words.forEach((word, i) => {
      const w = offCtx.measureText(word).width;
      const isGold = wordNodes.some((n) => n.textContent === word);
      offCtx.fillStyle = isGold ? "#ffcc00" : "#ffffff";
      offCtx.fillText(word, x, y);
      x += w + fontSize * 0.3;
    });

    const imageData = offCtx.getImageData(0, 0, offCanvas.width, offCanvas.height);
    const data = imageData.data;
    const step = 4 * dpr;
    const particles = [];

    for (let py = 0; py < offCanvas.height; py += step) {
      for (let px = 0; px < offCanvas.width; px += step) {
        const idx = (py * offCanvas.width + px) * 4;
        const alpha = data[idx + 3];
        if (alpha > 20) {
          particles.push({
            x: px / dpr,
            y: py / dpr,
            r: data[idx],
            g: data[idx + 1],
            b: data[idx + 2],
            a: alpha / 255,
            vx: (Math.random() - 0.5) * 1.2,
            vy: -Math.random() * 1.8 - 0.4,
            size: (1.5 + Math.random() * 2) * dpr,
            delay: Math.random() * 180,
            life: 500 + Math.random() * 350,
          });
        }
      }
    }

    let rafId;
    const start = performance.now();

    const draw = (now) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      let alive = false;

      for (const p of particles) {
        const t = elapsed - p.delay;
        if (t < 0) continue;
        if (t >= p.life) continue;
        alive = true;
        const k = t / p.life;
        const px = p.x + p.vx * (t / 16);
        const py = p.y + p.vy * (t / 16) + 0.35 * (t / 16) * (t / 16) * 0.02;
        ctx.globalAlpha = p.a * (1 - k);
        ctx.fillStyle = `rgb(${p.r},${p.g},${p.b})`;
        ctx.fillRect(px, py, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      if (alive) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [isDisintegrating]);

  if (!imageSrc) return null;

  const isFinishing = progress >= 75;
  const isDone = progress >= 100;

  return (
    <div
      className={`chapter-loading-screen${isFinishing ? " is-finishing" : ""}${isDone ? " is-done" : ""}${isDisintegrating ? " is-disintegrating" : ""}${isLeaving ? " is-leaving" : ""}`}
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
          QUE LE <span className="chapter-loading-screen__announce-word">COMBAT</span> COMMENCE&nbsp;!
        </p>
        {isDisintegrating && (
          <canvas
            ref={canvasRef}
            className="chapter-loading-screen__canvas"
            aria-hidden="true"
          />
        )}
      </div>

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
