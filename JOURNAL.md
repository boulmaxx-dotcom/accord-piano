# Journal d'Accord

Le plus récent en haut. Pour chaque changement : ce qui a été demandé ou constaté, la cause, ce qui a été fait. Le détail du code est dans les PR et les commits.

## Points ouverts

- **Jamais essayé par l'IA sur un vrai piano, un vrai téléphone ou Safari** : tous les essais utilisent Chromium et un faux micro. L'appli est utilisée sur iPhone, depuis l'écran d'accueil.
- **Son absent après Écouter, pause, Écouter** : panne signalée le 22/12/2026, jamais reproduite dans Chromium, cause inconnue. Une surveillance relance le son ; à confirmer sur l'appareil. Si elle revient, regarder `accordDebug.audio()` et `accordDebug.rebuilt`.
- **Suivi en jeu rapide** : le défilement peut prendre du retard ou décrocher. Aux derniers essais sans arrêt : Lettre à Élise à 100 %, de 33 à 49 notes sur 53 selon l'essai ; à 60 %, 37 sur 38 ; Nocturne de Chopin à 70 %, 35 sur 39 ; La Foule à 60 %, 71 sur 114 ; Clair de lune (playlist) à 100 %, 35 sur 35.
- **Suivi trop en avance** : signalé deux fois sur un vrai piano, corrigé deux fois dans les essais. Avec la pédale il reste jusqu'à 2 avances injustifiées sur une trentaine de groupes. À confirmer sur un vrai piano ; sinon, demander `accordDebug.hits` ou un enregistrement du piano pour l'ajouter aux essais.
- **Mesures de la playlist** : le premier temps est estimé et peut être décalé. Pour les morceaux en triolets (Clair de lune), la pulsation trouvée est celle des triolets. Piste : un bouton « le premier temps est ici ».
- **Notes fausses** : parfois non signalées, surtout dans l'aigu ou pendant un accord, et parfois signalées à tort.
- **Accord au micro** : si une note n'est pas entendue, il faut rejouer l'accord ; il passe alors si la moitié a été reconnue. Seul un piano USB vérifie tout. Dans l'extrême aigu, certaines notes se bloquent parfois.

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
