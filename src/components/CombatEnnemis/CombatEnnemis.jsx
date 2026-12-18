
import React from "react";
import { FaHeart } from "react-icons/fa";
import { GiPistolGun, GiBroadsword, GiRaceCar } from "react-icons/gi";
import "./CombatEnnemi.scss";

const getLeftIcon = (type) => {
  switch (type) {
    case "tir":
      return <GiPistolGun color="#90caf9" style={{ marginRight: "0.3em" }} />;

    case "corps-à-corps":
      return <GiBroadsword color="#90caf9" style={{ marginRight: "0.3em" }} />;

    case "motorisé":
      return (
        <GiRaceCar className="racecar-icon" style={{ marginRight: "0.3em" }} />
      );

    default:
      return (
        <GiBroadsword
          color="#90caf9"
          size={18}
          style={{ marginRight: "0.3em" }}
        />
      );
  }
};

const CombatEnnemis = ({
  ennemis,
  type,
  activeIdx,
  selectEnemy,
  highlightLostHp,
  enemyHitAnimation,
}) => {
  if (!Array.isArray(ennemis) || ennemis.length === 0) return null;

  const typeCombat = (type || "").trim().toLowerCase();

  return (
    <section className="combat-ennemis">
      <h2 className="combat-title">
        Ennemi{ennemis.length > 1 ? "s" : ""} à affronter&nbsp;:
      </h2>

      <div className="ennemis-list">
        {ennemis.map((ennemi, idx) => {
          const isSelected = activeIdx === idx;
          const lostHp = highlightLostHp ? ennemi.lostHp : 0;
          const isHit = enemyHitAnimation?.idx === idx;

          let leftValue;
          let rightValue;

          if (typeCombat === "motorisé" || typeCombat === "motorise") {
            leftValue = ennemi.puissance ?? 0;
            rightValue = ennemi.currentBlindage ?? ennemi.blindage;
          } else {
            leftValue = ennemi.habilete ?? 0;
            rightValue = ennemi.currentEndurance ?? ennemi.endurance;
          }

          return (
            <div
              key={idx}
              className={`ennemi-card${isSelected ? " selected" : ""}`}
              data-enemi-idx={idx}
              onClick={() => selectEnemy(idx)}
              style={
                isSelected
                  ? {
                      borderColor: "#ffcc00",
                      boxShadow: "0 0 12px #ffcc0080",
                    }
                  : {}
              }
            >
              <div className="ennemi-image-wrapper">
                <img
                  key={`${idx}-${isHit ? enemyHitAnimation.key : 0}`}
                  src={ennemi.image}
                  alt={ennemi.nom}
                  className={`ennemi-image${isHit ? " enemy-hit" : ""}`}
                  onError={(e) => {
                    const defaultSrc = "/images/ennemis/default.webp";

                    if (!e.target.src.endsWith(defaultSrc)) {
                      e.target.src = defaultSrc;
                    }
                  }}
                />
              </div>

              <div className="ennemi-info">
                <h3 className="ennemi-name">{ennemi.nom}</h3>

                {ennemi.clan && (
                  <div className="ennemi-clan">
                    <span className="clan-label">Clan :</span>{" "}
                    <span className="clan-value">{ennemi.clan}</span>
                  </div>
                )}

                <div
                  className="ennemi-stats"
                  style={{ justifyContent: "space-between" }}
                >
                  <span className="ennemi-stat habilete">
                    {getLeftIcon(typeCombat)}
                    {leftValue}
                  </span>

                  <span
                    className={`ennemi-stat endurance${
                      lostHp > 0 ? " lost-hp" : ""
                    }`}
                    style={{ position: "relative" }}
                  >
                    <span
                      className={`heart-icon${
                        lostHp > 0 ? " heart-animate" : ""
                      }`}
                    >
                      <FaHeart
                        color="#ff3860"
                        size={22}
                        style={{ marginRight: "0.3em" }}
                      />
                    </span>

                    {rightValue}

                    {lostHp > 0 && (
                      <span className="lost-hp-effect">-{lostHp}</span>
                    )}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default CombatEnnemis;
