# Accord

Appli de piano à notes qui tombent qui écoute et corrige. Une seule page HTML, rien à installer.

**En ligne :** https://boulmaxx-dotcom.github.io/accord-piano/

## Ce qu'elle fait

- Clavier de piano, main gauche en bleu, main droite en orange. La touche reste allumée pendant toute la durée de la note.
- Trois façons de jouer : micro (piano acoustique), piano USB (Web MIDI, accords compris), clavier d'ordinateur ou touches à l'écran.
- Mode Attente (le morceau attend la bonne note) et mode Tempo (le morceau défile, retard et régularité mesurés en ms).
- Mode Suivi : micro ouvert, le défilement suit votre jeu et s'arrête sur les prochaines notes quand vous vous arrêtez. À chaque erreur, la touche jouée passe en rouge et la bonne en vert. Les noms des notes sont masqués par défaut (réglage « Noms des notes »).
- Zoom du clavier : 88 touches, touches utilisées dans le morceau, ou gros plan sur le passage en cours.
- Barre de défilement pour revenir en arrière, glissement des notes, flèches ← →, boucle A-B, tempo de 30 à 150 %, métronome.
- Travail main par main, l'appli peut jouer l'autre main.
- Bilan en fin de morceau : notes justes, notes confondues, hésitations, conseils.
- Son de piano à queue acoustique (**Salamander Grand Piano — Yamaha C5**) avec nuances (vélocités MIDI) et pédale de sustain (`CC64`) en écoute.
- Catalogue MIDI synchronisé (`midi/catalog.json`), aperçu rapide (`▶`, extrait 7 s), reprise sur le dernier morceau joué, onglet **Récents**, recherche instantanée et import local de fichiers MIDI.

## Piano USB sur iPhone et iPad

Safari et Chrome n'y lisent pas un piano USB. L'appli du dossier `ios/` ouvre Accord et reconnaît le piano dès qu'on le branche : voir [ios/INSTALLER.md](ios/INSTALLER.md).

## Crédits audio

- Échantillons de piano : **Salamander Grand Piano** (Yamaha C5) par Alexander Holm, sous licence [CC-BY 3.0](https://creativecommons.org/licenses/by/3.0/).

## Utiliser en local

Le micro et le piano USB exigent https ou localhost :

```
python3 -m http.server 8000
```

puis ouvrir http://localhost:8000 dans Chrome.

## Limites connues

- Au micro, chaque frappe est séparée en notes et en bruit, puis comparée à la partition. Un accord incomplet fait attendre ; jouer la suite débloque. Un piano USB vérifie tout.
- Au micro, l'appli ne joue pas l'autre main, sauf si vous le demandez (avec un casque).
- Les barres de mesure de la playlist sont estimées à partir du jeu enregistré : les temps suivent la musique, le premier temps de la mesure peut être décalé.
- Testé avec des enregistrements de piano synthétiques, pas encore avec un vrai piano.
- Sur téléphone, utilisez le mode paysage.

## Reprendre le développement

Le guide du code est dans [AGENTS.md](AGENTS.md), l'historique et les points ouverts dans [JOURNAL.md](JOURNAL.md), les scripts d'essai dans `essais/`.
