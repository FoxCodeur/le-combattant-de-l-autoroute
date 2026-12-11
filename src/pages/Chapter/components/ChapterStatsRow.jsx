import React from "react";
import StatBox from "../../../components/StatBox/StatBox";
import VehicleInventory from "./VehicleInventory";
import { getHealthPhaseImage } from "./portraits";
import interceptorPortrait from "../../../assets/images/interceptor.webp";

// ============================================================
// ChapterStatsRow — ligne des stats du chapitre :
//   gauche : Endurance + portrait dynamique du héros
//   droite : Blindage + portrait Interceptor + inventaire véhicule
// Extrait de Chapter.jsx (bloc chapter-stats-row visible) sans
// changement de rendu.
// ============================================================
const ChapterStatsRow = ({ characterData, isHit }) => {
  const endurance = characterData?.caractéristiques?.endurance ?? 0;
  const blindage =
    characterData?.caractéristiques?.blindage ??
    characterData?.interceptor?.blindage ??
    0;

  return (
    <div className="chapter-stats-row">
      <div className="stat-with-portrait">
        <StatBox
          label="Endurance"
          value={endurance}
          valueClass="stat-value-green"
        />
        <div className="chapter-health-portrait">
          <img
            src={getHealthPhaseImage(endurance, characterData?.nom)}
            alt="Portrait d'état de santé du personnage"
            className={`health-portrait-img${isHit ? " hit-effect" : ""}`}
          />
        </div>
      </div>
      <div className="stat-with-interceptor">
        <StatBox
          label="Blindage"
          value={blindage}
          valueClass="stat-value-red"
        />
        <div className="chapter-interceptor-img-container">
          <img
            src={interceptorPortrait}
            alt="Portrait de l'Interceptor"
            className="interceptor-portrait-img"
          />
        </div>
        <VehicleInventory characterData={characterData} />
      </div>
    </div>
  );
};

export default ChapterStatsRow;
