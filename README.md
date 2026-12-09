# Accord

Appli de piano à notes qui tombent qui écoute et corrige. Une seule page HTML, rien à installer.

**En ligne :** https://boulmaxx-dotcom.github.io/accord-piano/

## Ce qu'elle fait

- Clavier de 88 touches, main gauche en bleu, main droite en orange. La touche reste allumée pendant toute la durée de la note.
- Trois façons de jouer : micro (piano acoustique), piano USB (Web MIDI, accords compris), clavier d'ordinateur ou touches à l'écran.
- Mode Attente (le morceau attend la bonne note) et mode Tempo (le morceau défile, retard et régularité mesurés en ms).
- Barre de défilement pour revenir en arrière, glissement des notes, flèches ← →, boucle A-B, tempo de 30 à 150 %, métronome.
- Travail main par main, l'appli peut jouer l'autre main.
- Bilan en fin de morceau : notes justes, notes confondues, hésitations, conseils.
- Son de piano à queue acoustique (**Salamander Grand Piano — Yamaha C5**) avec nuances (vélocités MIDI) et pédale de sustain (`CC64`) en écoute.
- Catalogue MIDI synchronisé (`midi/catalog.json`), aperçu rapide (`▶`, extrait 7 s), reprise sur le dernier morceau joué, onglet **Récents**, recherche instantanée et import local de fichiers MIDI.

## Crédits audio

- Échantillons de piano : **Salamander Grand Piano** (Yamaha C5) par Alexander Holm, sous licence [CC-BY 3.0](https://creativecommons.org/licenses/by/3.0/).

## Utiliser en local

Le micro et le piano USB exigent https ou localhost :

```
python3 -m http.server 8000
```

puis ouvrir http://localhost:8000 dans Chrome.

## Limites connues

- Au micro, une seule note par accord est vérifiée. Pour les deux mains, utilisez un piano USB.
- Testé avec des enregistrements de piano synthétiques, pas encore avec un vrai piano.
- Sur téléphone, utilisez le mode paysage.
