
import React, { useState, useContext } from "react";
import DiceRoll from "../DiceRoll/DiceRoll";
import CombatEnnemis from "../CombatEnnemis/CombatEnnemis";
import CombatContext from "../../context/CombatContext";
import CombatProvider, {
  isMotorizedType,
} from "../../context/CombatProvider";

import { playSound } from "../../utils/playSound";

import "./Combat.scss";

const getDamageTargetLabel = (motorized) =>
  motorized ? "Blindage" : "Endurance";

const rollTwoDice = () =>
  Math.floor(Math.random() * 6 + 1) + Math.floor(Math.random() * 6 + 1);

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

  // Identifiant de l'impact pour relancer l'animation à chaque touche.
  const [enemyHitAnimation, setEnemyHitAnimation] = useState({
    idx: null,
    key: 0,
  });

  const handleSelect = (idx) => {
    if (enemies[idx]?.dead) return;
    selectEnemy(idx);
    setRoundResult(null);
  };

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

    const isDefeated = motorized
      ? updatedCharacter.interceptor &&
        updatedCharacter.interceptor.blindage <= 0
      : updatedCharacter.caractéristiques.endurance <= 0;

    if (isDefeated) {
      endCombat("failure");
    }
  };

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

    const enemyDamage = modificateursCombat?.degatsAdversaire ?? 2;
    const playerDamage = modificateursCombat?.degatsJoueur ?? 2;
    const targetLabel = getDamageTargetLabel(motorized);

    if (playerVal > enemyVal) {
      damageEnemy(activeIdx, enemyDamage);
      playSound("/sounds/gunshot.mp3");

      // Déclenche le flash rouge sur l'image de l'ennemi touché.
      setEnemyHitAnimation((previous) => ({
        idx: activeIdx,
        key: previous.key + 1,
      }));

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
        enemyHitAnimation={enemyHitAnimation}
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
