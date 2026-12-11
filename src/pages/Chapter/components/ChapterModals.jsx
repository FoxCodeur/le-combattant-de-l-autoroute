import React from "react";
import Modal from "../../../components/Modal/Modal";
import CharacterSheet from "../../../components/CharacterSheet/CharacterSheet";
import StatChangeNotification from "../../../components/StatChangeNotification/StatChangeNotification";
import GameRulesModal from "../../../components/GameRulesModal/GameRulesModal";
import GameMapModal from "../../../components/GameMapModal/GameMapModal";
import VehiculeModal from "../../../components/VehiculeModal/VehiculeModal";
import GameOverModal from "../../../components/GameOverModal/GameOverModal";
import gameMap from "../../../assets/images/map.webp";
import interceptorImage from "../../../assets/images/interceptor falcon.webp";
import pageTurnedSound from "../../../assets/sons/page-turned.mp3";

// ============================================================
// ChapterModals — toutes les modales du chapitre + son de page
// tournée + notifications de stats.
// Extrait de Chapter.jsx (renderModals) sans changement de rendu.
// L'état d'ouverture reste dans Chapter.jsx (source unique).
// ============================================================
const ChapterModals = ({
  audioRef,
  notifications,
  isSheetOpen,
  onCloseSheet,
  characterData,
  isRulesOpen,
  onCloseRules,
  isMapOpen,
  onCloseMap,
  isVehiculeOpen,
  onCloseVehicle,
  isGameOver,
  onNewGame,
}) => (
  <>
    <audio
      ref={audioRef}
      src={pageTurnedSound}
      preload="auto"
      style={{ display: "none" }}
    />
    <StatChangeNotification notifications={notifications} />

    <Modal isOpen={isSheetOpen} onClose={onCloseSheet}>
      {characterData ? (
        <CharacterSheet data={characterData} />
      ) : (
        <p>Chargement de la fiche personnage...</p>
      )}
    </Modal>

    <GameRulesModal isOpen={isRulesOpen} onClose={onCloseRules} />

    <GameMapModal isOpen={isMapOpen} onClose={onCloseMap} mapImage={gameMap} />

    <VehiculeModal
      isOpen={isVehiculeOpen}
      onClose={onCloseVehicle}
      vehicleImage={interceptorImage}
    />

    <GameOverModal visible={isGameOver} onNewGame={onNewGame} />
  </>
);

export default ChapterModals;
