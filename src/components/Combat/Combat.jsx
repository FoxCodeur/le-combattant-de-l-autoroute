import React, { useState, useContext } from "react";
import DiceRoll from "../DiceRoll/DiceRoll";
import CombatEnnemis from "../CombatEnnemis/CombatEnnemis";
import CombatContext from "../../context/CombatContext";
import CombatProvider, {
  isMotorizedType,
} from "../../context/CombatProvider";
import { playSound } from "../../utils/playSound";
import "./Combat.scss";

// ============================================================
// Combat
// ------------------------------------------------------------
// Wrapper fin : monte <CombatProvider> qui centralise l'état
// du combat (ennemis, ennemi actif, fin de combat), puis rend
// <CombatInner> qui consomme le contexte.
// API externe INCHANGÉE : { combatData, characterData,
// setCharacterData, onEnd, onPlayerHit }.
// ============================================================

/** Libellé de la statistique endommagée selon le type de combat. */
const getDamageTargetLabel = (motorized) =>
  motorized ? "Blindage" : "Endurance";

/** Lance 2 dés (utilisé pour l'ennemi). */
const rollTwoDice = () =>
  Math.floor(Math.random() * 6 + 1) + Math.floor(Math.random() * 6 + 1);

/**
 * Calcule les scores joueur/ennemi d'un round.
 * - tir / corps-à-corps : dé du joueur + habileté (défenseur inclus)
 * - motorisé            : dé du joueur + puissance de feu du véhicule
 */
const computeScores = (type, playerDice, enemyDice, characterData, enemy) => {
  if (isMotorizedType(type)) {
    const puissanceVehicule =
      characterData.interceptor &&
      typeof characterData.interceptor.puissance_De_Feu === "number"
        ? characterData.interceptor.puissance_De_Feu
        : 0;
    return {
      playerVal: playerDice + puissanceVehicule,
      enemyVal: enemyDice + (enemy.puissance ?? 0),
    };
  }
  // tir et corps-à-corps : même formule (habileté des deux côtés)
  return {
    playerVal: playerDice + (characterData.caractéristiques.habilete ?? 0),
    enemyVal: enemyDice + (enemy.habilete ?? 0),
  };
};

