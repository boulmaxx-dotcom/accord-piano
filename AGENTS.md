# Accord : guide pour reprendre le projet

Appli de piano à notes qui tombent : elle écoute le joueur (micro, piano USB, clavier) et le corrige. À lire avant toute modification, avec [JOURNAL.md](JOURNAL.md) (historique, causes, points ouverts). **Après chaque changement, mettre à jour JOURNAL.md**, et ce guide si l'architecture ou un réglage bouge.

## Règles du projet

- Tout le code du jeu est dans `index.html` : HTML, CSS et JavaScript, sans dépendance ni compilation. Seule exception, l'appli iPhone et iPad (`ios/`), qui ouvre cette même page. Interface et commentaires en français.
- Tout ce qui arrive sur `main` est publié sur https://boulmaxx-dotcom.github.io/accord-piano/ (`.github/workflows/pages.yml`). Travailler sur une branche, vérifier, puis fusionner.
- Deux usages : le micro d'un téléphone posé près du piano, appli ajoutée à l'écran d'accueil ; et un ordinateur, piano numérique branché en USB. Tester en largeur de téléphone (paysage 844 × 390) et d'ordinateur portable (1440 × 780).
- Le joueur connaît mal les noms de notes : montrer d'abord les choses sur les touches. Les noms sont affichés en pastilles, sur les notes qui tombent et sur les touches qui arrivent (réglage, allumé par défaut). Pas de panneau de texte pendant le jeu.
- Dépôt public : aucune donnée personnelle.

## Fichiers

