import React, { useState, useEffect, useRef } from "react";
import DiceRoll from "../DiceRoll/DiceRoll";
import motorCarSound from "../../assets/sons/motorCar.mp3";
import jaguarImg from "../../assets/images/jaguar.webp";
import interceptorImg from "../../assets/images/interceptorCurse.webp";
import "./RaceGame358.scss";

const MAX_SCORE = 24;

const RaceGame358 = ({ chapterData, navigate }) => {
  const [raceStep, setRaceStep] = useState(0);
  const [jaguarScore, setJaguarScore] = useState(0);
  const [interceptorScore, setInterceptorScore] = useState(0);
  const [raceLog, setRaceLog] = useState([]);
  const [isRolling, setIsRolling] = useState(false);
  const [raceFinished, setRaceFinished] = useState(false);

  // Flamme effet
  const [showJaguarFlame, setShowJaguarFlame] = useState(false);
  const [showInterceptorFlame, setShowInterceptorFlame] = useState(false);

  // Effet +X flottant
  const [floatingScore, setFloatingScore] = useState({
    value: null,
    vehicle: null,
    key: 0,
  });

  const motorCarAudioRef = useRef(null);

  const currentVehicle = raceStep % 2 === 0 ? "Jaguar Type-E" : "Interceptor";

  useEffect(() => {
    if (
      !raceFinished &&
      (jaguarScore >= MAX_SCORE || interceptorScore >= MAX_SCORE)
    ) {
      setRaceFinished(true);
      setTimeout(() => {
        let winner;
        if (jaguarScore >= MAX_SCORE && interceptorScore >= MAX_SCORE) {
          winner = raceStep % 2 === 1 ? "Jaguar" : "Interceptor";
        } else if (jaguarScore >= MAX_SCORE) {
          winner = "Jaguar";
        } else {
          winner = "Interceptor";
        }
        if (winner === "Jaguar") {
          const loseChoice = chapterData.choices.find((c) =>
            c.label.toLowerCase().includes("perd")
          );
          if (loseChoice) navigate(`/chapitre/${loseChoice.next}`);
        } else {
          const winChoice = chapterData.choices.find((c) =>
            c.label.toLowerCase().includes("emport")
          );
          if (winChoice) navigate(`/chapitre/${winChoice.next}`);
        }
      }, 1600);
    }
  }, [
    jaguarScore,
    interceptorScore,
    raceFinished,
    chapterData,
    navigate,
    raceStep,
  ]);

  const playMotorCarSound = () => {
    if (motorCarAudioRef.current) {
      motorCarAudioRef.current.currentTime = 0;
      motorCarAudioRef.current.play();
    }
  };

  const handleRaceRoll = (score) => {
    setIsRolling(false);
    if (raceFinished) return;
    playMotorCarSound();

    const floatingKey = Date.now();

    if (raceStep % 2 === 0) {
      setShowJaguarFlame(true);
      setTimeout(() => setShowJaguarFlame(false), 550);
      const newScore = jaguarScore + score;
      setJaguarScore(newScore);
      setRaceLog((prevLog) => [
        ...prevLog,
        `Jaguar Type-E : +${score} (total ${
          newScore > MAX_SCORE ? MAX_SCORE : newScore
        })`,
      ]);
      setFloatingScore({
        value: `+${score}`,
        vehicle: "jaguar",
        key: floatingKey,
      });
    } else {
      setShowInterceptorFlame(true);
      setTimeout(() => setShowInterceptorFlame(false), 550);
      const newScore = interceptorScore + score;
      setInterceptorScore(newScore);
      setRaceLog((prevLog) => [
        ...prevLog,
        `Interceptor : +${score} (total ${
          newScore > MAX_SCORE ? MAX_SCORE : newScore
        })`,
      ]);
      setFloatingScore({
        value: `+${score}`,
        vehicle: "interceptor",
        key: floatingKey,
      });
    }
    setRaceStep((prev) => prev + 1);

    setTimeout(
      () => setFloatingScore({ value: null, vehicle: null, key: floatingKey }),
      850
    );
  };

  // Position du véhicule sur la barre (centre aligné sur la barre)
  const carLeft = (score) => {
    const cappedScore = Math.min(score, MAX_SCORE);
    const percent = cappedScore / MAX_SCORE;
    const MAX_PERCENT = 1.0; // 100% max
    const effectivePercent = percent * MAX_PERCENT;
    // On veut que l'ARRIERE de la voiture soit aligné sur la barre
    // Si la voiture fait 110px de large, l'arrière c'est left (donc pas de offset)
    // Mais pour ne pas dépasser, on limite à 100% - carWidth/barWidth
    return `calc(${effectivePercent * 100}% - 110px)`; // 110px = largeur de la voiture
  };

  // Position du score : il suit l'arrière du véhicule (donc left = carLeft(score))
  const scoreStyle = (score) => ({
    left: carLeft(score),
    top: "0px",
    position: "absolute",
    zIndex: 3,
    fontWeight: "bold",
    color: "#fff",
    textShadow: "0 2px 8px #000",
    fontSize: "1.05rem",
    whiteSpace: "nowrap",
    pointerEvents: "none",
    transition: "left 0.6s cubic-bezier(0.4,0,0.2,1)",
  });

  // Largeur de la barre
  const barWidth = (score) =>
    `${(Math.min(score, MAX_SCORE) / MAX_SCORE) * 100}%`;

  return (
    <section className="race-game358">
      <audio
        ref={motorCarAudioRef}
        src={motorCarSound}
        preload="auto"
        style={{ display: "none" }}
      />

      <h2>
        Course&nbsp;: <span className="vehicule-name">Jaguar Type-E</span> vs{" "}
        <span className="vehicule-name">Interceptor</span>
      </h2>
      <p>
        Lancez le dé pour la <strong>{currentVehicle}</strong>.
      </p>
      <div className="race-progress-bars">
        {/* Jaguar */}
        <div className="race-progress-row">
          <span className="vehicule-name">Jaguar Type-E.</span>
          <div className="race-bar-and-car">
            <div className="race-bar-outer">
              <div
                className="race-bar-inner jaguar"
                style={{
                  width: barWidth(jaguarScore),
                }}
              />
              <span className="race-bar-score" style={scoreStyle(jaguarScore)}>
                {jaguarScore > MAX_SCORE ? MAX_SCORE : jaguarScore}
              </span>
            </div>
            <div className="race-car-track">
              <div
                className="race-car-img jaguar"
                style={{ left: carLeft(jaguarScore) }}
              >
                <div className={`car-flame ${showJaguarFlame ? "active" : ""}`}>
                  <div className="flame-inner" />
                  <div className="flame-glow" />
                </div>
                {floatingScore.value && floatingScore.vehicle === "jaguar" && (
                  <span key={floatingScore.key} className="floating-score">
                    {floatingScore.value}
                  </span>
                )}
                <img
                  src={jaguarImg}
                  alt="Jaguar Type-E"
                  className="car-image"
                />
              </div>
            </div>
          </div>
        </div>
        {/* Interceptor */}
        <div className="race-progress-row">
          <span className="vehicule-name">Interceptor-V8</span>
          <div className="race-bar-and-car">
            <div className="race-bar-outer">
              <div
                className="race-bar-inner interceptor"
                style={{
                  width: barWidth(interceptorScore),
                }}
              />
              <span
                className="race-bar-score"
                style={scoreStyle(interceptorScore)}
              >
                {interceptorScore > MAX_SCORE ? MAX_SCORE : interceptorScore}
              </span>
            </div>
            <div className="race-car-track">
              <div
                className="race-car-img interceptor"
                style={{ left: carLeft(interceptorScore) }}
              >
                <div
                  className={`car-flame ${
                    showInterceptorFlame ? "active" : ""
                  }`}
                >
                  <div className="flame-inner" />
                  <div className="flame-glow" />
                </div>
                {floatingScore.value &&
                  floatingScore.vehicle === "interceptor" && (
                    <span key={floatingScore.key} className="floating-score">
                      {floatingScore.value}
                    </span>
                  )}
                <img
                  src={interceptorImg}
                  alt="Interceptor"
                  className="car-image"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {!raceFinished && (
        <div className="dice-roll-container">
          <DiceRoll
            numberOfDice={1}
            onResult={handleRaceRoll}
            disabled={isRolling}
          />
        </div>
      )}
      <ul>
        {raceLog.map((log, idx) => {
          const match = log.match(/^(.*?) : ([^()]+)\(total (\d+)\)$/);
          if (match) {
            return (
              <li key={idx}>
                <span className="vehicule-name">{match[1]}</span>
                {" : "}
                {match[2]}
                <span className="vehicule-total">
                  (total {match[3] > MAX_SCORE ? MAX_SCORE : match[3]})
                </span>
              </li>
            );
          }
          return <li key={idx}>{log}</li>;
        })}
      </ul>
      <p className="score-summary">
        <span className="vehicule-name">Jaguar Type-E</span> :{" "}
        <span className="vehicule-score">
          {jaguarScore > MAX_SCORE ? MAX_SCORE : jaguarScore}
        </span>{" "}
        / <span className="vehicule-name">Interceptor</span> :{" "}
        <span className="vehicule-score">
          {interceptorScore > MAX_SCORE ? MAX_SCORE : interceptorScore}
        </span>
      </p>
      {raceFinished && (
        <div className="race-result">
          Résultat&nbsp;:{" "}
          {jaguarScore >= MAX_SCORE && interceptorScore >= MAX_SCORE
            ? raceStep % 2 === 1
              ? "La Jaguar l'emporte !"
              : "Votre Interceptor l'emporte !"
            : jaguarScore >= MAX_SCORE
            ? "La Jaguar l'emporte !"
            : "Votre Interceptor l'emporte !"}
        </div>
      )}
    </section>
  );
};

export default RaceGame358;
