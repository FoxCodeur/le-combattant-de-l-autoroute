# Chapitres spéciaux et codes

## Chapitres avec traitement spécial

Ces chapitres sont codés en dur dans `src/pages/Chapter/Chapter.jsx` :

| Chapitre | Traitement spécial |
| --- | --- |
| **0** | Chapitre d'introduction avec première lettre décorée |
| **358** | Mini-jeu de course avec `RaceGame358` |
| **398** | Écran de fin avec `EndGameScreen` |
| **412** | Mini-jeu du clavier Orion |
| **421** | Mini-jeu de l'Orion portable |

## Codes des mini-jeux

### Chapitre 412 — Clavier Orion

**Code : `431`**

1. Saisir `4`, `3`, `1`.
2. Appuyer sur `ENTER`.
3. En cas de succès, le joueur est redirigé vers le chapitre 420.

Source : `src/components/OrionKeyPads/OrionKeyPads.jsx`

```js
const SECRET_CODE = ["4", "3", "1"];
```

### Chapitre 421 — Orion portable

**Code : `4241`**

1. Saisir `4241`.
2. Cliquer sur `LOGIN`.
3. En cas de succès, le joueur est redirigé vers le chapitre 430.

Source : `src/components/OrionLoginPanel/OrionLoginPanel.jsx`

```js
if (value === "4241") {
  setSuccess(true);
  setError("");
}
```

## Mentions de l'abri et de la carte dans les textes

### Chapitres contenant le mot « abri »

`4, 68, 97, 102, 197, 203, 241, 295, 317, 420`

### Chapitres contenant le mot « carte »

`0, 9, 103, 122, 142, 206, 351, 435`

La carte du jeu (`GameMapModal`) est accessible depuis tous les chapitres via le bouton « Carte du jeu ». Elle n'est donc liée à aucun numéro de chapitre particulier.
