# Journal d'Accord

Le plus récent en haut. Pour chaque changement : ce qui a été demandé ou constaté, la cause, ce qui a été fait. Le détail du code est dans les PR et les commits.

## Points ouverts

- **Jamais essayé par l'IA sur un vrai téléphone ou Safari.** L'écoute est réglée sur deux enregistrements d'un vrai piano faits avec le dictaphone, qui traite peut-être le son autrement que le micro ouvert par Safari. L'appli est utilisée sur iPhone, depuis l'écran d'accueil.
- **Son absent après Écouter, pause, Écouter** : panne signalée le 22/12/2026, jamais reproduite dans Chromium, cause inconnue. Une surveillance relance le son ; à confirmer sur l'appareil. Si elle revient, regarder `accordDebug.audio()` et `accordDebug.rebuilt`.
- **Suivi après plusieurs fausses notes de suite** : il attend, puis rejoint le joueur dès qu'une ou deux frappes correspondent nettement. Sur la fin des deux enregistrements, où la main gauche s'écarte de la partition, il a fallu jusqu'à 8 s.
- **Suivi trop en avance** : aucune avance à tort sur les 35 premiers groupes des deux enregistrements. Il reste un cas simulé : dans un ornement joué très lentement, la note suivante peut passer avec la première.
- **Mesures de la playlist** : le premier temps est estimé et peut être décalé. Pour les morceaux en triolets (Clair de lune), la pulsation trouvée est celle des triolets. Piste : un bouton « le premier temps est ici ».
- **Notes fausses** : parfois non signalées, surtout une octave trop bas ou à un harmonique d'une note attendue (elles ne passent pas pour autant), et de temps en temps signalées à tort.
- **Une main qui double l'autre à l'octave, au micro** : les deux sons se confondent, et la main grave seule peut encore passer (2 groupes sur 12 dans Goodbye Stranger). Le piano USB tranche tout.
- **Accord au micro** : une note sur trois peut rester non vérifiée, à condition que chaque main ait été entendue. Une note manquante d'un accord de deux notes fait attendre ; jouer la suite débloque, sauf s'il manque une main entière. Seul un piano USB vérifie tout.

## 01/01/2027 : mauvaise octave et main manquante refusées

