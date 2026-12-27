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

## Ajouter ou synchroniser un morceau (YouTube → MIDI)

Les morceaux de la playlist sont transcrits en MIDI (`TransKun v2`) et publiés automatiquement depuis le Mac (`/Users/max/Documents/MIDI`).

### 1. Via la playlist YouTube (le plus simple)
1. Ajoutez (ou supprimez) une vidéo piano dans la playlist YouTube **« Piano »** depuis votre téléphone ou votre Mac.
2. Sur le Mac, double-cliquez sur `/Users/max/Documents/MIDI/Synchroniser Piano.command`.
   - Seules les **nouvelles vidéos** sont téléchargées et transcrites (~15 s par morceau).
   - Les morceaux retirés de la playlist sont supprimés automatiquement de l'appli (`--sync`).
   - Les fichiers `.mid` et `midi/catalog.json` sont poussés automatiquement sur GitHub Pages.
3. ~20 secondes plus tard, ouvrez Accord et appuyez sur **`↻`** (à droite de la barre de recherche) pour afficher les nouveaux morceaux.

### 2. Une seule vidéo YouTube (ligne de commande)
```bash
cd /Users/max/Documents/MIDI
./yt2midi "https://www.youtube.com/watch?v=..."
```
*(Transcrit la vidéo et publie automatiquement dans le catalogue.)*

### 3. Importer un fichier `.mid` local ponctuellement
Utilisez directement le bouton **« Importer un MIDI »** dans l'appli (stocké uniquement sur l'appareil utilisé).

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
