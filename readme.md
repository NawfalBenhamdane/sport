# Brief Claude Code — App de suivi d'entraînement + nutrition

> PWA perso à installer sur l'écran d'accueil iPhone (même logique que "Le Carnet").
> Offline-first, mono-utilisateur, pas de compte, pas de backend pour la v1.

---

## 🚀 Lancer & déployer

```bash
npm install
npm run icons     # génère les icônes PWA (192/512/maskable + apple-touch)
npm run dev       # dev local : http://localhost:5173/sport/
npm run build     # build de prod dans dist/
npm run preview   # sert le build : http://localhost:4173/sport/
```

**Déploiement (GitHub Pages, page projet)** : pousser sur `main` → le workflow
`.github/workflows/deploy.yml` build et publie automatiquement. Active *Settings →
Pages → Source : GitHub Actions* sur le repo. L'app sera servie sous `…github.io/sport/`.
Le chemin est fixé par `base: '/sport/'` dans `vite.config.ts` (= nom du repo ;
une seule ligne à changer si tu le renommes).

**Installer sur iPhone** : ouvrir l'URL dans Safari → *Partager* → *Sur l'écran d'accueil*.

> Stack : React + Vite + TypeScript + Tailwind v4 · `vite-plugin-pwa` · `idb` (IndexedDB) ·
> `recharts`. Thème clair verre dépoli par défaut, accent bleu iOS, toggle clair/sombre.

---

## 1. Objectif

Une appli web (PWA) qui me sert de carnet de muscu et de journal alimentaire au quotidien. Je l'ouvre, je vois la séance du jour, je coche les exos, je note le poids/reps de chaque série, et l'appli me rappelle ce que j'avais fait la dernière fois pour que je progresse. À côté, je note vite fait ce que je mange et je suis mes protéines.

Contrainte clé : **utilisable d'une main à la salle**, écran qui peut être tactile-friendly (gros boutons, pas de petits champs fragiles), lisible même avec les mains moites.

---

## 2. Stack recommandée

- **React + Vite** + **TypeScript**
- **Tailwind CSS** pour le style
- **PWA** : manifest + service worker (vite-plugin-pwa), installable sur iOS, fonctionne offline
- **Stockage local** :
  - `localStorage` pour le programme et les réglages (petit, simple)
  - `IndexedDB` (via `idb`) pour l'historique des séances et les photos/journal (volumes plus gros)
- Pas de backend en v1. (Option v2 : Supabase pour sync multi-appareils — voir roadmap.)
- Graphiques simples : `recharts` (ou un petit SVG maison) pour la progression par exo.

---

## 3. Programme à précharger (données de base)

Découpage **Push / Pull / Lower / Upper**, 4 séances/semaine, focus haut du corps.

À précharger sous forme de constante (JSON) éditable dans l'appli. Format proposé :

```json
{
  "program": {
    "name": "Upper Focus 4j",
    "sessions": [
      {
        "id": "push",
        "name": "Push — poitrine / épaules / triceps",
        "exercises": [
          { "id": "dc-barre",      "name": "Développé couché barre",        "sets": 4, "repRange": "6-8",   "schema": "bench-press" },
          { "id": "dc-incline-hlt","name": "Développé incliné haltères",     "sets": 4, "repRange": "8-10",  "schema": "incline-press" },
          { "id": "militaire",     "name": "Développé militaire",            "sets": 3, "repRange": "8-10",  "schema": "overhead-press" },
          { "id": "elev-lat",      "name": "Élévations latérales",           "sets": 4, "repRange": "12-15", "schema": "lateral-raise" },
          { "id": "dips",          "name": "Dips (ou développé machine)",    "sets": 3, "repRange": "10",    "schema": "dips" },
          { "id": "tri-poulie",    "name": "Extension triceps poulie",       "sets": 3, "repRange": "12",    "schema": "triceps-pushdown" }
        ]
      },
      {
        "id": "pull",
        "name": "Pull — dos / biceps / arrière d'épaules",
        "exercises": [
          { "id": "tractions",     "name": "Tractions ou tirage vertical",   "sets": 4, "repRange": "6-10",  "schema": "lat-pulldown" },
          { "id": "rowing",        "name": "Rowing barre (ou machine)",      "sets": 4, "repRange": "8-10",  "schema": "barbell-row" },
          { "id": "tirage-horiz",  "name": "Tirage horizontal prise serrée", "sets": 3, "repRange": "10-12", "schema": "seated-row" },
          { "id": "face-pull",     "name": "Face pull",                      "sets": 3, "repRange": "15",    "schema": "face-pull" },
          { "id": "curl-barre",    "name": "Curl barre",                     "sets": 3, "repRange": "8-10",  "schema": "biceps-curl" },
          { "id": "curl-incline",  "name": "Curl incliné haltères",          "sets": 3, "repRange": "12",    "schema": "incline-curl" }
        ]
      },
      {
        "id": "lower",
        "name": "Lower — jambes (maintien)",
        "exercises": [
          { "id": "squat",         "name": "Squat",                          "sets": 4, "repRange": "6-8",   "schema": "squat" },
          { "id": "sdt-roumain",   "name": "Soulevé de terre roumain",       "sets": 3, "repRange": "8-10",  "schema": "rdl" },
          { "id": "presse",        "name": "Presse à cuisses",               "sets": 3, "repRange": "12",    "schema": "leg-press" },
          { "id": "leg-curl",      "name": "Leg curl",                       "sets": 3, "repRange": "12",    "schema": "leg-curl" },
          { "id": "mollets",       "name": "Mollets debout",                 "sets": 4, "repRange": "15",    "schema": "calf-raise" }
        ]
      },
      {
        "id": "upper",
        "name": "Upper — rappel haut du corps + bras",
        "exercises": [
          { "id": "dc-incline-mach","name": "Développé incliné machine",     "sets": 4, "repRange": "8-10",  "schema": "incline-press" },
          { "id": "tirage-horiz-2", "name": "Tirage horizontal",             "sets": 4, "repRange": "8-10",  "schema": "seated-row" },
          { "id": "elev-lat-2",     "name": "Élévations latérales",          "sets": 4, "repRange": "15",    "schema": "lateral-raise" },
          { "id": "dev-epaules",    "name": "Développé épaules machine",     "sets": 3, "repRange": "10",    "schema": "overhead-press" },
          { "id": "superset-bras",  "name": "Curl + extension triceps (superset)", "sets": 3, "repRange": "12", "schema": "biceps-curl" }
        ]
      }
    ]
  }
}
```