- **Signalé** : la bonne note jouée une octave au-dessus ou au-dessous était acceptée ; à deux mains, une seule main bien jouée faisait avancer les deux.
- **Cause, octave** : au piano USB, le réglage « Octave libre » était allumé par défaut. Au micro, une note et son octave partagent la moitié de leurs harmoniques, et rien ne vérifiait l'autre moitié.
- **Cause, une main** : au micro, la note suivante entendue faisait sauter le groupe en cours, main manquante comprise ; et une trace de 2 % suffisait pour croire une main jouée.
- **Fait** : « Octave libre » supprimé, sauf pour le clavier d'ordinateur, trop court pour deux mains. Au micro, `octaves`, `handIn` et la règle « une main manque » (voir `AGENTS.md`). L'octave jouée s'allume en rouge quand elle est reconnue.
- **Mesuré au faux micro** : main droite seule sur 24 groupes du Nocturne, 23 passaient, 4 maintenant ; main gauche seule en Suivi, 24 avant, 0 maintenant. Jeu juste à deux mains : tout passe, comme avant. Nouveaux essais `octave.js` et `une-main.js`.
- **Sur les deux vraies prises**, en Suivi : même avancée qu'avant jusqu'aux premières erreurs de jeu. En Attente, l'appli s'arrête désormais (29,9 temps) sur un groupe dont une main n'a pas été entendue, au lieu de le sauter.
- **Contrepartie** : si le micro rate une main, le défilement attend plus longtemps avant de rattraper le joueur (jusqu'à 4 temps dans `continu.js` sur le Nocturne, contre 1,4). Si cela gêne, rejouer la main affichée débloque.
- **Pas vérifié** : un vrai piano avec des octaves fausses volontaires ; les vraies prises n'en contiennent pas.

## 01/01/2027 : élan du défilement

- **Demandé** : en faisant défiler les notes à la main, un grand coup doit continuer tout seul, selon sa force, au lieu de recommencer vingt fois pour traverser le morceau.
- **Cause** : le défilement s'arrêtait net quand le doigt se levait. Au pavé tactile, l'élan du Mac était suivi, mais trop court pour un long morceau.
- **Fait** : lâché en mouvement, le défilement continue et ralentit. Geste doux, petit élan ; grand coup (3,5 px/ms), tout le morceau. Poser le doigt arrête tout. Immobiliser le doigt avant de le lever : pas d'élan. Si ça jouait, ça reprend à la fin de l'élan. Au pavé tactile et à la molette, les gestes rapides sont amplifiés ; les lents restent exacts.
- **Corrigé au passage** : arriver au bout du morceau en défilant pendant le jeu relançait tout depuis le début avec le pavé tactile ; maintenant ça s'arrête au bout.
- **Vérifié** : `essais/elan.js`, nouveau, sur un morceau de 600 temps : téléphone couché et debout (toucher), ordinateur (souris et pavé tactile simulés). **Pas vérifié** : un vrai iPhone, un vrai pavé tactile. Si c'est trop ou pas assez sensible : `launch` (doigt, souris) et `wheelGain` (pavé tactile).

## 27/12/2026 : boucle A-B sur téléphone

- **Signalé** : sur la partition, impossible de poser A et B sur le téléphone, alors que ça marche sur ordinateur.
- **Cause** : sur téléphone, A, B et Boucle étaient rangés tout en bas du menu ☰, qui recouvre la partition, et la ligne de texte qui confirme les points est masquée dans ce format.
- **Fait** : A, B et ⟲ sont dans la barre du téléphone, à côté du tempo. Un point posé s'allume, et la barre du haut dit où en est la boucle (« boucle 3 à 4 »). Téléphone debout, la barre passe sur deux lignes : le tempo et Écouter y étaient coupés. En jouant, toujours le piano seul : on met en pause pour poser un point.
- **Corrigé au passage, sur tous les écrans** : la mesure de fin annoncée était parfois la suivante ; poser A après B laissait une boucle allumée sans fin.
- **Vérifié** : `essais/boucle.js`, nouveau : retours de B vers A en Écouter, Attente, Suivi et Tempo, téléphone couché et debout, ordinateur. **Pas vérifié** : un vrai iPhone, ni la boucle avec le micro.

## 27/12/2026 : intro de « Mr. Blue Sky » enlevée

- **Demandé** : enlever les 5 premières secondes, le jingle de la chaîne YouTube, comme pour Succession (coupe de 5 s, commit 952a4f9).
- **Fait** : le jingle va de 0,2 à 1,5 s (13 notes), puis silence jusqu'au premier accord du morceau, à 4,59 s. Coupe à 4,49 s : à 5 s pile, les deux premiers accords seraient partis. Il reste 2 743 notes, 5 min 05, et le morceau commence tout de suite.
- **Vérifié** : toutes les autres notes et la pédale sont identiques, simplement décalées.
- **Sur le Mac** : fichier et `manifest.json` de `Documents/MIDI/output` mis à la même version ; les anciens sont dans `output/sauvegarde-2026-12-27`. Publication simulée : l'intro ne revient pas.
- **Attention** : l'outil n'a pas de réglage de coupe par morceau. Le relancer avec `--force` retranscrirait les vidéos et remettrait les intros de Mr. Blue Sky et de Succession.

## 27/12/2026 : protocole d'ajout dans README, protection Spider-Man et journalisation auto

- **Demande** : documenter dans le `README.md` la procédure pour ajouter ou synchroniser un morceau YouTube → MIDI, et inscrire chaque modification dans `JOURNAL.md`.
- **Fait** : ajout de la section *« Ajouter ou synchroniser un morceau (YouTube → MIDI) »* dans `README.md` (commit `9860a81`).
- **Outil `yt2midi`** : ajout de `protected_files` (`yt2midi.config.json` + `publisher.py`) pour ne plus jamais écraser ni supprimer `midi/Spider-Man Main Title - Spider-Man.mid` lors d'une synchronisation, et inscription automatique des ajouts/retraits de morceaux dans `JOURNAL.md` à chaque publication.

## 27/12/2026 : ajout de « Mr. Blue Sky »

- **Demandé** : mettre dans l'appli la vidéo ajoutée à la playlist YouTube « Piano ». C'était la seule nouvelle : [MR BLUE SKY - FULL VERSION! - Piano Tutorial](https://www.youtube.com/watch?v=R7h1_yQUOCM), 2 756 notes, 5 min 10. Commit 1add623, 15 morceaux dans la playlist.
- **Méthode** : l'outil du Mac, décrit dans le [README](README.md), avec `yt2midi` sur cette seule vidéo, sans `--sync`. Scripts de l'outil inchangés.
- **Spider-Man a failli être écrasé** : le Mac gardait l'ancienne version (1 938 notes), et l'outil republie toujours ses propres copies. La copie du Mac a été remplacée par celle de GitHub (2 022 notes) avant la publication. L'ancienne copie et l'ancien `manifest.json` sont sur le Mac, dans `Documents/MIDI/output/sauvegarde-2026-12-27`.
- **Vérifié** : le morceau s'ouvre dans l'appli avec ses 2 756 notes, aucune main ne fait d'aller-retour (`essais/mains.js`), Spider-Man est intact. **Pas vérifié** : la transcription n'a été ni écoutée ni comparée à la vidéo, et les mains sont déduites par la règle automatique.
- **`AGENTS.md`** : précaution ajoutée pour toute prochaine correction d'un MIDI sur GitHub.

## 24/12/2026 : appli iPhone et iPad pour le piano USB (PR 8)

- **« Je branche le câble USB-C dans mon téléphone ou la tablette et ça fonctionne directement »** : impossible dans Safari ou Chrome sur iPhone et iPad. Petite appli dans `ios/`, qui ouvre le site et lui transmet les notes du piano. Le jeu reste dans `index.html`.
- **Branchement** : dans l'appli, le piano est choisi tout seul au lancement ou dès qu'on le branche ; un message prévient s'il est débranché. Dans un navigateur, le bouton « Piano USB » reste nécessaire, et sur iPhone il explique maintenant qu'il faut l'appli.
- **À confirmer** : jamais essayée sur un vrai iPhone ni avec le vrai piano, seulement sur simulateur avec un faux piano.

## 24/12/2026 : Spider-Man refait d'après la vidéo (PR 7)

- **« Des petits loupés avec la vidéo », surtout dans les passages rapides, et des accords faux.** Constat juste : l'ancien MIDI semble venir d'une écoute automatique du son, qui rate les notes doublées à l'octave et les répétitions graves.
- **Relevé** : les notes qui tombent dans la vidéo ont été lues sur ses 6 660 images, sans passer par le son. Résultat : 2 022 notes contre 1 938. 1 930 étaient déjà justes à quelques millièmes de seconde près, 92 manquaient, 8 étaient en trop ou à la mauvaise octave. 102 groupes de notes sur 1 162 étaient faux, dont la moitié d'accords.
- **Où** : 57 des 92 manquantes sont le la le plus grave du piano, répété dans la fin rapide (190 à 210 s). Les autres sont surtout des basses sans leur octave (40, 38, 50) et une note au milieu d'un accord (75 à 95,2 s, 76 à 176,3 s, 90 à 153 s, 62 à 182 s).
- **Durées** : reprises de la vidéo ; 179 notes changeaient de plus d'un quart de seconde.
- **Contrôle** : les 43 désaccords hors la grave, et 12 des la graves, ont été regardés un à un sur les touches et les mains du pianiste. Tous donnent raison au nouveau relevé.
- **Reste estimé** : la force des 92 notes ajoutées (celle de leurs voisines) et la pédale, que la vidéo ne montre pas. À 107,6 s, une note d'accord a été avancée de 6 millièmes pour que l'accord ne soit pas coupé en deux.
- **Attention** : si l'outil extérieur qui produit la playlist réécrit ce MIDI, la correction est perdue ; `essais/ordi.js` le signale (2 022 notes attendues).

## 24/12/2026 : plein piano, noms des notes, vraies mains (PR 6)

- **« Quand on joue, focus sur le piano »** : pendant Lecture et Écouter, tous les réglages disparaissent. Restent le piano, un bouton pause et un filet de progression en haut.
- **Noms des notes de retour, autrement** : l'ancienne version écrivait les noms partout, plus un panneau « Joué / Attendu ». Maintenant, une pastille ronde au bas de chaque note qui tombe, la même sur la touche qui arrive, de la couleur de la main, et un nom discret sur les autres blanches. Allumé par défaut ; le bilan reste en nombre de touches.
- **Mains de Spider-Man** : le joueur a signalé que la vidéo d'origine montre la répartition. Les mains du pianiste ont été relevées dans l'image à chaque note (`midi/mains.json`), pour Spider-Man et le Nocturne. Écart avec la règle automatique : 110 notes sur 1 938 et 179 sur 1 412. Les notes où l'image ne tranche pas (44 et 167, dont les 18 dernières secondes du Nocturne) suivent la règle.

## 24/12/2026 : ordinateur, son, répartition des mains (PR 5)

- **Se déplacer à deux doigts** demandé : la page défilait à la place du morceau. `onWheel` : les notes suivent les doigts, avec pause puis reprise si ça jouait.
- **Clavier coupé en bas** sur un écran de portable (1440 × 780) : il fallait descendre dans la page. La mise en page tient maintenant dans la fenêtre.
- **Le son grésille quand l'appli joue.** Mesuré : la sortie dépassait le maximum et était coupée net (crête à 1,45 sur Goodbye Stranger, 1,37 sur le Nocturne). Après : 0,94 au plus, aucun échantillon coupé, niveau moyen 2 dB plus bas. Par précaution, 40 ms de réserve hors iOS contre les trous de calcul ; cette seconde cause n'a pas été observée. À confirmer à l'oreille.
- **Une seule main à l'écoute** : Écouter jouait toujours les deux. Boutons renommés « Main gauche » et « Main droite ».
- **Bleu et orange bizarres sur Spider-Man.** Une même ligne de notes voisines changeait de main note à note : l'ancien calcul comptait le moindre déplacement de la main, donc partager la ligne coûtait moins cher. Règle réécrite. Le fichier n'est pas en cause : aucun MIDI de la playlist ne contient les mains, tout est déduit.

| `essais/mains.js` | Avant | Après |
|---|---|---|
| Allers-retours d'une main à l'autre, 14 morceaux | 108 | 21 |
| dont Spider-Man | 43 | 5 |
| Clair de lune (intro), notes à la bonne main | 89 % | 100 % |
| Lettre à Élise | 100 % | 94 % |
| Prélude en Do | 96 % | 90 % |

Les trois derniers servent seulement de contrôle : leur répartition est écrite à la main dans l'appli. Les MIDI importés avant ce jour gardent leur ancienne répartition ; les réimporter la recalcule.

## 22/12/2026 : écoute refaite sur un vrai piano (PR 4)

Constaté après la PR 3 : le décalage est toujours là, et semble pire. Deux enregistrements du vrai piano ont été fournis (non versés au dépôt : ils sont personnels). Rejoués dans l'appli, ils confirment que la PR 3 était une régression. Groupes validés au bon moment (à moins de 0,35 s de la frappe) sur les 35 premiers, avant les erreurs de jeu :

| Version | Sans pédale | Avec pédale |
|---|---|---|
| PR 2 | 12 | 0 |
| PR 3 | 6 | 0 |
| PR 4 | 33 | 24 |

- **Cause** : l'appli ratait une note, attendait plusieurs secondes, puis sautait jusqu'à dix groupes d'un coup. Les règles une par une (volume, montée, présence, hauteur) suffisaient au piano simulé ; sur le vrai, le bruit mécanique et la résonance en mettaient toujours une en échec.
- **Remède** : règles remplacées par trois étages, `strikes`, `explain`, `follower` (voir AGENTS.md). Chaque frappe est décrite par ce qu'elle ajoute au son, séparée en notes et en bruit, puis comparée à la partition.
- **Volume** : diviser le volume par 10 ne change presque rien (34 et 23). Un souffle ajouté non plus (33 et 22).
- **Essais simulés** : Lettre à Élise à 100 %, 53 notes sur 53 (33 à 49 avant) ; à 60 %, 38 sur 38 ; Nocturne à 70 %, 39 sur 39 ; Tempo, 53 sur 53 ; jeu lent avec arrêts, 1 avance à tort sur 30 groupes.
- Ajout de `essais/enregistrement.js`, qui rejoue n'importe quel enregistrement dans la vraie détection.
- Calcul : environ 60 ms par frappe avec un processeur ralenti 4 fois ; peut coûter quelques images sur un vieux téléphone.

## 22/12/2026 : le Nocturne avance encore tout seul (PR 3)

Constaté sur iPhone avec un vrai piano, Nocturne op. 9 n° 2, avec et sans pédale. Reproduit avec `essais/lent.js`. Avances injustifiées, avant puis après, sur une trentaine de groupes de notes :

| Cas | Avant | Après |
|---|---|---|
| une seule note jouée par accord, sans pédale | 14 | 1 |
| main droite seule, l'appli jouant la gauche | 3 à 8 | 0 |
| deux mains, avec pédale | 3 et 4 | 0 et 2 |
| deux mains, sans pédale | 0 | 0 |

- **Accord à moitié joué** : la moitié des notes suffisait au bout de 0,35 s. Attente et Suivi attendent maintenant les notes manquantes.
- **L'appli s'entendait jouer l'autre main** par le haut-parleur. Elle se tait quand le micro est actif.
- **Pédale** : les cordes qui résonnent battent entre elles et ressemblaient à des notes. Sans attaque récente, il faut une hauteur nette.
- Ajout de ce journal, de `AGENTS.md` et des scripts d'essai.

## 22/12/2026 : retours après essai sur téléphone ([PR 2](https://github.com/boulmaxx-dotcom/accord-piano/pull/2))

- **« Des fois, ça avance trop vite » en mode Suivi.** Reproduit avec une réverbération de pièce, surtout sur les notes répétées. Deux causes : le creux de volume gardait la valeur du tout début de l'attaque, donc une note qui s'éteignait passait pour une frappe ; et une seule note reconnue en avance suffisait à sauter. Corrigé par `det.low`, `det.strike`, `again` et la règle des deux groupes. Vitesse plafonnée à 110 % du tempo choisi, au lieu de 220 %.
- **Noms de notes inutiles pour le joueur.** Masqués par défaut. L'erreur se voit sur les touches : croix rouge pour la touche jouée, flèche verte pour l'attendue. Le bilan parle en nombre de touches, à gauche ou à droite.
- **Bouton de retour au début** ajouté, et touche Origine au clavier.
- Mise à jour automatique vérifiée : rechargement seul, scores conservés.

## 22/12/2026 : mode Suivi et refonte du micro ([PR 1](https://github.com/boulmaxx-dotcom/accord-piano/pull/1))

- **Le micro ne faisait pas passer à la note suivante.** Reproduit : seuils de volume fixes trop hauts pour un piano capté faiblement, et YIN, qui ne connaît qu'une hauteur, échouait sur certains accords. Remplacé par une écoute guidée par la partition. Le micro choisi est mémorisé et rouvert à la lecture.
- **Plus de son après une pause.** Non reproduit (voir Points ouverts). Ajout de `watchSound` et `rebuildAudio`, essayés sur deux pannes simulées : contexte suspendu et sortie muette.
- **Mode Suivi** demandé : micro ouvert, défilement qui suit le jeu et s'arrête sur les notes à jouer, erreur affichée.
- **Zoom du clavier** demandé pour voir de loin : 88, Morceau (par défaut), Gros plan.
- **Couleurs des mains** plus douces, en dégradé, touches en fondu. La répartition des mains a été contrôlée : 23 changements de main suspects sur 16 356 notes, laissée telle quelle.
- **Rythme** : les 14 MIDI de la playlist sont des enregistrements notés à 120 fixe, sans vraie mesure. `beatGrid` retrouve les temps à partir des attaques. Les notes et la vitesse d'écoute ne changent pas ; seuls les barres de mesure, le métronome et les boucles suivent cette grille.

## 22/12/2026, avant la PR 1 (commit `c397abc`)

- Écouter reprend à l'endroit de la pause ; micro relié à la sortie par un gain nul pour Safari ; accords regroupés à 0,08 temps.

## 12/12/2026

- Ajout de « The Odyssey - Odysseus » : 14 morceaux dans la playlist.

## 09/12/2026

- Publication automatique sur GitHub Pages, README, mise à jour automatique de l'appli.
- Téléphone : piano en plein écran, réglages dans un menu. Écran maintenu allumé pendant le jeu.
- Vrai piano échantillonné à la place du synthétiseur, pédale prise en compte à l'écoute.
- Séparation des mains par programmation dynamique, 5 doigts au plus par main.
- Morceaux importés gardés sur l'appareil, 6 morceaux du domaine public, playlist MIDI, aperçu de 7 s, récents, recherche.
- Son sur iPhone et Safari : déverrouillage au toucher, `audioSession` réservé à iOS.

## 08/12/2026

- Première version : notes qui tombent, écoute au micro, deux mains en couleurs, boucle A-B, tempo, import MIDI, piano USB, 88 touches.
