# Theme Studio pour Home Assistant

[English](../README.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [Español](README.es.md)

Theme Studio est une intégration personnalisée pour Home Assistant permettant de créer, prévisualiser et appliquer directement vos propres designs d’interface.

![Aperçu de l’interface de Theme Studio](images/v012/theme-studio-overview-v0121.png)

[Nouveautés de la version 0.12.2-beta.1](releases/v0.12.2-beta.1.md#français)

> Version actuelle : **0.12.2-beta.1**
>
> **Depuis la version 0.12.0 :** le [planificateur de volets](#0120--planificateur-de-volets) fonctionne sans carte sur le tableau de bord.
>
> **Accès :** Theme Studio est réservé aux administrateurs Home Assistant, car l’application d’un design écrit le fichier de thème généré et recharge les thèmes Home Assistant.
>
> Theme Studio est encore à un stade précoce de développement. Créez une sauvegarde de Home Assistant avant toute installation ou mise à jour.
>
> **Avis de transition :** l’édition directe et le déplacement des cartes ont été retirés dans la version 0.8.3, car le positionnement en pixels n’était pas fiable sur tous les appareils. La disposition et l’ordre des cartes se règlent de nouveau avec les outils du tableau de bord Home Assistant. Les anciennes règles de position sont conservées jusqu’à leur désactivation explicite dans Theme Studio.

Historique des versions : [Notes de version](https://github.com/CjonesLAB/ha-theme-studio/releases).

## Guides utilisateur

| Langue | Lire en ligne | Télécharger le PDF |
| --- | --- | --- |
| Français | [Ouvrir le guide](guides/GUIDE_UTILISATEUR.fr.md) | [Télécharger](downloads/theme-studio-guide-utilisateur-fr.pdf) |
| English | [Open guide](guides/USER_GUIDE.en.md) | [Download](downloads/theme-studio-user-guide-en.pdf) |
| Deutsch | [Anleitung öffnen](guides/BENUTZERHANDBUCH.de.md) | [PDF herunterladen](downloads/theme-studio-benutzerhandbuch-de.pdf) |
| Español | [Abrir la guía](guides/GUIA_USUARIO.es.md) | [Descargar](downloads/theme-studio-guia-usuario-es.pdf) |

## Fonctionnalités

### 0.12.0 : Planificateur de volets

Dans **Theme Studio → Planificateur de volets**, programmez un volet, une pièce de Home Assistant ou un groupe personnalisé. Choisissez une date unique ou une répétition hebdomadaire, à heure fixe ou en fonction du lever ou du coucher du soleil. Home Assistant exécute les règles actives même si le tableau de bord est fermé. Aucun fichier YAML, assistant Home Assistant ni carte n’est nécessaire.

Le planning de la semaine indique quels volets vont bouger et à quelle heure. Vous pouvez ignorer la prochaine fermeture d’un volet sans modifier sa règle. Dans l’onglet **Volets**, vous pouvez calibrer les volets à commande temporisée compatibles à l’aide de leur commande murale. L’assistant de calibrage n’envoie aucune commande de mouvement.

![Planning hebdomadaire des volets avec ouverture au lever du soleil et fermeture au coucher du soleil, interface allemande](images/v012/planner-week.png)

[Guide du planificateur](guides/GUIDE_UTILISATEUR.fr.md#14-programmer-les-volets-et-les-stores) · [Calibrer un volet sans carte](guides/GUIDE_UTILISATEUR.fr.md#calibrer-un-volet-sans-carte-sur-le-tableau-de-bord)

### 0.11.1 : mouvements fiables des volets et course d’apprentissage protégée

Pour les volets sans retour de position, la position estimée est désormais synchronisée par Home Assistant afin que le téléphone, la tablette et l’ordinateur affichent la même valeur. Les mouvements temporisés et les arrêts de sécurité continuent dans le backend même lorsque le tableau de bord est fermé. Les changements de direction, reconnexions, redémarrages, réponses tardives de l’appareil et échecs de l’arrêt sont gérés de manière défensive. L’éditeur de carte propose aussi des courses d’apprentissage protégées pour l’ouverture et la fermeture, avec un arrêt d’urgence toujours disponible et un arrêt de sécurité après 60 secondes au maximum. Toutes les nouvelles commandes et tous les messages sont disponibles en allemand, anglais, français et espagnol.

### 0.11.0 : cartes compactes Theme Studio

![Cartes Theme Studio pour l’énergie, les volets, l’éclairage et l’horloge](images/v011/device-cards-overview-v0110.png)

Trois cartes facultatives offrent des commandes directes sans encombrer le tableau de bord : une carte d’éclairage avec luminosité, canal blanc dédié, température de couleur et roue chromatique, une prise avec puissance en direct, énergie et mesures électriques associées, ainsi qu’une carte universelle pour volet avec ouverture, arrêt, fermeture, estimation visuelle de la position, choix du matériau, temps de course saisis manuellement et contrôle passif de l’actionneur. Ce contrôle observe uniquement les états Home Assistant et n’envoie aucune commande de mouvement. Pour les actionneurs confirmés sans retour de position, Home Assistant surveille lui-même le temps restant et envoie exactement une commande d’arrêt, même si le tableau de bord est fermé. Les réglages avancés s’ouvrent dans une boîte de dialogue opaque et défilable. Les cartes utilisent les variables et les surfaces de Home Assistant afin de conserver les designs, textures et effets de Theme Studio.

| Prises avec suivi d’énergie | Commande universelle de volet |
| --- | --- |
| ![Cartes de prise compactes avec puissance en direct](images/v011/power-cards-v0110.png) | ![Carte de volet compacte avec estimation visuelle de la position](images/v011/cover-card-v0111.png) |

| Détails de la prise | Détails du volet |
| --- | --- |
| ![Fenêtre de détail de la prise avec puissance en direct et mesures électriques](images/v011/power-card-details-v0110.png) | ![Fenêtre de détail du volet avec commandes d’ouverture, d’arrêt et de fermeture](images/v011/cover-card-details-v0111.png) |

| Configuration, apparence et contrôle passif de l’actionneur du volet |
| --- |
| ![Éditeur de la carte volet avec nom personnalisé, choix du matériau, aperçu, course d’apprentissage et contrôle passif de l’actionneur](images/v011/cover-card-editor-v0111.png) |

| Commande d’éclairage compacte | Canal blanc dédié | Commande des couleurs |
| --- | --- | --- |
| ![Carte d’éclairage compacte avec réglage de luminosité](images/v011/light-card-v0110.png) | ![Fenêtre de détail commandant directement le canal blanc](images/v011/light-card-white-channel-details-v0110.png) | ![Fenêtre de détail avec roue chromatique complète](images/v011/light-card-details-v0110.png) |

### 0.10.5 : confidentialité, stabilité et code plus clair

Les boîtes de dialogue utilisent désormais une surface Theme Studio entièrement opaque afin qu’aucun contenu du tableau de bord ne transparaisse. Avec le style Liquid Glass, l’arrière-plan est en plus fortement flouté, tout en conservant les textures et images d’arrière-plan choisies pour les cartes. Cette version découpe aussi les grands modules d’aperçu et de génération de thème, réduit les recalculs inutiles et étend les contrôles automatisés aux versions prises en charge de Home Assistant.

Chaque profil est un thème indépendant **clair** ou **sombre**. Définissez son nom et son mode avec **Créer un thème**, puis personnalisez-le. **Appliquer le thème** active ses couleurs et son mode fixe. Il n’y a plus de bascule ni de génération automatique du mode opposé dans un thème.

Les anciens profils sont séparés en deux profils nommés, sans modifier leurs couleurs enregistrées. Jusqu’à 64 thèmes sont possibles. Le stockage original est sauvegardé avant la première écriture de migration. Créez tout de même une sauvegarde complète de Home Assistant avant l’installation ou une mise à jour.

Les nouveaux exports JSON utilisent le format v2 à un seul thème. Les imports v1 permettent de choisir une variante. La galerie accepte les deux formats. Les thèmes importés conservent leur mode clair/sombre fixe et les aperçus sont filtrés en conséquence.

Les imports de la galerie conservent uniquement le titre comme nom du profil. L’indication séparée du mode n’apparaît qu’une fois ; elle n’est pas répétée pour les anciens noms se terminant déjà par « Clair » ou « Sombre ».

La galerie suit automatiquement le mode du profil chargé. Elle affiche uniquement les thèmes affectés à ce mode et utilise leur mode officiel lors de l’importation. Aucune palette claire ou sombre manquante n’est générée ni recolorée. Les anciennes catégories sans affectation claire/sombre restent masquées jusqu’à leur reclassement.

- enregistrement, chargement, renommage, duplication et suppression de profils personnalisés
- annulation et rétablissement des modifications
- indication visible des modifications non appliquées
- bref rappel visuel pour les modifications non enregistrées et une seule pulsation verte de confirmation après l’enregistrement
- effet d’arrière-plan Space Command avec champ d’étoiles et accents lumineux, sans grille visible
- style de cartes Liquid Glass facultatif avec un réglage de transparence de 0 à 100 %, flou d’arrière-plan, saturation et reflets ; les réglages de matériau incompatibles sont définis automatiquement et verrouillés lorsque le verre est actif
- style de cartes Tech Frame facultatif avec découpes asymétriques, contour fermé configurable, intensité lumineuse, couleur et épaisseur de bordure et ombre ; les titres restent inchangés tandis que les cartes normales et les fenêtres de détail opaques utilisent le cadre choisi
- les effets du tableau de bord sont automatiquement désactivés dans les réglages Home Assistant sous `/config` et dans les fenêtres superposées
- point de restauration automatique avant l’application d’un design
- restauration en un clic du dernier design actif, même après un redémarrage
- interface automatique en allemand, anglais, français ou espagnol
- commandes accessibles au clavier, focus visible et boîte de dialogue d’importation accessible
- diagnostic Home Assistant respectueux de la vie privée, limité aux états techniques et aux comptages
- barre d’actions toujours visible pendant le défilement
- export JSON portable sans associations d’entités locales ni chemins d’images d’arrière-plan
- validation et nettoyage côté serveur des fichiers JSON avant importation
- aperçu d’importation indiquant les réglages conservés et les contenus locaux supprimés
- affichage de la version installée dans le panneau
- séparation des réglages, profils enregistrés, thème actif et point de restauration pour chaque administrateur Home Assistant
- galerie de designs vérifiés avec aperçu complet en mode clair et sombre et importation en un clic
- galerie sur une seule ligne avec trois designs visibles sur ordinateur, flèches et navigation tactile
- envoi de designs sur [ha-theme-studio.com](https://ha-theme-studio.com/) pour vérification et publication
- couleurs principales, arrière-plans, cartes, textes, icônes et bordures configurables
- en-tête et barre latérale configurables séparément pour chaque mode
- couleurs personnalisées pour la navigation, le texte, les icônes et l’élément actif
- rayon, opacité, bordure et ombre des cartes
- dégradés et bibliothèque de plusieurs images d’arrière-plan
- sélection, renommage et suppression sécurisée des images
- effet d’arrière-plan **Space Command**
- effets de carte combinables :
  - **Status Pulse** pour les entités sélectionnées
  - **Energy Flow** pour les capteurs de puissance avec seuils d’avertissement et critiques
  - **Climate Aura** pour les capteurs de température et d’humidité
  - **Alert Focus** pour les capteurs d’alarme, de problème et de batterie
- recherche et sélection multiple dans toutes les listes d’entités
- affichage du nombre d’entités sélectionnées
- conservation des entités affectées aux effets
- enregistrement de tous les réglages dans Home Assistant
- création et activation directe d’un véritable thème Home Assistant
- retour sécurisé au design Home Assistant d’origine
- interface adaptée aux ordinateurs, tablettes et smartphones

Theme Studio est réservé aux administrateurs. Les réglages, profils, thème actif et point de restauration restent privés pour le compte administrateur actuel. Lors du premier accès après la mise à jour depuis la version 0.6.4, le thème existant est copié dans son espace personnel. Plusieurs administrateurs n’écrasent pas leurs profils enregistrés respectifs. La bibliothèque d’images d’arrière-plan reste partagée au sein de l’instance Home Assistant et peut être gérée et utilisée par les administrateurs.

## Captures d’écran

### Réglages avancés

| Couleurs et cartes | Navigation |
| --- | --- |
| ![Réglages des cartes avec Standard, Liquid Glass et Tech Frame](images/fine-settings-cards-tech-frame-v063.png) | ![Personnalisation de l’en-tête, de la barre latérale et de la navigation](images/fine-settings-navigation-v044.png) |

| Arrière-plan et bibliothèque | Effets et sélection d’entités |
| --- | --- |
| ![Sélection, téléversement et bibliothèque d’images](images/fine-settings-background-library-v090.png) | ![Effets avec sélection multiple et recherche](images/dashboard-effects-entity-selection-v090.png) |

## Publier votre design

Les profils peuvent être envoyés directement sur [ha-theme-studio.com](https://ha-theme-studio.com/) pour la galerie communautaire. Exportez le profil au format JSON portable, connectez-vous au site avec un compte GitHub, puis utilisez **Soumettre un design**. Les chemins d’images locaux, les effets du tableau de bord et les associations d’entités ne sont pas exportés. Lors d’une importation locale, Theme Studio affiche d’abord un aperçu validé et n’enregistre le profil qu’après confirmation. Chaque envoi est vérifié avant publication afin de préserver une galerie claire et cohérente.

## Installation avec HACS

[![Ouvrir Theme Studio dans HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=CjonesLAB&repository=ha-theme-studio&category=integration)

[![Ajouter Theme Studio à Home Assistant](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=theme_studio)

Theme Studio apparaît ensuite dans la barre latérale pour les administrateurs Home Assistant.

Theme Studio enregistre automatiquement son module d’effets du tableau de bord. Aucune entrée `frontend.extra_module_url` n’est nécessaire.

## Installation manuelle

1. Copiez le dossier `custom_components/theme_studio` de la version actuelle vers `/config/custom_components/theme_studio`.
2. Activez les thèmes dans `/config/configuration.yaml` :

   ```yaml
   frontend:
     themes: !include_dir_merge_named themes
   ```

3. Vérifiez la configuration et redémarrez Home Assistant :

   ```bash
   ha core check
   ha core restart
   ```

4. Ajoutez ensuite **Theme Studio** depuis **Paramètres → Appareils et services → Ajouter une intégration**.

## Utilisation

1. Connectez-vous avec un compte administrateur Home Assistant et ouvrez **Theme Studio** depuis la barre latérale.
2. Choisissez un design vérifié dans la **Galerie communautaire** et utilisez **Importer en un clic**, ou chargez votre propre profil.
3. Choisissez un thème enregistré ou créez un thème avec un nom et un mode fixe clair/sombre.
4. Ajustez les couleurs, cartes, éléments de navigation et arrière-plans.
5. Activez les effets souhaités sous **Effets du tableau de bord**.
6. Filtrez les entités par nom, identifiant ou classe d’appareil et sélectionnez-en plusieurs.
7. Enregistrez éventuellement le design complet comme profil réutilisable.
8. Sélectionnez **Appliquer le thème** pour enregistrer et activer le thème.

**Restaurer le thème Home Assistant par défaut** désactive Theme Studio et réinitialise l’apparence de l’administrateur actuel sur le thème Home Assistant par défaut en mode **Auto**. Les options natives **Auto / Clair / Sombre** redeviennent disponibles. Les profils et images enregistrés sont conservés. Les anciennes installations restées sur Theme Studio après une restauration sont réparées automatiquement à l’ouverture du panneau.

Avant chaque application, Theme Studio sauvegarde automatiquement l’état actif. **Restaurer le dernier design** permet de le réactiver même après un redémarrage. L’état remplacé devient à son tour le nouveau point de restauration.

Les profils peuvent être chargés, mis à jour, renommés, dupliqués ou supprimés. Le dernier profil activé est sélectionné automatiquement à la prochaine ouverture. **Exporter le JSON** enregistre les réglages visuels portables ; **Importer le JSON** les charge dans une autre installation. Les effets, associations d’entités et chemins d’images locaux sont volontairement exclus.

Les entrées des listes déroulantes utilisent une couleur de sélection fixe et fortement contrastée afin que les noms de profils restent lisibles, même avec un design très clair.

La galerie intégrée affiche uniquement les designs vérifiés et publiés sur [ha-theme-studio.com](https://ha-theme-studio.com). Chaque aperçu reproduit un tableau de bord compact et suit le mode clair ou sombre sélectionné. Home Assistant valide de nouveau chaque profil importé. Les chemins d’images locaux du créateur ne sont pas importés.

Jusqu’à 24 fichiers JPG, PNG ou WebP peuvent être gérés dans **Arrière-plan → Bibliothèque d’images**. Les images utilisées sont protégées contre une suppression accidentelle. Les effets de carte s’appliquent uniquement aux entités sélectionnées.

### CSS expert

Dans la version 0.9, la section CSS hérité apparaît uniquement si le profil sélectionné contient déjà du CSS ou des règles visuelles d’une ancienne version. Les données restent propres au compte administrateur actuel et ne sont jamais modifiées automatiquement. Les règles existantes peuvent être activées, désactivées, modifiées ou supprimées.

> **Fonction expérimentale héritée :** la version 0.9 ne propose plus de nouvelles règles, de copies, d’exemples CSS ni de positions de cartes. Les valeurs X/Y existantes peuvent être supprimées avec **Désactiver tous les ajustements de position**, sans modifier les autres valeurs des cartes.

> **Compatibilité :** les effets de carte et le CSS expert reposent sur la structure standard des cartes Lovelace. Les tableaux de bord entièrement personnalisés ou les panneaux personnalisés qui génèrent leur propre structure HTML ou leurs propres composants Web ne sont pas pris en charge par ces fonctions. Les couleurs du thème et les variables Home Assistant compatibles peuvent encore s’appliquer, mais les effets de carte n’y sont pas garantis.

## Mise à jour

### Avec HACS

Installez la mise à jour dans HACS, puis redémarrez Home Assistant.

### Manuellement

Remplacez l’intégralité du dossier `custom_components/theme_studio` par les fichiers de la nouvelle version et redémarrez Home Assistant.

Rechargez ensuite complètement l’interface :

- ordinateur : `Ctrl + F5`
- application Companion : fermez complètement l’application puis rouvrez-la

La version actuelle est disponible sur la [page des versions](https://github.com/CjonesLAB/ha-theme-studio/releases/latest).

## Tests automatisés

À chaque push et pull request, GitHub vérifie automatiquement :

- la syntaxe des fichiers Python et JavaScript
- le nettoyage sécurisé des profils portables
- la suppression des chemins locaux, effets et associations d’entités
- le rejet des données de réglages ou de restauration endommagées
- la conservation des points de restauration
- le nettoyage et la limitation des profils enregistrés
- la validation et la mise en cache sécurisées des données de la galerie
- la détection et la protection des images locales
- la migration des anciens formats de réglages et d’effets

Les tests s’exécutent avec Home Assistant 2026.8.1. Pour les lancer localement avec Python 3.14 :

```bash
python -m pip install --requirement requirements_test.txt
python -m pytest
```

## Données créées

```text
/config/themes/theme_studio.yaml
/config/www/theme_studio/
/config/.storage/theme_studio.settings
/config/.storage/theme_studio.profiles
/config/.storage/theme_studio.backgrounds
```

Ces fichiers propres à l’utilisateur ne font pas partie du dépôt et ne sont pas écrasés par une mise à jour.

## Confidentialité

La modification des designs, la création du thème, les profils et les images personnalisées restent dans Home Assistant. Pour afficher la galerie facultative, Home Assistant établit une connexion HTTPS avec `ha-theme-studio.com`. Des données techniques nécessaires, telles que l’adresse IP, peuvent apparaître dans les journaux du serveur. Les identifiants Home Assistant, les états des entités et les images locales ne sont pas transmis.

Le téléchargement de diagnostic proposé par Home Assistant ne contient volontairement aucune couleur, valeur de design, ID d’entité, nom de profil, nom ou chemin d’image, information d’identification ou design enregistré. Il indique uniquement la version de Theme Studio, les versions des formats de stockage, la validité des stockages, la disponibilité des fonctions et des comptages anonymes. Pour créer le fichier destiné au support, ouvrez **Paramètres → Appareils et services → Theme Studio → Télécharger les diagnostics**.

## Signaler un problème

Signalez les erreurs et suggestions dans le [système de suivi GitHub](https://github.com/CjonesLAB/ha-theme-studio/issues). Indiquez si possible les versions de Home Assistant et Theme Studio, la plateforme et les messages de journal pertinents.

## Transparence du développement

Certaines parties du développement, de la révision, des tests et de la documentation ont été réalisées avec l’aide d’OpenAI Codex. Les commits créés avec cette assistance portent la mention `Assisted-by: OpenAI Codex`. Cette mention ne représente pas un compte collaborateur GitHub et n’accorde aucun accès au dépôt.

## Licence

Theme Studio est publié sous [licence MIT](../LICENSE).
