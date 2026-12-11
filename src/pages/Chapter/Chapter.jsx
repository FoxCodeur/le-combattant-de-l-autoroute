import React, { useEffect, useContext, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import renderFormattedText from "../../utils/renderFormattedText";
import ChapterContext from "../../context/ChapterContext";
import StatNotificationContext from "../../context/StatNotificationContext";
import applyNarrativeModifiers from "../../utils/applyNarrativeModifiers";
import { getStatLabel } from "../../utils/statLabels";
import Combat from "../../components/Combat/Combat";
import CharacterSheetButton from "../../components/CharacterSheetButton/CharacterSheetButton";
import ScrollToTopButton from "../../components/ScrollToTopButton/ScrollToTopButton";
import RaceGame358 from "../../components/RaceGame358/RaceGame358";
import EndGameScreen from "../../components/EndGameScreen/EndGameScreen";
import OrionKeypad from "../../components/OrionKeyPads/OrionKeyPads";
import OrionPortableImage from "../../components/OrionPortableImage/OrionPortableImage";
import StatBox from "../../components/StatBox/StatBox";
import ChapterLoadingScreen from "../../components/ChapterLoadingScreen/ChapterLoadingScreen";
import enduranceIcon from "../../assets/images/endurance-up.png";
import blindageIcon from "../../assets/images/blindage-up.png";
import interceptorPortrait from "../../assets/images/interceptor.webp";
import { GiCharacter } from "react-icons/gi";
import "./Chapter.scss";

// Sous-composants extraits (refonte-immersive, action 1)
import ChapterHeader from "./components/ChapterHeader";
import ChapterModals from "./components/ChapterModals";
import ChapterStatsRow from "./components/ChapterStatsRow";
import VehicleInventory from "./components/VehicleInventory";
import DiceTestSection from "./components/DiceTestSection";
import ChoicesList from "./components/ChoicesList";
import { mustTriggerGameOver } from "./components/gameOver";

// ============================================================
// Chapter �?" orchestration du chapitre interactif.
// Le rendu détaillé est délégué aux sous-composants de
// ./components (ChapterHeader, ChapterModals, ChapterStatsRow,
// VehicleInventory, DiceTestSection, ChoicesList).
// ============================================================
const Chapter = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    chapterData,
    fetchChapter,
    loading,
    error,
    characterData,
    setCharacterData,
  } = useContext(ChapterContext);

  const [diceTotal, setDiceTotal] = useState(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [hasRolled, setHasRolled] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isVehiculeOpen, setIsVehiculeOpen] = useState(false);
  const [isHit, setIsHit] = useState(false);
  const [showCombatLoading, setShowCombatLoading] = useState(false);

  const { notifications, addNotifications } = useContext(
    StatNotificationContext
  );

  // Son de page tournée à chaque changement de chapitre
  const audioRef = useRef(null);
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.volume = 0.3;
      audioRef.current.play().catch(() => {});
    }
  }, [id]);

  useEffect(() => {
    fetchChapter(id);
    setDiceTotal(null);
    setHasRolled(false);
    setIsGameOver(false);
  }, [id, fetchChapter]);

  // Pour les chapitres de combat, on affiche une page de chargement
  // dédiée (image du type de combat + barre de progression) avant
  // que le chapitre soit considéré comme affiché.
  useEffect(() => {
    if (!loading && !error && chapterData && chapterData.combat) {
      setShowCombatLoading(true);
    }
  }, [loading, error, chapterData]);

  // Modificateurs narratifs du chapitre (une seule fois par chapitre)
  useEffect(() => {
    if (
      chapterData &&
      chapterData.modificateursNarratifs &&
      typeof chapterData.modificateursNarratifs === "object" &&
      Object.keys(chapterData.modificateursNarratifs).length > 0 &&
      characterData &&
      setCharacterData
    ) {
      const safeCharacter = { ...characterData };
      if (!Array.isArray(safeCharacter.chapitresModifies)) {
        safeCharacter.chapitresModifies = [];
      }
      const chapterId = String(chapterData.id ?? id);
      if (!safeCharacter.chapitresModifies.includes(chapterId)) {
        const { character: updated, changes } = applyNarrativeModifiers(
          chapterData.modificateursNarratifs,
          safeCharacter
        );
        updated.chapitresModifies = [
          ...safeCharacter.chapitresModifies,
          chapterId,
        ];
        setCharacterData(updated);
        if (changes && changes.length > 0) {
          addNotifications(changes);
        }
      }
    }
  }, [chapterData, characterData, setCharacterData, id, addNotifications]);

  const handleDiceResult = (total) => {
    setDiceTotal(total);
    setHasRolled(true);

    if (
      chapterData?.diceRoll?.required &&
      characterData &&
      chapterData.diceRoll.applyTo
    ) {
      let updatedCharacter = {
        ...characterData,
        caractéristiques: characterData.caractéristiques
          ? { ...characterData.caractéristiques }
          : undefined,
        interceptor: characterData.interceptor
          ? { ...characterData.interceptor }
          : undefined,
      };

      const stat = chapterData.diceRoll.applyTo.stat;
      const operation = chapterData.diceRoll.applyTo.operation;

      let applied = false;
      let oldValue;
      let newValue;

      if (stat in updatedCharacter) {
        oldValue = updatedCharacter[stat];
        if (operation === "add") updatedCharacter[stat] += total;
        if (operation === "subtract") updatedCharacter[stat] -= total;
        if (updatedCharacter[stat] < 0) updatedCharacter[stat] = 0;
        newValue = updatedCharacter[stat];
        applied = true;
      } else if (
        updatedCharacter.caractéristiques &&
        stat in updatedCharacter.caractéristiques
      ) {
        oldValue = updatedCharacter.caractéristiques[stat];
        if (operation === "add")
          updatedCharacter.caractéristiques[stat] += total;
        if (operation === "subtract")
          updatedCharacter.caractéristiques[stat] -= total;
        if (updatedCharacter.caractéristiques[stat] < 0)
          updatedCharacter.caractéristiques[stat] = 0;
        newValue = updatedCharacter.caractéristiques[stat];
        applied = true;
      } else if (
        updatedCharacter.interceptor &&
        stat in updatedCharacter.interceptor
      ) {
        oldValue = updatedCharacter.interceptor[stat];
        if (operation === "add") updatedCharacter.interceptor[stat] += total;
        if (operation === "subtract")
          updatedCharacter.interceptor[stat] -= total;
        if (updatedCharacter.interceptor[stat] < 0)
          updatedCharacter.interceptor[stat] = 0;
        newValue = updatedCharacter.interceptor[stat];
        applied = true;
      }

      if (applied) {
        addNotifications([
          {
            stat,
            type: stat,
            value: newValue - oldValue,
            old: oldValue,
            new: newValue,
            label: getStatLabel(stat),
          },
        ]);
      }
      setCharacterData(updatedCharacter);

      if (mustTriggerGameOver(updatedCharacter)) {
        setIsGameOver(true);
      }
    }
  };

  const getPersonalizedText = (text) => {
    if (!characterData || !text) return text;
    return text.replace(/\{hero\}/gi, characterData.nom);
  };

  const handleChoiceClick = (choice) => {
    let updatedCharacter = characterData;

    if (choice.modificateursNarratifs) {
      const { character, changes } = applyNarrativeModifiers(
        choice.modificateursNarratifs,
        characterData
      );
      updatedCharacter = character;
      setCharacterData(character);
      if (typeof addNotifications === "function") {
        addNotifications(changes);
      }
    }

    if (mustTriggerGameOver(updatedCharacter)) {
      setIsGameOver(true);
      return;
    }

    navigate(`/chapitre/${choice.next}`);
  };

  const handleNewGame = () => {
    localStorage.removeItem("selectedCharacter");
    localStorage.removeItem("characterData");
    window.location.href = "/";
  };

  const openCharacterSheet = () => setIsSheetOpen(true);
  const openRules = () => setIsRulesOpen(true);
  const openMap = () => setIsMapOpen(true);
  const openVehicle = () => setIsVehiculeOpen(true);

  const modals = (
    <ChapterModals
      audioRef={audioRef}
      notifications={notifications}
      isSheetOpen={isSheetOpen}
      onCloseSheet={() => setIsSheetOpen(false)}
      characterData={characterData}
      isRulesOpen={isRulesOpen}
      onCloseRules={() => setIsRulesOpen(false)}
      isMapOpen={isMapOpen}
      onCloseMap={() => setIsMapOpen(false)}
      isVehiculeOpen={isVehiculeOpen}
      onCloseVehicle={() => setIsVehiculeOpen(false)}
      isGameOver={isGameOver}
      onNewGame={handleNewGame}
    />
  );

  // ===== Rendu spécial : chapitre 358 (course) =====
  if (id === "358") {
    return (
      <div className={`chapter chapter-${id}`}>
        {modals}

        {loading && (
          <p className="loading-message">Chargement du chapitre...</p>
        )}
        {error && <div className="error-message">Erreur : {error}</div>}

        {!loading && !error && chapterData && chapterData.title ? (
          <article className="chapter-content">
            <ChapterHeader
              title={chapterData.title}
              image={chapterData.image}
              onOpenCharacterSheet={openCharacterSheet}
              onOpenRules={openRules}
              onOpenMap={openMap}
              onOpenVehicle={openVehicle}
            />

            <section className="chapter-text">
              {renderFormattedText(getPersonalizedText(chapterData.text))}
            </section>

            {/* RaceGame358 placé avant la ligne des stats */}
            <RaceGame358 chapterData={chapterData} navigate={navigate} />

            {/* Masqué sur le chapitre 358 (conservé pour la mise en page) */}
            <div className="chapter-stats-row" style={{ display: "none" }}>
              <StatBox
                label="Endurance"
                value={characterData?.caractéristiques?.endurance ?? 0}
                icon={
                  <img src={enduranceIcon} alt="Endurance" style={{ height: 22 }} />
                }
              />
              <StatBox
                label="Blindage"
                value={
                  characterData?.caractéristiques?.blindage ??
                  characterData?.interceptor?.blindage ??
                  0
                }
                icon={
                  <img src={blindageIcon} alt="Blindage" style={{ height: 22 }} />
                }
              />
              <div className="stat-with-interceptor">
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

            <CharacterSheetButton
              onClick={handleNewGame}
              label="Nouvelle partie"
              icon={<GiCharacter size={22} style={{ verticalAlign: "middle" }} />}
              aria-label="Commencer une nouvelle partie"
            />
          </article>
        ) : (
          !loading &&
          !error && (
            <p className="error-message">
              Chapitre introuvable ou données invalides.
            </p>
          )
        )}

        <ScrollToTopButton />
      </div>
    );
  }

  // ===== Rendu général =====
  return (
    <div
      className={`chapter chapter-${id}`}
      role="region"
      aria-label="Chapitre interactif"
      style={{ position: "relative" }}
    >
      {modals}

      {showCombatLoading && chapterData?.combat && (
        <ChapterLoadingScreen
          combatType={chapterData.combat.type}
          onComplete={() => setShowCombatLoading(false)}
        />
      )}

      {loading && <p className="loading-message">Chargement du chapitre...</p>}
      {error && <div className="error-message">Erreur : {error}</div>}

      {!loading && !error && chapterData && chapterData.title ? (
        <article
          className="chapter-content"
          style={
            isGameOver
              ? {
                  filter: "grayscale(1) blur(2px)",
                  pointerEvents: "none",
                  userSelect: "none",
                }
              : {}
          }
        >
          <ChapterHeader
            title={chapterData.title}
            image={chapterData.image}
            onOpenCharacterSheet={openCharacterSheet}
            onOpenRules={openRules}
            onOpenMap={openMap}
            onOpenVehicle={openVehicle}
          />

          {id === "398" ? (
            <EndGameScreen
              onFinish={handleNewGame}
              character={characterData?.nom}
            />
          ) : (
            <section
              className={`chapter-text ${id === "0" ? "first-chapter" : ""}`}
            >
              {renderFormattedText(getPersonalizedText(chapterData.text))}
            </section>
          )}

          {/* Clavier ORION �?" chapitre 412 */}
          {id === "412" && (
            <div
              style={{
                margin: "2rem auto",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <OrionKeypad onSuccess={() => navigate("/chapitre/420")} />
            </div>
          )}

          {/* Image Orion portable �?" chapitre 421 */}
          {id === "421" && <OrionPortableImage />}

          <ChapterStatsRow characterData={characterData} isHit={isHit} />

          {chapterData.combat && (
            <Combat
              combatData={chapterData.combat}
              characterData={characterData}
              setCharacterData={setCharacterData}
              onEnd={(result) => {
                if (chapterData.combat.issue?.[result]?.next) {
                  navigate(
                    `/chapitre/${chapterData.combat.issue[result].next}`
                  );
                } else if (chapterData.combat.issue?.[result]?.isGameOver) {
                  setIsGameOver(true);
                }
              }}
              onPlayerHit={() => {
                setIsHit(true);
                setTimeout(() => setIsHit(false), 300);
              }}
            />
          )}

          {chapterData.diceRoll?.required && (
            <DiceTestSection
              chapterDiceRoll={chapterData.diceRoll}
              testChance={chapterData.testChance}
              testHabilete={chapterData.testHabilete}
              characterData={characterData}
              diceTotal={diceTotal}
              hasRolled={hasRolled}
              onDiceResult={handleDiceResult}
            />
          )}

          <nav className="chapter-choices" aria-label="Choix disponibles">
            <ChoicesList
              chapterId={id}
              chapterData={chapterData}
              characterData={characterData}
              diceTotal={diceTotal}
              onChoiceClick={handleChoiceClick}
            />
          </nav>

          <CharacterSheetButton
            onClick={handleNewGame}
            label="Nouvelle partie"
            icon={<GiCharacter size={22} style={{ verticalAlign: "middle" }} />}
            aria-label="Commencer une nouvelle partie"
          />
        </article>
      ) : (
        !loading &&
        !error && (
          <p className="error-message">
            Chapitre introuvable ou données invalides.
          </p>
        )
      )}

      <ScrollToTopButton />
    </div>
  );
};

export default Chapter;

