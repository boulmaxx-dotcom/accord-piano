# Installer Accord sur un iPhone ou un iPad

Il faut un Mac avec Xcode 16 ou plus récent, et un appareil sous iOS 17.5 ou plus récent.

1. Télécharger le projet sur le Mac, puis ouvrir `ios/Accord.xcodeproj` avec Xcode.
2. Relier l'iPhone au Mac par câble, le déverrouiller, toucher « Se fier ».
3. Dans Xcode : cliquer « Accord » en haut de la colonne de gauche, onglet **Signing & Capabilities**, et choisir son nom dans **Team**. S'il n'y est pas : Add an Account, avec son identifiant Apple habituel.
4. En haut de la fenêtre, choisir l'iPhone, puis le bouton ▶.
5. La première fois, l'iPhone demande deux réglages :
   - Réglages > Confidentialité et sécurité > **Mode développeur** : l'activer, l'iPhone redémarre.
   - Réglages > Général > **VPN et gestion de l'appareil** : toucher son identifiant, puis « Faire confiance ».
6. Relancer ▶. Débrancher l'iPhone du Mac, ouvrir Accord, brancher le piano : « Piano branché » s'affiche.

Refaire les étapes 2 et 4 pour l'iPad.

## Combien de temps ça dure

- **Compte Apple gratuit** : l'appli cesse de s'ouvrir au bout de 7 jours. Il faut refaire les étapes 2 et 4. Les scores restent si on ne supprime pas l'appli.
- **Compte développeur Apple, payant à l'année** : l'appli tient un an.

Source : [comparaison des comptes Apple](https://developer.apple.com/support/compare-memberships).

## Le câble

- Prise USB-C : un câble USB-C vers USB-B, ou le câble du piano avec un adaptateur USB-C.
- Prise Lightning : l'adaptateur Apple « Lightning vers USB ».

Si rien ne se passe, chercher sur le piano un réglage « USB Driver » et le mettre sur « Generic », puis éteindre et rallumer le piano. Tous les modèles ne l'ont pas.