const CombatInner = ({
  combatData,
  characterData,
  setCharacterData,
  onPlayerHit,
}) => {
  const { type, modificateursCombat, diceRoll, issue } = combatData;
  const motorized = isMotorizedType(type);

  const {
    enemies,
    activeEnemyIdx: activeIdx,
    selectEnemy,
    damageEnemy,
    combatOver,
    combatOutcome,
    endCombat,
  } = useContext(CombatContext);

  const [roundResult, setRoundResult] = useState(null);

  // Sélection d'un ennemi à attaquer (via le contexte)
  const handleSelect = (idx) => {
    if (enemies[idx]?.dead) return;
    selectEnemy(idx);
    setRoundResult(null);
  };

  // Dégâts sur le joueur (blindage véhicule si motorisé, sinon endurance)
  const damagePlayer = (value) => {
    const updatedCharacter = JSON.parse(JSON.stringify(characterData));
    if (motorized) {
      if (
        updatedCharacter.interceptor &&
        updatedCharacter.interceptor.blindage > 0
      ) {
        updatedCharacter.interceptor.blindage = Math.max(
          0,
          updatedCharacter.interceptor.blindage - value
        );
      } else {
        updatedCharacter.caractéristiques.endurance = Math.max(
          0,
          updatedCharacter.caractéristiques.endurance - value
        );
      }
    } else {
      updatedCharacter.caractéristiques.endurance = Math.max(
        0,
        updatedCharacter.caractéristiques.endurance - value
      );
    }
    setCharacterData(updatedCharacter);

    // Défaite : blindage à 0 en motorisé, sinon endurance à 0.
    // endCombat notifie le parent (onEnd) une seule fois.
    const isDefeated = motorized
      ? updatedCharacter.interceptor &&
        updatedCharacter.interceptor.blindage <= 0
      : updatedCharacter.caractéristiques.endurance <= 0;
    if (isDefeated) {
      endCombat("failure");
    }
  };

  // Gestion du round de combat (résolution du jet de dés)
  const handleRound = (playerDice) => {
    if (enemies[activeIdx]?.dead || combatOver) return;
    const enemy = enemies[activeIdx];
    const enemyDice = rollTwoDice();

    const { playerVal, enemyVal } = computeScores(
      type,
      playerDice,
      enemyDice,
      characterData,
      enemy
    );

    // Détermination du résultat du round, gestion du cas d'égalité (aucun dégât)
    const enemyDamage = modificateursCombat?.degatsAdversaire ?? 2;
    const playerDamage = modificateursCombat?.degatsJoueur ?? 2;
    const targetLabel = getDamageTargetLabel(motorized);

    if (playerVal > enemyVal) {
      damageEnemy(activeIdx, enemyDamage);
      playSound("/sounds/gunshot.mp3");
      setRoundResult({
        playerVal,
        enemyVal,
        outcome: "enemy-hit",
        symbol: "✓",
        message: "Vous touchez l’ennemi !",
        detail: `−${enemyDamage} ${targetLabel} ennemi`,
      });
    } else if (enemyVal > playerVal) {
      damagePlayer(playerDamage);
      playSound("/sounds/cri.mp3");
      if (onPlayerHit) onPlayerHit();
      setRoundResult({
        playerVal,
        enemyVal,
        outcome: "player-hit",
        symbol: "✗",
        message: "L’ennemi vous touche !",
        detail: `−${playerDamage} ${targetLabel} joueur`,
      });
    } else {
      setRoundResult({
        playerVal,
        enemyVal,
        outcome: "tie",
        symbol: "=",
        message: "Égalité ! Relancez les dés.",
        detail: "Aucun dégât",
      });
    }
  };

  // Affichage si combat terminé (victoire/défaite, via le contexte)
  if (combatOver && combatOutcome) {
    return (
      <div className="combat-end">
        <p>
          {combatOutcome === "success"
            ? issue.success.text
            : issue.failure.text}
        </p>
      </div>
    );
  }

  const canFight = enemies[activeIdx] && !enemies[activeIdx].dead;
  const enemy = enemies[activeIdx];

  // Récapitulatif affiché sous les dés, dépend du type de combat
  let recapStats;
  if (motorized) {
    recapStats = (
      <>
        <strong>Blindage véhicule :</strong>{" "}
        {characterData.interceptor?.blindage ?? 0}
        {" | "}
        <strong>Endurance joueur :</strong>{" "}
        {characterData.caractéristiques.endurance}
        {" | "}
        <strong>Blindage ennemi :</strong>{" "}
        {enemy?.currentBlindage ?? enemy?.blindage ?? 0}
        {" | "}
        <strong>Puissance ennemi :</strong> {enemy?.puissance ?? "N/A"}
      </>
    );
  } else {
    recapStats = (
      <>
        <strong>Endurance joueur :</strong>{" "}
        {characterData.caractéristiques.endurance}
        {" | "}
        <strong>Endurance ennemi :</strong>{" "}
        {enemy?.currentEndurance ?? enemy?.endurance ?? 0}
        {" | "}
        <strong>Habileté ennemi :</strong> {enemy?.habilete ?? "N/A"}
      </>
    );
  }

  return (
    <div className="combat-container">
      <CombatEnnemis
        ennemis={enemies}
        type={type}
        activeIdx={activeIdx}
        selectEnemy={handleSelect}
        highlightLostHp
      />
      {canFight && (
        <div className="combat-actions">
          <DiceRoll
            numberOfDice={diceRoll?.numberOfDice || 2}
            onResult={handleRound}
          />
          {roundResult && (
            <div
              className={`combat-result combat-result--${roundResult.outcome}`}
              role="status"
              aria-live="polite"
            >
              <div className="combat-scores">
                <span className="combat-score combat-score--player">
                  <span className="combat-score-label">Vous</span>
                  <strong>{roundResult.playerVal}</strong>
                </span>
                <span className="combat-score-separator">/</span>
                <span className="combat-score combat-score--enemy">
                  <span className="combat-score-label">Ennemi</span>
                  <strong>{roundResult.enemyVal}</strong>
                </span>
              </div>
              <p className="combat-round-message">
                <span className="combat-round-symbol" aria-hidden="true">
                  {roundResult.symbol}
                </span>
                {roundResult.message}
              </p>
              <p className="combat-round-detail">{roundResult.detail}</p>
            </div>
          )}
          <div className="combat-recap">{recapStats}</div>
        </div>
      )}
      {!canFight && (
        <div className="combat-actions">
          <p>L’ennemi est vaincu ! Sélectionnez-en un autre si possible.</p>
        </div>
      )}
    </div>
  );
};

/**
 * Combat — composant public (API inchangée).
 * Monte <CombatProvider> qui centralise l'état du combat et
 * transmet le résultat via onEnd (une seule fois, garanti par
 * le provider).
 */
const Combat = ({
  combatData,
  characterData,
  setCharacterData,
  onEnd,
  onPlayerHit,
}) => {
  return (
    <CombatProvider combatData={combatData} onCombatEnd={onEnd}>
      <CombatInner
        combatData={combatData}
        characterData={characterData}
        setCharacterData={setCharacterData}
        onPlayerHit={onPlayerHit}
      />
    </CombatProvider>
  );
};

export default Combat;
