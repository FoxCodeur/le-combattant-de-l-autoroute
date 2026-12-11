import React from "react";
import { GiCharacter } from "react-icons/gi";
import { FcRules } from "react-icons/fc";
import { FaMapMarkedAlt, FaCarSide } from "react-icons/fa";
import CharacterSheetButton from "../../../components/CharacterSheetButton/CharacterSheetButton";
import defaultPicture from "../../../assets/images/defaultPicture.webp";

// ============================================================
// ChapterHeader — titre du chapitre, illustration et rangée
// de boutons (fiche, règles, carte, véhicule).
// Extrait de Chapter.jsx (renderChapterHeader) sans changement
// de rendu.
// ============================================================
const ChapterHeader = ({
  title,
  image,
  onOpenCharacterSheet,
  onOpenRules,
  onOpenMap,
  onOpenVehicle,
}) => (
  <>
    <h1 className="chapter-title">{title || "Titre manquant"}</h1>

    <div className="chapter-image-container">
      <img
        src={image ? image : defaultPicture}
        alt={`Illustration du chapitre : ${title}`}
        className="chapter-image"
        onError={(e) => {
          e.target.src = defaultPicture;
        }}
      />
      <div className="chapter-btn-row">
        <CharacterSheetButton
          onClick={onOpenCharacterSheet}
          label="Fiche du personnage"
          icon={<GiCharacter size={22} style={{ verticalAlign: "middle" }} />}
          aria-label="Afficher la fiche du personnage"
        />
        <CharacterSheetButton
          onClick={onOpenRules}
          label="Règles du jeu"
          icon={<FcRules size={22} style={{ verticalAlign: "middle" }} />}
          aria-label="Afficher les règles du jeu"
        />
        <CharacterSheetButton
          onClick={onOpenMap}
          label="Carte du jeu"
          icon={<FaMapMarkedAlt size={22} style={{ verticalAlign: "middle" }} />}
          aria-label="Afficher la carte du jeu"
        />
        <CharacterSheetButton
          onClick={onOpenVehicle}
          label="Véhicule : Interceptor"
          icon={<FaCarSide size={22} style={{ verticalAlign: "middle" }} />}
          aria-label="Afficher le véhicule Interceptor"
        />
      </div>
    </div>
  </>
);

export default ChapterHeader;