| Chemin | Rôle |
|---|---|
| `index.html` | toute l'appli |
| `midi/*.mid`, `midi/catalog.json` | playlist ; le catalogue est chargé au démarrage. Il est produit par un outil sur le Mac (`Documents/MIDI`, mode d'emploi dans le README) : un champ ajouté à la main serait écrasé. **L'outil republie les copies du Mac** : un MIDI corrigé ici doit aussi être recopié dans `Documents/MIDI/output`, sinon le prochain ajout efface la correction |
| `midi/Spider-Man Main Title - Spider-Man.mid` | refait note par note d'après la vidéo (voir JOURNAL) : ne pas le remplacer par une nouvelle sortie de l'outil |
| `midi/mains.json` | vraies mains relevées dans la vidéo YouTube du morceau (voir plus bas) |
| `samples/piano/*.mp3` | piano Salamander (Yamaha C5), une note toutes les 3 touches, CC-BY 3.0 |
| `ios/` | appli iPhone et iPad : ouvre le site et lui donne le piano USB (voir plus bas) |
| `essais/` | scripts d'essai (faux micro, ordinateur, mains) |

## Carte du code (`index.html`, chercher ces noms)

- **Morceaux** : `LESSONS`, `build`. Une note : `{m: hauteur MIDI, b: début, d: durée, h: 'L'|'R', v: vélocité, sd: durée sonore avec pédale}`. `b` et `d` sont en temps, à `bpm`.
- **État** : `S` = réglages (mode, main, tempo, boucle, zoom, noms). `P` = partie en cours (`pos`, `res[i]` par note, `err`, `errs`, `v` = allure du joueur). `res[i]` : `ok`, `miss`, `wrong[]`, `unv` (acceptée sans être vérifiée). Tout est visible dans la console par `accordDebug`.
- **Son** : `actx`, `tone`, `stopAllTones`. `watchSound` vérifie après chaque départ que l'horloge audio avance et qu'un signal sort ; sinon `rebuildAudio` reconstruit le contexte. En sortie (`initPianoBus`) : compresseur, gain, puis une courbe (`soft`) qui arrondit les crêtes ; ne rien brancher après elle, sinon le son sature à nouveau. Hors iOS, `latencyHint` laisse 40 ms de réserve.
- **Micro** : `startMic`, `attachMic`, `listenFrame`, `strikes`, `explain`, `follower` (voir plus bas).
- **Moteur** : `update` (chaque image), `noteOn` (toute note reçue, quelle que soit la source), `groupStart`, `groupDone`, `nextGroups`, `skipBefore`, `finish` (bilan). Les notes à moins de `CHORD_WIN` (0,08 temps) forment un groupe, donc un accord.
- **Dessin** : `draw`, `frameKeys` et `targetWin` (zoom), `rangeOf`. Couleurs : `HC`, `HD`, `KC`.
- **MIDI** : `parseMidi`, `midiSpec`, `splitHandsDP` (répartition des mains, coûts dans `HAND` ; à contrôler avec `essais/mains.js`), `beatGrid` (temps et mesures).
- **Plein piano** : `syncFocus` met `html.focus` pendant la lecture ou l'écoute ; tout est caché sauf le piano et `#pause` (Espace, Échap). Un essai automatique ne peut donc plus cliquer sur les réglages pendant la lecture.
- **Vraies mains** : `handsFrom` lit `midi/mains.json` (identifiant YouTube : `n` = nombre de notes, `h` = un bit par note en hexadécimal, 1 = gauche, notes triées par temps puis hauteur). Si le nombre de notes ne correspond plus au MIDI, on revient à `splitHandsDP`. Faits : Spider-Man et Nocturne. Faisables, la vidéo montrant les mains ou une couleur par main : tous les autres sauf Mr Mme et Homelander. Méthode : à chaque attaque, repérer les deux mains dans l'image par leur couleur sur une bande au bas du clavier, et donner la note à la plus proche.
- **Déplacement** : `dragStart` (glisser), `onWheel` (deux doigts sur le pavé tactile, molette), `stepMeas` (flèches). Tous passent par `seek`. Élan : `launch` (doigt ou souris lâchés en mouvement, portée selon la vitesse), `flingStep` (à chaque image), `wheelGain` (pavé tactile amplifié quand il va vite). `fling` est annulé par `seek`, `setPlaying` et `stopDemo`.
- **Écouter** ne joue que la main choisie ; « Autre main jouée » ne concerne que Lecture.
- **Ordinateur** : au-delà de 900 px de large, la page est une colonne flexible qui tient dans la fenêtre, clavier compris.
- **Téléphone** : `applyMode` déplace les réglages dans le menu ☰ quand le petit côté fait moins de 540 px. Un nouveau réglage doit être ajouté à `movable` **et** à la liste de `applyMode`. La boucle A-B (`#loopSeg`, `loopUi`) reste dans la barre : elle se règle en regardant la partition.
- **Mise à jour** : `checkUpdate` compare le `<meta name="build">` au site, et recharge seul si rien ne joue. `__BUILD__` est remplacé au déploiement.
- **Mémoire du navigateur** (`store`, clés `accord.*`) : `best`, `mine`, `mineVer`, `last`, `recent`, `zoom`, `names`, `src`. Ne pas casser leur format : ce sont les scores et les morceaux importés.

## Appli iPhone et iPad (`ios/`)

Aucun navigateur courant ne lit un piano USB sur iPhone et iPad : Safari n'a pas `requestMIDIAccess`, et Chrome y utilise le moteur de Safari. L'appli comble ce trou et rien d'autre.

- Une seule appli pour les deux appareils, iOS 17.5 ou plus (la page utilise `light-dark()`). Elle ouvre le site publié : **un changement d'`index.html` y arrive sans réinstaller**. Il faut donc internet au lancement.
- `PianoMIDI.swift` écoute le piano (CoreMIDI), `pont.js` fournit `navigator.requestMIDIAccess` et `window.accordApp` à la page, `PageAccord.swift` relie les deux. Dans la page, `inApp` choisit « Piano USB » seul dès qu'un piano est branché (`bindUsb`).
- Scores et morceaux importés sont propres à l'appli : ceux de Safari n'y sont pas repris.
- Installer : [ios/INSTALLER.md](ios/INSTALLER.md).
- Vérifier : `node essais/ios.js` (page et pont) ; l'action GitHub `ios.yml` compile l'appli, joue un faux piano sur un iPhone et un iPad simulés, et prend des photos (aussi dans son journal, lignes `PHOTO nom base64`).

## Modes

- **Attente** : le morceau s'arrête à chaque groupe jusqu'à la bonne note.
- **Suivi** : comme Attente, avec un défilement à l'allure du joueur (`P.v`, entre 0,35 et 1,1 fois le tempo choisi), l'erreur montrée sur les touches (rouge jouée, vert attendue) et un rattrapage si une note a été mal captée.
- **Tempo** : le morceau défile, on mesure l'avance et le retard.

## Micro : comment une note est validée

Réglé sur deux enregistrements d'un vrai piano (Nocturne op. 9 n° 2, avec et sans pédale). Cinq étapes :

1. **`strikes`** repère une frappe : le spectre (FFT 8192) gagne d'un coup de l'énergie par rapport à 0,067 s plus tôt. La mesure est relative au niveau du moment, donc indépendante du volume. La frappe est décrite par `D`, ce qu'elle **ajoute** au spectre (après moins avant) : les cordes qui résonnent déjà s'annulent.
2. **`explain`** explique `D` par une somme de gabarits (`templates`) : deux timbres par touche, plus six bosses larges pour le choc du marteau et la mécanique. `g` = part expliquée en plus de ce que le bruit seul explique ; `a[m]` = part de la touche `m`.
3. **`follower`** (Attente et Suivi) compare les groupes de la partition. `F[k]` note chaque position possible ; à chaque frappe elle peut rester (fausse note, bruit), reprendre le groupe, avancer ou sauter. L'affichage suit la meilleure. **Sans frappe, rien n'avance.** Il ne lit que la partition, jamais le volume.
4. **`octaves`** (par `expect`, qui remplace `explain` pour les notes attendues) refuse la bonne note jouée dans une autre octave : il manque les harmoniques impaires de la note attendue (jouée trop haut), ou il y en a entre les siennes (trop bas). L'octave jouée est signalée en rouge.
5. **`playGroup`** valide les touches entendues. À deux mains, `handIn` exige que chacune apporte quelque chose au son. L'accord passe si toutes sont là, ou, à partir de trois notes, s'il en manque au plus un tiers et que chaque main a été entendue (`unv`).

En Tempo, l'étape 3 est remplacée par le choix du groupe qui explique le mieux la frappe parmi ceux attendus à ce moment. **Une main manque** : on ne quitte pas un groupe tant qu'une des mains attendues est restée muette (`handsLeft`, `stop` dans `listenFrame`, même règle dans `noteOn` pour le piano USB). Seule exception, le rattrapage : si la suite fait entendre cette main, le groupe avait été mal capté.

**Octaves hors micro** : piano USB et touches à l'écran, touche exacte. Seul le clavier d'ordinateur (`kbd`), trop court pour deux mains, accepte une autre octave.

YIN n'affiche plus que la hauteur hors lecture.

Une fausse note est signalée quand la frappe n'est expliquée par aucun groupe proche et qu'une seule touche l'explique nettement.

| Réglage (`FW`) | Valeur | Rôle |
|---|---|---|
| `flux` | 0,25 | force minimale d'une frappe. Une fausse frappe coûte peu, une frappe manquée décale le suivi : garder bas |
| `need` | 0,02 | part minimale pour dire qu'une touche a sonné |
| `hand` | 0,02 | ce qu'une main doit apporter à l'explication pour compter comme jouée ; `handIn` a ses propres seuils quand elle double l'autre à l'octave |
| `OCT` | | seuils d'octave. `odd` : 0,32 au plus bas sur les vraies prises pour une note juste, 0,17 ou moins une octave trop haut |
| `gain` | 6 | poids de la ressemblance entre la frappe et le groupe |
| `stay`, `stayG` | 0,4 et 3 | coût de rester sur place ; il monte si la frappe contient des notes nettes. Plus haut : saute plus facilement après une fausse note |
| `skip`, `far` | 0,8 et 0,45 | coût du premier groupe sauté, puis de chaque suivant |
| `lead` | 0,4 | avance exigée avant de sauter plus d'un groupe |
| `fast` | 1,7 | un saut ne dépasse jamais ce que le temps écoulé permet à cette vitesse |
| `jump` | 12 (Attente : 2) | saut maximal, pour retrouver le joueur après un trou |

La décision tombe environ 0,15 s après la frappe : c'est le temps que la fenêtre d'analyse se remplisse.

**L'autre main** : au micro, l'appli ne joue pas la main non travaillée (`accompOn`, `S.accompMic`), car elle s'entendrait et avancerait seule. Le bouton « Autre main jouée » la réactive, avec un casque.

**Diagnostic** : `accordDebug.hits` garde les 200 dernières frappes entendues : `k` et `b` = position retenue, `how` = `play`, `span` (groupes très rapprochés), `again` ou `stay`, `g` = part expliquée par le groupe, `free` = part expliquée par n'importe quelles touches, `bad` = fausse note signalée. Le meilleur outil reste un enregistrement du piano, rejoué par `essais/enregistrement.js`.

**À vérifier après un changement** : un enregistrement réel si on en a un, puis `octave.js` et `une-main.js`, `lent.js` (avance à tort), `continu.js` (décroche) et `micro.js` (fausses notes).

## Essais

Il faut Node et Playwright avec Chromium. Dans un terminal, `python3 -m http.server 8000` à la racine ; dans un autre :

```
node essais/ecoute.js                              # Écouter, pause, reprise : niveau de sortie mesuré
node essais/micro.js '#mWait' 0 lune jingle        # note par note ; 1 au lieu de 0 ajoute des fausses notes
node essais/avance.js jingle .5 2                  # pièce qui résonne : morceau, vitesse, durée de tenue
node essais/lent.js lib:p29JUpsOSTE pedale 0       # jeu lent avec arrêts : morceau, cas, début, main (B, R ou L)
node essais/continu.js elise '#mFollow' 1          # jeu sans s'arrêter : morceau, mode, vitesse
node essais/enregistrement.js prise.m4a p29JUpsOSTE   # un vrai enregistrement dans la vraie détection, en 3 s
node essais/octave.js                              # mauvaise octave, une seule main : piano USB et faux micro
node essais/une-main.js                            # une suite entière avec une seule main : doit s'arrêter
node essais/clavier.js                             # trois modes sans micro, bilans, métronome
node essais/ordi.js                                # ordinateur : deux doigts, une seule main, clavier visible
node essais/boucle.js                              # boucle A-B : téléphone couché, debout, ordinateur, dans les quatre modes
node essais/elan.js                                # élan du défilement : doigt, souris, pavé tactile ; un seul format : couché, debout ou ordinateur
node essais/ios.js                                 # appli iPhone / iPad : page et pont, avec un faux piano
node essais/mains.js                               # répartition des mains, sans navigateur ni serveur
node essais/maj.js                                 # mise à jour automatique, de HEAD à la copie de travail
```

`PORT` change le port. Dans `lent.js` et `avance.js`, `avances` doit rester à 0 ou presque ; dans `continu.js`, regarder `ok`. Les résultats varient un peu d'un lancement à l'autre : relancer avant de conclure. Le faux micro joue les échantillons du dépôt : il ne remplace pas un essai sur un vrai piano.