Planning conseillé : Lundi Push / Mardi Pull / Jeudi Lower / Vendredi Upper (l'appli n'impose pas les jours, je choisis ma séance).

---

## 4. Fonctionnalités (v1)

### 4.1 Écran d'accueil
- Sélecteur de séance (Push / Pull / Lower / Upper) sous forme de gros boutons.
- Petit rappel "dernière fois faite il y a X jours".

### 4.2 Écran de séance (le cœur)
Pour chaque exercice :
- Le **schéma SVG** du mouvement (voir section 5) + le nom.
- Les séries listées (ex. 4 séries). Pour chaque série : un champ **poids (kg)** + un champ **reps**, et une **case à cocher** "série faite".
- En dessous de chaque champ, afficher en gris **la perf de la dernière séance** pour ce même exo ("dernière fois : 60 kg × 8"). C'est l'élément central pour la surcharge progressive.
- Quand toutes les séries d'un exo sont cochées → l'exo passe en "validé" (visuel barré/vert).
- Bouton "Terminer la séance" → enregistre tout dans l'historique avec la date.

### 4.3 Journal nutrition
- Saisie rapide d'un repas : texte libre + quantité de protéines estimée (champ numérique).
- **Compteur de protéines du jour** avec un objectif réglable (par défaut : me laisser entrer mon poids et calculer ~1,8 g/kg comme cible).
- Liste des repas du jour, possibilité de supprimer/éditer.

### 4.4 Historique / progression
- Vue par exercice : un petit graphe de l'évolution du poids max (ou volume) dans le temps.
- Liste des séances passées, consultables.

