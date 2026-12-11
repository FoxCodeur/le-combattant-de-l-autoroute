import React, {
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
} from "react";
import CombatContext from "./CombatContext";

// ============================================================
// CombatProvider
// ------------------------------------------------------------
// Centralise l'état runtime d'un combat : ennemis (santé
// courante endurance/blindage, mort, dégât affiché), ennemi
// actif et fin du combat (victoire : tous les ennemis morts).
//
// Corrections vs l'ancienne version (inutilisée) :
//   - AUCUN effet de bord dans les updaters d'état React
//     (setCombatOver/onCombatEnd étaient appelés dedans,
//     ce qui provoque des doubles appels en StrictMode).
//   - La victoire est DÉDUITE par un useEffect, pas calculée
//     à la main dans chaque updater.
//   - Gère endurance (tir/corps-à-corps) ET blindage (motorisé).
//   - onCombatEnd appelé UNE seule fois (garde par ref),
//     timers nettoyés au démontage.
//   - La défaite du joueur n'est PAS gérée ici : le parent
//     (Combat.jsx) appelle endCombat("failure").
// ============================================================

/** Vrai si le type de combat est motorisé (cible = blindage). */
export const isMotorizedType = (type) => {
  const t = (type || "").trim().toLowerCase();
  return t === "motorisé" || t === "motorise";
};

/** Santé courante d'un ennemi selon le type de combat. */
export const getEnemyHealth = (enemy, motorized) =>
  motorized
    ? (enemy.currentBlindage ?? enemy.blindage ?? 0)
    : (enemy.currentEndurance ?? enemy.endurance ?? 0);

/** Initialise les ennemis avec leurs propriétés dynamiques de combat. */
function getInitialEnemies(ennemis) {
  return (ennemis || []).map((e) => ({
    ...e,
    currentEndurance: e.endurance,
    currentBlindage: e.blindage,
    dead: false,
    lostHp: 0,
  }));
}

const CombatProvider = ({
  children,
  combatData,
  onCombatEnd,
  motorized: motorizedProp,
}) => {
  const motorized =
    motorizedProp !== undefined
      ? motorizedProp
      : isMotorizedType(combatData?.type);

  const [enemies, setEnemies] = useState(() =>
    getInitialEnemies(combatData?.ennemis)
  );
  const [activeEnemyIdx, setActiveEnemyIdx] = useState(() =>
    getInitialEnemies(combatData?.ennemis).findIndex((e) => !e.dead)
  );
  const [combatOver, setCombatOver] = useState(false);
  const [combatOutcome, setCombatOutcome] = useState(null);

  // Garde anti double-appel de onCombatEnd (StrictMode…)
  const endNotifiedRef = useRef(false);
  const lostHpTimersRef = useRef([]);

  // Nettoyage des timers d'affichage "-X PV" au démontage
  useEffect(() => {
    const timers = lostHpTimersRef.current;
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  // --- Fin de combat par victoire : déduite de l'état des ennemis ---
  useEffect(() => {
    if (combatOver) return;
    if (enemies.length === 0) return;
    const allDead = enemies.every((e) => e.dead);
    if (allDead) {
      setCombatOver(true);
      setCombatOutcome("success");
      if (!endNotifiedRef.current) {
        endNotifiedRef.current = true;
        onCombatEnd?.("success");
      }
    }
  }, [enemies, combatOver, onCombatEnd]);

  /** Termine le combat avec un résultat donné (ex. défaite du joueur). */
  const endCombat = useCallback(
    (outcome) => {
      setCombatOver(true);
      setCombatOutcome(outcome);
      if (!endNotifiedRef.current) {
        endNotifiedRef.current = true;
        onCombatEnd?.(outcome);
      }
    },
    [onCombatEnd]
  );

  // Fonction pour sélectionner un ennemi actif (par index)
  const selectEnemy = useCallback(
    (idx) => {
      if (!enemies[idx] || enemies[idx].dead) return;
      setActiveEnemyIdx(idx);
    },
    [enemies]
  );

  /**
   * Applique des dégâts à un ennemi (par index) selon le type de combat.
   * Met à jour santé courante, état mort et l'affichage temporaire "-X".
   */
  const damageEnemy = useCallback(
    (idx, value) => {
      if (combatOver) return;
      setEnemies((prev) =>
        prev.map((enemy, i) => {
          if (i !== idx || enemy.dead) return enemy;
          if (motorized) {
            const nextBlindage = Math.max(
              0,
              (enemy.currentBlindage ?? enemy.blindage ?? 0) - value
            );
            return {
              ...enemy,
              currentBlindage: nextBlindage,
              dead: nextBlindage <= 0,
              lostHp: value,
            };
          }
          const nextEndurance = Math.max(
            0,
            (enemy.currentEndurance ?? enemy.endurance ?? 0) - value
          );
          return {
            ...enemy,
            currentEndurance: nextEndurance,
            dead: nextEndurance <= 0,
            lostHp: value,
          };
        })
      );
      // Extinction de l'affichage "-X PV" après l'animation
      const timer = setTimeout(() => {
        setEnemies((prev) =>
          prev.map((enemy, i) =>
            i === idx ? { ...enemy, lostHp: 0 } : enemy
          )
        );
      }, 600);
      lostHpTimersRef.current.push(timer);
    },
    [combatOver, motorized]
  );

  // API historique conservée : applyDamage({ to: <index>, value })
  const applyDamage = useCallback(
    ({ to, value }) => {
      if (typeof to === "number") damageEnemy(to, value);
    },
    [damageEnemy]
  );

  const contextValue = useMemo(
    () => ({
      enemies,
      activeEnemyIdx,
      setActiveEnemyIdx,
      selectEnemy,
      damageEnemy,
      applyDamage,
      combatOver,
      combatOutcome,
      endCombat,
      motorized,
      setEnemies,
    }),
    [
      enemies,
      activeEnemyIdx,
      selectEnemy,
      damageEnemy,
      applyDamage,
      combatOver,
      combatOutcome,
      endCombat,
      motorized,
    ]
  );

  return (
    <CombatContext.Provider value={contextValue}>
      {children}
    </CombatContext.Provider>
  );
};

/** Index du premier ennemi vivant selon le type de combat. */
export const getFirstAliveIdx = (arr, motorized) =>
  (arr || []).findIndex((e) => getEnemyHealth(e, motorized) > 0);

export default CombatProvider;
