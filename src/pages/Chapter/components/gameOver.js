// ============================================================
// gameOver — logique pure de fin de partie
// ------------------------------------------------------------
// Extrait de Chapter.jsx : la partie est perdue si l'endurance
// OU le blindage tombe à 0 (ou moins). Les valeurs sont cherchées
// dans les sections habituelles du personnage, dans cet ordre :
// caractéristiques > interceptor > racine.
// ============================================================

/** Récupère une statistique vitale où qu'elle se trouve. */
const getVitalStat = (character, stat) => {
  if (!character) return null;
  if (typeof character.caractéristiques?.[stat] === "number")
    return character.caractéristiques[stat];
  if (typeof character.interceptor?.[stat] === "number")
    return character.interceptor[stat];
  if (typeof character[stat] === "number") return character[stat];
  return null;
};

/**
 * Indique si le personnage a atteint un état de fin de partie
 * (endurance <= 0 ou blindage <= 0, quand la stat existe).
 */
export function mustTriggerGameOver(character) {
  if (!character) return false;
  const blindage = getVitalStat(character, "blindage");
  const endurance = getVitalStat(character, "endurance");
  return (
    (typeof blindage === "number" && blindage <= 0) ||
    (typeof endurance === "number" && endurance <= 0)
  );
}

export default mustTriggerGameOver;