### 4.5 Réglages
- Éditer le programme (ajouter/retirer un exo, changer séries/reps).
- Définir poids de corps + objectif protéines.
- Export/import des données en JSON (sauvegarde manuelle, vu qu'on est en local).

---

## 5. Schémas des exercices (SVG générés)

**Style à respecter** pour tous les schémas :
- Figure de **profil, minimaliste** (tête = cercle, corps/membres = traits épais arrondis).
- Le matériel suggéré simplement : barre = trait horizontal avec 2 disques (cercles) aux bouts ; haltère = petit haltère ; poulie/machine = un rectangle/câble basique.
- Une **flèche** indiquant le sens principal du mouvement.
- `viewBox="0 0 120 120"`, traits en `stroke="currentColor"` (pour s'adapter au thème clair/sombre), `fill="none"` sauf disques/tête.
- Épaisseur de trait ~5, bords arrondis (`stroke-linecap="round"`, `stroke-linejoin="round"`).
- Chaque schéma est un petit composant React qui prend une `className` (taille/couleur).

> Note honnête : ces schémas sont des **repères mémoire**, pas des tutos de technique. Associer à chaque exo une ligne de texte "cue" en plus (ex. "coudes ~45°, descente contrôlée") améliore le rappel. Prévoir un champ `cue` optionnel dans les données d'exercice.

### Exemple 1 — Développé couché (`bench-press`)
```svg
<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5"
     stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <!-- banc -->
  <line x1="20" y1="95" x2="100" y2="95" />
  <line x1="30" y1="95" x2="30" y2="110" />
  <line x1="90" y1="95" x2="90" y2="110" />
  <!-- corps allongé -->
  <circle cx="30" cy="80" r="8" fill="currentColor" stroke="none" />
  <line x1="38" y1="84" x2="92" y2="88" />
  <!-- bras qui poussent -->
  <line x1="60" y1="86" x2="62" y2="55" />
  <!-- barre + disques -->
  <line x1="42" y1="50" x2="82" y2="50" />
  <circle cx="42" cy="50" r="7" fill="currentColor" stroke="none" />
  <circle cx="82" cy="50" r="7" fill="currentColor" stroke="none" />
  <!-- flèche de poussée -->
  <line x1="100" y1="70" x2="100" y2="40" stroke-width="4" />
  <polyline points="95,46 100,38 105,46" stroke-width="4" />
</svg>
```

### Exemple 2 — Tirage vertical (`lat-pulldown`)
```svg
<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5"
     stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <!-- barre haute + câble -->
  <line x1="35" y1="20" x2="85" y2="20" />
  <circle cx="35" cy="20" r="6" fill="currentColor" stroke="none" />
  <circle cx="85" cy="20" r="6" fill="currentColor" stroke="none" />
  <line x1="60" y1="20" x2="60" y2="32" />
  <!-- tête -->
  <circle cx="60" cy="42" r="8" fill="currentColor" stroke="none" />
  <!-- bras vers la barre -->
  <line x1="54" y1="40" x2="40" y2="24" />
  <line x1="66" y1="40" x2="80" y2="24" />
  <!-- tronc + jambes assises -->
  <line x1="60" y1="50" x2="60" y2="82" />
  <line x1="60" y1="82" x2="82" y2="82" />
  <line x1="60" y1="82" x2="55" y2="105" />
  <!-- flèche de traction vers le bas -->
  <line x1="100" y1="40" x2="100" y2="68" stroke-width="4" />
  <polyline points="95,62 100,70 105,62" stroke-width="4" />
</svg>
```

### À générer dans le même style
`incline-press`, `overhead-press`, `lateral-raise`, `dips`, `triceps-pushdown`,
`barbell-row`, `seated-row`, `face-pull`, `biceps-curl`, `incline-curl`,
`squat`, `rdl`, `leg-press`, `leg-curl`, `calf-raise`.

Stocker tous les schémas dans un seul fichier `ExerciseSchema.tsx` exportant un composant qui mappe la clé `schema` → le bon SVG, avec un fallback générique (silhouette + point d'interrogation) si la clé est inconnue.

---

## 6. Direction UI / design

- **Mobile-first**, pensé pour iPhone, plein écran en mode PWA (pas de barre Safari).
- **Thème sombre par défaut** (confortable à la salle, économe en batterie OLED), bascule clair/sombre dans les réglages.
- Typo nette et grande, contrastes francs. Boutons d'au moins ~48px de haut (cibles tactiles).
- Une couleur d'accent unique (au choix, je modifierai) pour les états "validé" et les actions principales.
- Transitions discrètes, pas de fioritures qui ralentissent. La séance doit être instantanée à utiliser entre deux séries.
- Le `manifest.json` : nom, icône (placeholder OK), `display: standalone`, `theme_color`, `background_color`.

---

## 7. Roadmap

**v1 (ce brief)** : programme préchargé, logging séance avec rappel perf précédente, cases à cocher, schémas SVG, journal nutrition + compteur protéines, historique/progression, export JSON, PWA offline.

**v2 (plus tard)** :
- Slot photo/vidéo perso par exo (capture caméra → stockée en IndexedDB) en complément des schémas.
- Sync multi-appareils via Supabase (auth simple, tables `sessions`, `logs`, `meals`).
- Minuteur de repos entre les séries.
- Suggestion automatique de charge ("la dernière fois tu as réussi 4×8, tente +2,5 kg").

---

## 8. Prompt de démarrage (à coller dans Claude Code)

> Construis une PWA React + Vite + TypeScript + Tailwind selon le brief `brief-app-muscu.md` (joint). Commence par : (1) le setup Vite + PWA installable iOS offline, (2) le modèle de données et le stockage (localStorage pour le programme, IndexedDB via `idb` pour l'historique et la nutrition), (3) l'écran de séance avec logging poids/reps, cases à cocher et rappel de la perf précédente, (4) le composant `ExerciseSchema` avec les 2 SVG fournis + génère les autres dans le même style, (5) le journal nutrition avec compteur de protéines, (6) l'historique avec graphe par exo, (7) l'export/import JSON. Précharge le programme "Upper Focus 4j" donné dans le brief. Thème sombre par défaut, mobile-first, gros boutons tactiles. Travaille par étapes et montre-moi le résultat à chaque grande brique avant de continuer.