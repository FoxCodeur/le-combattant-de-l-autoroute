import React from "react";
import {
  isChoiceAvailable,
  getChoiceUnavailableReason,
} from "../../../utils/choiceConditions";

// ============================================================
// ChoicesList — boutons de choix du chapitre + leurs conditions.
// Extrait de Chapter.jsx (renderChoices) : la logique est
// STRICTEMENT inchangée (branche reuss/echou, branche par
// chiffre dans le label, branche unique, branche générale
// avec conditions d'inventaire/stats).
// ============================================================

const normalize = (str) =>
  str && typeof str === "string"
    ? str.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    : "";

const ChoiceButton = ({ label, onClick, disabled, reason, reasonId }) => (
  <div className="chapter-choice-wrapper">
    <button
      className="chapter-choice"
      onClick={onClick}
      disabled={disabled}
      aria-describedby={reason ? reasonId : undefined}
      style={
        disabled ? { opacity: 0.6, cursor: "not-allowed" } : undefined
      }
    >
      {label}
    </button>
    {reason ? (
      <p id={reasonId} className="choice-reason">
        {reason}
      </p>
    ) : null}
  </div>
);

const ChoicesList = ({
  chapterId,
  chapterData,
  characterData,
  diceTotal,
  onChoiceClick,
}) => {
  if (chapterId === "358") return null;
  if (!chapterData || !Array.isArray(chapterData.choices)) return null;

  const { diceRoll, testChance, testHabilete, choices } = chapterData;

  // --- Test de Chance : branche succès/échec selon le total ---
  if (diceRoll?.required && testChance?.required) {
    if (diceTotal === null) {
      return <p>Veuillez lancer les dés pour continuer.</p>;
    }
    const chance = characterData?.caractéristiques?.chance ?? 0;
    const isSuccess = diceTotal <= chance;
    const targetChoice = choices.find((c) =>
      normalize(c.label?.toLowerCase()).includes(isSuccess ? "reuss" : "echou")
    );
    return targetChoice ? (
      <ChoiceButton
        label={targetChoice.label}
        onClick={() => onChoiceClick(targetChoice)}
      />
    ) : null;
  }

  // --- Test d'Habileté : même logique avec l'habileté ---
  if (diceRoll?.required && testHabilete?.required) {
    if (diceTotal === null) {
      return <p>Veuillez lancer les dés pour continuer.</p>;
    }
    const habilete = characterData?.caractéristiques?.habilete ?? 0;
    const isSuccess = diceTotal <= habilete;
    const targetChoice = choices.find((c) =>
      normalize(c.label?.toLowerCase()).includes(isSuccess ? "reuss" : "echou")
    );
    return targetChoice ? (
      <ChoiceButton
        label={targetChoice.label}
        onClick={() => onChoiceClick(targetChoice)}
      />
    ) : null;
  }

  // --- Test simple : le total désigne le choix (chiffre dans le libellé) ---
  if (
    diceRoll?.required &&
    !testChance?.required &&
    !testHabilete?.required &&
    choices.length > 1 &&
    choices.some((choice) => /\d/.test(choice.label))
  ) {
    if (diceTotal === null) {
      return (
        <>
          {choices.map((choice, index) => (
            <button
              key={index}
              className="chapter-choice"
              disabled
              style={{ opacity: 0.6, cursor: "not-allowed" }}
            >
              {choice.label}
            </button>
          ))}
          <p>Veuillez lancer le dé pour continuer.</p>
        </>
      );
    }
    return (
      <>
        {choices.map((choice, index) => {
          const numbers = choice.label.match(/\d+/g)?.map(Number) || [];
          const isMatch = numbers.includes(diceTotal);
          return (
            <button
              key={index}
              className="chapter-choice"
              disabled={!isMatch}
              style={!isMatch ? { opacity: 0.6, cursor: "not-allowed" } : {}}
              onClick={isMatch ? () => onChoiceClick(choice) : undefined}
            >
              {choice.label}
            </button>
          );
        })}
      </>
    );
  }

  // --- Test simple à choix unique : débloqué après le lancer ---
  if (
    diceRoll?.required &&
    !testChance?.required &&
    !testHabilete?.required &&
    choices.length === 1
  ) {
    return choices.map((choice, idx) => (
      <button
        key={idx}
        className="chapter-choice"
        onClick={() => onChoiceClick(choice)}
        disabled={diceTotal === null}
        style={
          diceTotal === null ? { opacity: 0.6, cursor: "not-allowed" } : {}
        }
      >
        {choice.label}
      </button>
    ));
  }

  // --- Cas général : choix avec conditions (inventaire, stats…) ---
  return choices.map((choice, index) => {
    const available = isChoiceAvailable(choice, characterData);
    const reason = available ? null : getChoiceUnavailableReason(choice);
    return (
      <ChoiceButton
        key={index}
        label={choice.label}
        onClick={() => available && onChoiceClick(choice)}
        disabled={!available}
        reason={reason}
        reasonId={`choice-reason-${index}`}
      />
    );
  });
};

export default ChoicesList;
