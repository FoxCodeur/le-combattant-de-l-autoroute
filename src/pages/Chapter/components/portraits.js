// ============================================================
// portraits — portrait dynamique du héros selon son endurance
// ------------------------------------------------------------
// 4 phases par personnage (Skarr par défaut, Gutz, Nyx).
// Extrait de Chapter.jsx tel quel (seuils inchangés).
// ============================================================
import phase1 from "../../../assets/images/phase1.png";
import phase2 from "../../../assets/images/phase2.png";
import phase3 from "../../../assets/images/phase3.png";
import phase4 from "../../../assets/images/phase4.png";

import phase1Gutz from "../../../assets/images/phase1Gutz.webp";
import phase2Gutz from "../../../assets/images/phase2Gutz.webp";
import phase3Gutz from "../../../assets/images/phase3Gutz.webp";
import phase4Gutz from "../../../assets/images/phase4Gutz.webp";

import phase1Nyx from "../../../assets/images/phase1Nyx.webp";
import phase2Nyx from "../../../assets/images/phase2Nyx.webp";
import phase3Nyx from "../../../assets/images/phase3Nyx.webp";
import phase4Nyx from "../../../assets/images/phase4Nyx.webp";

const PHASES_BY_CHARACTER = {
  gutz: [phase1Gutz, phase2Gutz, phase3Gutz, phase4Gutz],
  nyx: [phase1Nyx, phase2Nyx, phase3Nyx, phase4Nyx],
};

const DEFAULT_PHASES = [phase1, phase2, phase3, phase4];

/**
 * Retourne l'image de portrait correspondant à l'état de santé.
 * Seuils : > 25 (phase 1), >= 16 (phase 2), >= 5 (phase 3), sinon phase 4.
 */
export function getHealthPhaseImage(endurance, characterName) {
  const name = (characterName || "").toLowerCase();
  const phases = PHASES_BY_CHARACTER[name] || DEFAULT_PHASES;
  if (endurance > 25) return phases[0];
  if (endurance >= 16) return phases[1];
  if (endurance >= 5) return phases[2];
  return phases[3];
}

export default getHealthPhaseImage;
