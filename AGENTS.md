# Accord : guide pour reprendre le projet

Appli de piano à notes qui tombent : elle écoute le joueur (micro, piano USB, clavier) et le corrige. À lire avant toute modification, avec [JOURNAL.md](JOURNAL.md) (historique, causes, points ouverts). **Après chaque changement, mettre à jour JOURNAL.md**, et ce guide si l'architecture ou un réglage bouge.

## Règles du projet

- Tout le code est dans `index.html` : HTML, CSS et JavaScript, sans dépendance ni compilation. Interface et commentaires en français.
- Tout ce qui arrive sur `main` est publié sur https://boulmaxx-dotcom.github.io/accord-piano/ (`.github/workflows/pages.yml`). Travailler sur une branche, vérifier, puis fusionner.
- L'usage principal : un vrai piano acoustique, écouté par le micro d'un téléphone, appli ajoutée à l'écran d'accueil. Tester en largeur de téléphone (paysage 844 × 390).
- Le joueur ne lit pas les noms de notes : montrer les choses sur les touches. Les noms sont un réglage, éteint par défaut.
- Dépôt public : aucune donnée personnelle.

## Fichiers

| Chemin | Rôle |
|---|---|
| `index.html` | toute l'appli |
| `midi/*.mid`, `midi/catalog.json` | playlist ; le catalogue est chargé au démarrage. Il est produit par un outil extérieur au dépôt : un champ ajouté à la main serait écrasé |
| `samples/piano/*.mp3` | piano Salamander (Yamaha C5), une note toutes les 3 touches, CC-BY 3.0 |
| `essais/` | scripts d'essai avec faux micro |

## Carte du code (`index.html`, chercher ces noms)

- **Morceaux** : `LESSONS`, `build`. Une note : `{m: hauteur MIDI, b: début, d: durée, h: 'L'|'R', v: vélocité, sd: durée sonore avec pédale}`. `b` et `d` sont en temps, à `bpm`.
- **État** : `S` = réglages (mode, main, tempo, boucle, zoom, noms). `P` = partie en cours (`pos`, `res[i]` par note, `err`, `errs`, `v` = allure du joueur). `res[i]` : `ok`, `miss`, `wrong[]`, `unv` (acceptée sans être vérifiée). Tout est visible dans la console par `accordDebug`.
- **Son** : `actx`, `tone`, `stopAllTones`. `watchSound` vérifie après chaque départ que l'horloge audio avance et qu'un signal sort ; sinon `rebuildAudio` reconstruit le contexte.
- **Micro** : `startMic`, `attachMic`, `listenFrame` (voir plus bas).
- **Moteur** : `update` (chaque image), `noteOn` (toute note reçue, quelle que soit la source), `groupStart`, `groupDone`, `nextGroups`, `skipBefore`, `finish` (bilan). Les notes à moins de `CHORD_WIN` (0,08 temps) forment un groupe, donc un accord.
- **Dessin** : `draw`, `frameKeys` et `targetWin` (zoom), `rangeOf`. Couleurs : `HC`, `HD`, `KC`.
- **MIDI** : `parseMidi`, `midiSpec`, `splitHandsDP` (répartition des mains), `beatGrid` (temps et mesures).
- **Téléphone** : `applyMode` déplace les réglages dans le menu ☰ quand le petit côté fait moins de 540 px. Un nouveau réglage doit être ajouté à `movable` **et** à la liste de `applyMode`.
- **Mise à jour** : `checkUpdate` compare le `<meta name="build">` au site, et recharge seul si rien ne joue. `__BUILD__` est remplacé au déploiement.
- **Mémoire du navigateur** (`store`, clés `accord.*`) : `best`, `mine`, `mineVer`, `last`, `recent`, `zoom`, `names`, `src`. Ne pas casser leur format : ce sont les scores et les morceaux importés.

## Modes

- **Attente** : le morceau s'arrête à chaque groupe jusqu'à la bonne note.
- **Suivi** : comme Attente, avec un défilement à l'allure du joueur (`P.v`, entre 0,35 et 1,1 fois le tempo choisi), l'erreur montrée sur les touches (rouge jouée, vert attendue) et un rattrapage si une note a été mal captée.
- **Tempo** : le morceau défile, on mesure l'avance et le retard.

