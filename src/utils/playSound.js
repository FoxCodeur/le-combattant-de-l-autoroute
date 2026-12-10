// ============================================================
// Utilitaire de lecture de son ponctuel (one-shot).
// Remplace les `new Audio(url).play()` éparpillés dans les
// composants : centralise la gestion des erreurs (le navigateur
// bloque souvent l'audio avant la première interaction) et évite
// les promesses non gérées.
// ============================================================

/**
 * Joue un son ponctuel.
 * @param {string} src - URL ou import du fichier audio (mp3, wav…)
 * @param {number} [volume=0.5] - Volume entre 0 et 1
 */
export function playSound(src, volume = 0.5) {
  if (!src || typeof window === "undefined") return;
  try {
    const audio = new Audio(src);
    audio.volume = volume;
    // play() retourne une Promise qui peut être rejetée (autoplay policy)
    const promise = audio.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch(() => {
        /* audio bloqué par le navigateur : on ignore silencieusement */
      });
    }
  } catch {
    /* environnement sans support audio : on ignore */
  }
}

export default playSound;
