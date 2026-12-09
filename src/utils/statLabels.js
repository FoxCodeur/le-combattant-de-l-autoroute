const STAT_LABELS = {
  endurance: "Endurance",
  habilete: "Habileté",
  chance: "Chance",
  blindage: "Blindage",
  credits: "Crédits",
  puissance_De_Feu: "Puissance de feu",
  bidon_Essence: "Bidon d'essence",
  roue_De_Secours: "Roue de secours",
  trousse_Secours: "Trousse de secours",
  trousseSecours: "Trousse de secours",
  clous: "Clous",
  huile: "Huile",
  roquette: "Roquette",
  surcompresseur: "Surcompresseur",
  coup_De_Poing_Americain: "Coup de poing américain",
  gilet_Pare_Balles: "Gilet pare-balles",
  id_card: "Carte d'identité",
  lourde_Chaine: "Lourde chaîne",
  magnum_Taurus: "Magnum Taurus",
  morceau_De_Tuyau_En_Plastique: "Morceau de tuyau en plastique",
  paire_De_Pinces: "Paire de pinces",
  barre_De_Fer: "Barre de fer",
  pneu_A_Plat: "Pneu à plat",
  arbalete: "Arbalète",
};

export function getStatLabel(key) {
  if (!key) return "";
  if (STAT_LABELS[key]) return STAT_LABELS[key];
  const readable = String(key).replace(/_/g, " ").trim();
  return readable.charAt(0).toUpperCase() + readable.slice(1);
}

export default getStatLabel;
