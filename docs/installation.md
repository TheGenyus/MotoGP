# Installation et publication

## Un seul QR pour les deux téléphones

Le QR renvoie à [la page du jeu](https://thegenyus.github.io/MotoGP/). Il fonctionnera après la première publication réussie sur GitHub Pages à cette adresse. Le lien suppose le dépôt TheGenyus/MotoGP et le domaine Pages par défaut. Toute personne connaissant le lien pourra jouer. Le lien peut être partagé et la page peut être indexée.

![QR d’installation](installer.png)

- **iPhone**. Scanner le code, ouvrir la page dans Safari, choisir Partager, puis Sur l’écran d’accueil et Ajouter. Activer « Ouvrir comme app web » si l’option apparaît. [Guide Apple](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/27/ios/27).
- **Android**. Scanner le code, ouvrir la page dans Chrome, choisir le menu ⋮, puis Ajouter à l’écran d’accueil et Installer. [Guide Google](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=fr).

Ouvrir d’abord le jeu installé avec une connexion pour télécharger les fichiers. Relancer ensuite le jeu en mode avion pour vérifier le cache. Créer sa carrière dans cette même installation. Les six fichiers restent sur l’appareil, dans le stockage local du jeu. Changer de navigateur, d’adresse ou d’installation peut séparer les sauvegardes. Une suppression des données peut les effacer.

Une nouvelle version se télécharge en arrière-plan à l’ouverture en ligne. Quand elle est prête, fermer toutes les fenêtres du jeu et le rouvrir. Une course en cours conserve sa version jusqu’à la fermeture. Le fonctionnement hors ligne dépend du cache disponible sur le téléphone. Voir le [guide du cache des applications web](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching).

## Première mise en ligne

1. Vérifier la visibilité et le forfait du dépôt. [GitHub Pages](https://docs.github.com/en/pages/quickstart) est disponible avec GitHub Free pour les dépôts publics et avec certains forfaits payants pour les dépôts privés. Pour un dépôt privé, vérifier que le site est accessible au public. Conserver la confidentialité du code souhaitée.
2. Dans [Settings → Pages](https://github.com/TheGenyus/MotoGP/settings/pages), sélectionner **GitHub Actions** comme source. Vérifier que les workflows sont autorisés et que l’environnement `github-pages` accepte `main`. Les [instructions GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) détaillent la configuration.
3. Vérifier l’adresse Pages. Si elle diffère, modifier l’URL dans `scripts/art.mjs`, le test QR, le workflow et la documentation. Exécuter `npm run art` puis `npm test`. Une nouvelle adresse impose une réimpression du QR.
4. Après revue, obtenir l’accord explicite pour le commit et le push. Le push sur `main` lance la publication publique. Le workflow utilise le jeton temporaire fourni par GitHub Actions. Aucun jeton personnel à copier dans le projet.
5. Contrôler les étapes dans [Actions](https://github.com/TheGenyus/MotoGP/actions). Comparer la valeur de [version.json](https://thegenyus.github.io/MotoGP/version.json) au résultat de `git rev-parse HEAD`. Ouvrir le QR en navigation privée, installer sur les deux plateformes et vérifier la reprise d’une carrière après mise à jour.

## À chaque push

Le [workflow](../.github/workflows/release.yml) exécute les tests, construit le jeu, joue un week-end dans Chrome et déploie le dossier public. Il vérifie ensuite la révision sur le site et crée une [release GitHub](https://github.com/TheGenyus/MotoGP/releases/latest) avec une archive web et le QR. Les pull requests exécutent les tests sans publication. Un commit local reste local. Un push contenant plusieurs commits publie la dernière révision du lot.

En cas d’échec, consulter l’étape concernée. Si seule la release échoue après le déploiement, le site peut déjà afficher le nouveau jeu. Vérifier la révision du site et de la release avant de relancer. Utiliser une nouvelle exécution sur la version actuelle de `main` pour republier après correction des réglages. Pour revenir en arrière, publier une révision corrective approuvée qui conserve la compatibilité des sauvegardes.

## Ensuite, Android natif

L’archive web ne s’installe pas comme un APK. Le prochain lot prévoit un conteneur Android, l’import des sauvegardes, un identifiant d’application permanent, une clé de signature sauvegardée hors du dépôt et un numéro de version croissant. Les secrets de signature iront dans les secrets GitHub Actions et les fichiers locaux ignorés par Git. Vérifier une mise à jour sur un appareil déjà équipé avant diffusion. Voir [distribution Android](https://developer.android.com/distribute/marketing-tools/alternative-distribution) et [conditions de mise à jour](https://developer.android.com/google/play/app-updates).

Chaque release pourra alors inclure `roll-and-race.apk`. Un bouton Android dans la page existante pourra utiliser [le lien permanent vers le dernier APK](https://github.com/TheGenyus/MotoGP/releases/latest/download/roll-and-race.apk) une fois cet artefact disponible publiquement. Un dépôt privé limite l’accès à ses releases. Prévoir un hébergement public séparé dans ce cas. Le QR restera identique. Voir [liens vers les releases](https://docs.github.com/en/repositories/releasing-projects-on-github/linking-to-releases).

Sur iPhone, conserver l’application web. Une éventuelle version native passerait par une distribution Apple distincte, par exemple [TestFlight](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/) pour des builds bêta de 90 jours avec invitation et examen possible des tests externes.
