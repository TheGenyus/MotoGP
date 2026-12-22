# Installation et publication

## Fichiers à télécharger

- **Android** · [Télécharger l’APK signé](https://github.com/TheGenyus/MotoGP/releases/latest/download/roll-and-race.apk). Ouvrir le fichier sur le téléphone. Si Android le demande, autoriser temporairement l’installation pour la source utilisée, puis retirer cette autorisation. Android 8 ou plus récent et un composant Android System WebView à jour sont nécessaires. Pour une mise à jour, installer le nouvel APK par-dessus l’ancien afin de conserver les sauvegardes. [Guide Android](https://developer.android.com/distribute/marketing-tools/alternative-distribution).
- **iPhone** · [Télécharger l’IPA non signé](https://github.com/TheGenyus/MotoGP/releases/latest/download/roll-and-race-unsigned.ipa). Il contient le jeu compilé pour iPhone sous iOS 16 ou plus récent. La signature et le profil de provisionnement Apple restent nécessaires avant installation. Un compte Apple gratuit permet des essais personnels via Xcode sur Mac avec renouvellement après sept jours. [Guide Apple](https://developer.apple.com/help/account/basics/about-your-developer-account).

![Téléchargement direct de l’APK Android](android.png)

Les deux fichiers embarquent le jeu complet. Aucune connexion au PC ni serveur local à lancer. Les sauvegardes du navigateur restent séparées de celles de l’application installée.

## Version web sur les deux téléphones

Le QR renvoie à [la page du jeu](https://thegenyus.github.io/MotoGP/). GitHub Pages héberge cette version en ligne. Le bouton « Télécharger » donne accès aux deux fichiers. Le lien suppose le dépôt TheGenyus/MotoGP et le domaine Pages par défaut. Toute personne connaissant le lien pourra jouer. Le lien peut être partagé et la page peut être indexée.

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

Le [workflow](../.github/workflows/release.yml) exécute les tests, construit le jeu, joue un week-end dans Chrome et déploie le dossier public. Il vérifie ensuite la révision sur le site et crée une [release GitHub](https://github.com/TheGenyus/MotoGP/releases/latest) avec les deux fichiers mobiles, une archive web et les deux QR. Les pull requests exécutent les tests sans publication. Un commit local reste local. Un push contenant plusieurs commits publie la dernière révision du lot.

En cas d’échec, consulter l’étape concernée. Si seule la release échoue après le déploiement, le site peut déjà afficher le nouveau jeu. Vérifier la révision du site et de la release avant de relancer. Utiliser une nouvelle exécution sur la version actuelle de `main` pour republier après correction des réglages. Pour revenir en arrière, publier une révision corrective approuvée qui conserve la compatibilité des sauvegardes.

## Fabrication des fichiers

Le code JavaScript reste commun. `npm run mobile` regroupe le jeu, ses styles et sa police dans un document autonome. Les deux applications l’affichent dans un composant intégré, sans ouvrir de navigateur externe.

**Android** · Exécuter `npm run android` à la racine avec le JDK 17, le SDK Android 35 et les outils de compilation 35.0.0. La version dérive du nombre de secondes depuis début 2025. Vérifier sa progression et inclure uniquement l’APK signé de `mobile/release` dans le commit. La commande `npm run android:key` sert uniquement à initialiser une nouvelle identité. Conserver une copie privée de `.signing/roll-and-race.p12` et de `.env`. Une nouvelle clé empêche la mise à jour des installations existantes. [Règles de mise à jour](https://developer.android.com/google/play/app-updates).

**iPhone** · GitHub Actions compare les ressources de l’APK avec la compilation du code source et contrôle le certificat Android. Un Mac Intel temporaire en lecture seule sur le dépôt exécute ensuite `bash scripts/ios.sh` avec le SDK iPhoneOS de Xcode pour créer l’IPA arm64. Aucun identifiant Apple ni clé privée de signature ne lui est transmis. Les tâches Linux publient le site et l’APK indépendamment du Mac, puis joignent l’IPA à la même release quand il est prêt. Si la tâche iPhone échoue, son lien direct reste indisponible jusqu’à sa réussite. Les fichiers publiés et les journaux sont publics. Aucun envoi vers les boutiques.

Le runner macOS standard est [gratuit pour un dépôt public](https://docs.github.com/en/actions/concepts/billing-and-usage). Revoir les tarifs en cas de passage à un dépôt privé ou à une machine de plus grande capacité.
