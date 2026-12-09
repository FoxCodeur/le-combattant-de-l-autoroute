# Récapitulatif — tous les messages du jeu

Base : 44 fichiers `src/`, 415 chapitres JSON, 3 fiches (Skarr, Nyx, Gutz).

## 1. Notifications de stats (`+N Type` / `-N Type`)
21 clés à libeller proprement (affichées brutes avec `_` aujourd'hui) :
- Stats : `endurance, chance, blindage, habilete, credits, puissance_De_Feu`
- Objets : `bidon_Essence, roue_De_Secours, trousse_Secours` (+ alias `trousseSecours`), `clous, huile, roquette, surcompresseur, coup_De_Poing_Americain, gilet_Pare_Balles, id_card, lourde_Chaine, magnum_Taurus, morceau_De_Tuyau_En_Plastique, paire_De_Pinces`
- ✅ Corrigé : dés à effet direct affichent désormais `-N {Stat}` ; ch. 121 corrigé (`subtract`).

## 2. Page chapitre (générique)
- `Chargement du chapitre...` · `Erreur : {error}` · `Chapitre introuvable ou données invalides.`
- `Titre manquant` · `Chargement de la fiche personnage...` · `Aucune donnée personnage.`
- Boutons : `Fiche du personnage` · `Règles du jeu` · `Carte du jeu` · `Véhicule : Interceptor` · `Nouvelle partie`
- Stats : `Endurance`, `Blindage` ; inventaire : `Roquette, Clous, Bidon d'essence, Roue de secours, Surcompresseur` (+ infobulles)

## 3. Dés et tests
- `Lancer les dés` · `Lancer en cours...` · `Résultat :` · `Résultat du lancer : {total}`

- `Veuillez lancer les dés pour continuer.` · `Veuillez lancer le dé pour continuer.`
- Descriptions de tests (données) : 39 tests Chance, 27 tests Habileté, 8 variantes uniques (dont 2 tronquées : « inférieur ou égal » sans cible).

## 4. Combat (31 chapitres : tir ×10, motorisé ×16, corps-à-corps ×5)
- `Ennemi(s) à affronter :` · `Clan :`
- `Ton score : X / Score ennemi : Y — Tu touches l'ennemi !` / `— L'ennemi te touche !` / `— Égalité ! Relance les dés.`
- `L'ennemi est vaincu ! Sélectionne-en un autre si possible.`
- Récaps : `Blindage véhicule / Endurance joueur / Blindage ennemi / Puissance ennemi / Endurance ennemi / Habileté ennemi`
- Issues (4 textes) : « Vous sortez vainqueur du duel. » · « Vous sortez vainqueur de cette lutte... » · « Vous avez succombé à vos blessures. Fin de l'aventure. » · « Vous sombrez dans l'inconscience... »

## 5. Course ch. 358
- `Course : Jaguar Type-E vs Interceptor` · `Lancez le dé pour la {véhicule}.`
- Journal : `Jaguar Type-E : +{n} (total {n})` / `Interceptor : +{n} (total {n})` · `+{n}` flottant
- `Résultat : La Jaguar l'emporte !` / `Votre Interceptor l'emporte !`

## 6. Modales
- **Game Over** : image `Game Over` + bouton `Nouvelle partie` (aucun texte de mort)
- **Véhicule** : `Modèle : Ford Falcon` · `Moteur : V8, avec kit supercharger`
- **Carte** : `Carte du jeu`
- **Règles** : titre `Règles du jeu` + texte `rulesText` (~800 mots, à traduire en bloc)
- **Fiche personnage** : `Caractéristiques, Habilete, Endurance, Chance, Blindage, Équipement, Interceptor, Accessoires`

## 7. Accueil
- `Le Livre Dont Vous Êtes Le Héros` · `Plongez dans l'aventure et faites vos choix pour écrire votre histoire !` · `Commencer`
- `Visites : {n}` · `Chargement des visites...` · `Impossible de récupérer le nombre de visites.`
- Cartes ×3 : `SKARR / NYX / GUTZ`, `Âge : {n} ans`, descriptions ×3, bouton `New Game`

## 8. Orion (ch. 412 et 421)
- Clavier : aucun texte visible ; aria `Touche {touche}`, `Lumière jaune/rouge`, points `•`
- Portable : `Cliquer pour sortir de veille` · alertes `Accès autorisé !` / `Accès refusé !` (code mort, incohérent)
- Login : `AUTHENTICATION` · `Code à 4 chiffres` · `LOGIN` · `SUCCESS`

## 9. Fin de partie (ch. 398)
- `Suivant` · `Voir la conclusion` · `{n} / {total}` · `Terminer / Recommencer`
- Épilogues ×2 (normal et Gutz)

## 10. Erreurs de chargement (API)
- `Impossible de se connecter au serveur.` · `Chapitre introuvable (code {n})` · `Le chapitre demandé est introuvable ou endommagé.`
- `Fiche personnage introuvable (code {n})` · `La fiche personnage est introuvable ou endommagée.` · `Erreur inconnue` (repli)

## 11. Divers
- Pied de page : `Mentions légales` (+ aria `Accueil, LinkedIn, GitHub`) ; page Mentions légales : titres de sections + `← Revenir à la page précédente`
- Bouton retour haut : aria `Remonter en haut de la page`
- `Nav.jsx` (Logan's_Run, Lexique…) : code mort, non monté → à exclure

**Hors messages d'interface** (contenu JSON) : titres/textes/libellés des 415 chapitres, noms/clans des ennemis, `{hero}` remplacé par le nom du personnage.

