import React, { useEffect } from "react";
import DiceRoll from "../../../components/DiceRoll/DiceRoll";
import { getStatLabel } from "../../../utils/statLabels";
import { playSound } from "../../../utils/playSound";
import successSound from "../../../assets/sons/success.mp3";

// ============================================================
// DiceTestSection — section "test de dés" du chapitre.
// Extrait de Chapter.jsx (IIFE du diceRoll) + Action 2 :
//   - badge Réussi/Échoué animé (apparition en cascade)
//   - son de succès quand le test est réussi (une seule fois)
//   - le panneau de résultat conserve role="status" / aria-live
// ============================================================
const DiceTestSection = ({
  chapterDiceRoll,
  testChance,
  testHabilete,
  characterData,
  diceTotal,
  hasRolled,
  onDiceResult,
}) => {
  const testType = testHabilete?.required
    ? "habilete"
    : testChance?.required
    ? "chance"
    : null;
  const testDescription = testHabilete?.description || testChance?.description;
  const targetScore = testType
    ? characterData?.caractéristiques?.[testType]
    : undefined;
  const isSuccess =
    typeof targetScore === "number" && diceTotal !== null
      ? diceTotal <= targetScore
      : null;
  const numberOfDice = chapterDiceRoll.numberOfDice || 2;

  // Son de succès quand le test est réussi (et seulement à ce moment-là)
  useEffect(() => {
    if (isSuccess === true) {
      playSound(successSound, 0.4);
    }
  }, [isSuccess]);

  return (
    <section
      className={`chapter-dice-test${
        testType ? ` chapter-dice-test--${testType}` : ""
      }`}
      aria-label="Test de dés"
    >
      <h2 className="dice-test-title">
        {testType === "habilete"
          ? "Test d'Habileté"
          : testType === "chance"
          ? "Test de Chance"
          : "Lancer de dés"}
      </h2>

      {testDescription ? (
        <p
          className={
            testType === "habilete"
              ? "habilete-description"
              : "chance-description"
          }
        >
          {testDescription}
        </p>
      ) : null}

      {chapterDiceRoll.applyTo ? (
        <p className="dice-test-objective">
          Total à déduire de votre{" "}
          <strong>
            {getStatLabel(chapterDiceRoll.applyTo.stat).toLowerCase()}
          </strong>
          .
        </p>
      ) : typeof targetScore === "number" ? (
        <p className="dice-test-objective">
          Objectif : obtenir un total inférieur ou égal à{" "}
          <strong>{targetScore}</strong>.
        </p>
      ) : null}

      {!hasRolled && (
        <DiceRoll numberOfDice={numberOfDice} onResult={onDiceResult} />
      )}

      {diceTotal !== null && (
        <div className="dice-result-panel" role="status" aria-live="polite">
          <span className="dice-result-label">
            Résultat du lancer&thinsp;: <strong>{diceTotal}</strong>
          </span>
          {typeof targetScore === "number" ? (
            <span className="dice-result-target">
              Score à égaler&thinsp;: <strong>{targetScore}</strong>
            </span>
          ) : null}
          {isSuccess !== null ? (
            <span
              className={`dice-test-badge${
                isSuccess ? " is-success" : " is-failure"
              }`}
            >
              {isSuccess ? "✓ Réussi" : "✗ Échoué"}
            </span>
          ) : null}
        </div>
      )}
    </section>
  );
};

export default DiceTestSection;