## Micro : comment une note est validée

`listenFrame` tourne à chaque image. Deux analyses :
- **spectre** (FFT 8192) : on y cherche les notes attendues par la partition, une par une, accords compris (`notePresent`, `noteLevel`, `rise`) ;
- **YIN** (une seule hauteur) : nomme la note jouée quand elle est fausse, et confirme une note seule.

Réglages qui comptent, et pourquoi :

| Réglage | Valeur | Raison |
|---|---|---|
| seuil `gate` | max(0,0006 ; 2,5 × bruit de fond) | un seuil fixe rendait l'appli sourde aux pianos captés faiblement |
| `rise` | ≥ 6 dB (8 dB pour une touche déjà validée) | une vraie frappe fait monter le niveau de ses harmoniques |
| attente après l'attaque | 0,13 s, puis 0,035 s de présence | le bruit du marteau excite tout le spectre |
| `again` / `det.same` | 4 s | rejouer la même touche exige une nouvelle attaque ou une nette remontée |
| `tail` / `det.strike` | 18 % de la dernière frappe | en dessous il ne reste que la résonance |
| `det.low` | remis à zéro au réarmement | sinon chaque note qui s'éteint ressemble à une frappe |
| accord partiel | Attente et Suivi : on attend les notes manquantes ; si la moitié a été entendue, rejouer l'accord ou jouer la suite débloque (`unv`). Tempo : moitié des notes après 0,35 s | passer d'office faisait avancer alors que l'autre main n'avait pas joué |
| sans attaque depuis 0,4 s | seule une note confirmée par YIN (`clear`) compte, avec 8 dB de montée | avec la pédale, les cordes qui résonnent battent entre elles |
| attaque (`det.ons`) | volume × 1,45 depuis le creux, ou × 1,35 en 0,12 s | avec la pédale, le volume ne redescend pas assez pour voir le creux |
| saut en avant (Suivi) | deux groupes entendus dans l'ordre et au bon écart | une seule note en avance est souvent une résonance |
| note fausse annoncée | 0,31 s après l'attaque | laisse le temps de reconnaître la bonne |

**L'autre main** : au micro, l'appli ne joue pas la main non travaillée (`accompOn`, `S.accompMic`), car elle s'entendrait et avancerait seule. Le bouton « Autre main jouée » la réactive, avec un casque.

**Diagnostic** : `accordDebug.hits` garde les 200 dernières notes validées au micro avec leurs mesures (`ons` = âge de l'attaque, `up` = montée en dB, `strike` = dernière frappe). C'est le premier endroit où regarder si le morceau avance seul.

**Le compromis central** : assouplir ces règles fait avancer le défilement tout seul ; les durcir le fait décrocher quand on joue vite. Toujours lancer `lent.js`, `avance.js` **et** `continu.js` après un changement.

## Essais

Il faut Node et Playwright avec Chromium. Dans un terminal, `python3 -m http.server 8000` à la racine ; dans un autre :

```
node essais/ecoute.js                              # Écouter, pause, reprise : niveau de sortie mesuré
node essais/micro.js '#mWait' 0 lune jingle        # note par note ; 1 au lieu de 0 ajoute des fausses notes
node essais/avance.js jingle .5 2                  # pièce qui résonne : morceau, vitesse, durée de tenue
node essais/lent.js lib:p29JUpsOSTE pedale 0       # jeu lent avec arrêts : morceau, cas, début, main (B, R ou L)
node essais/continu.js elise '#mFollow' 1          # jeu sans s'arrêter : morceau, mode, vitesse
node essais/clavier.js                             # trois modes sans micro, bilans, métronome
node essais/maj.js                                 # mise à jour automatique, de HEAD à la copie de travail
```

`PORT` change le port. Dans `lent.js` et `avance.js`, `avances` doit rester à 0 ou presque ; dans `continu.js`, regarder `ok`. Les résultats varient un peu d'un lancement à l'autre : relancer avant de conclure. Le faux micro joue les échantillons du dépôt : il ne remplace pas un essai sur un vrai piano.
