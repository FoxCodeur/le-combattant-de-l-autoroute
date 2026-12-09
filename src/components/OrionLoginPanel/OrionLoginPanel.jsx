import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./OrionLoginPanel.scss";
import keyboardSound from "../../assets/sons/keyboard.mp3";
import doorUnlockSound from "../../assets/sons/doorUnlock.mp3";

const OrionLoginPanel = () => {
  const [value, setValue] = useState("");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const audioRef = useRef(null);
  const unlockRef = useRef(null);
  const navigate = useNavigate();

  // Limite à 4 chiffres et joue le son clavier
  const handleChange = (e) => {
    let input = e.target.value.replace(/\D/g, "");
    if (input.length > 4) input = input.slice(0, 4);
    setValue(input);

    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    }
  };

  // Vérifie le code
  const handleLogin = () => {
    if (value === "4241") {
      setSuccess(true);
      setError("");
    } else {
      setError("Code incorrect — accès refusé.");
    }
  };

  // Joue le son de déverrouillage quand success devient true
  useEffect(() => {
    if (success && unlockRef.current) {
      unlockRef.current.currentTime = 0;
      unlockRef.current.play();
      // Après le son, redirige vers chapitre 430
      // 1200ms = laisse le temps au son d'être entendu
      setTimeout(() => {
        navigate("/chapitre/430");
      }, 1200);
    }
  }, [success, navigate]);

  return (
    <div className="orion-login-panel">
      <audio ref={audioRef} src={keyboardSound} />
      <audio ref={unlockRef} src={doorUnlockSound} />
      {success ? (
        <div className="orion-success-box">
          <span className="orion-success-text">SUCCESS</span>
        </div>
      ) : (
        <>
          <div className="orion-login-title">AUTHENTICATION</div>
          <input
            type="password"
            className="orion-login-input"
            value={value}
            onChange={handleChange}
            name="authcode"
            id="authcode"
            placeholder="Code à 4 chiffres"
            autoComplete="off"
            autoFocus
            maxLength={4}
            pattern="\d{4}"
            inputMode="numeric"
          />
          <button
            className="orion-login-btn"
            onClick={handleLogin}
            disabled={value.length !== 4}
          >
            LOGIN
          </button>
          {error && <p className="orion-login-error">{error}</p>}
        </>
      )}
    </div>
  );
};

export default OrionLoginPanel;
