# Theme Studio 0.12.2-beta.1 - Guide utilisateur

[English](USER_GUIDE.en.md) | [Deutsch](BENUTZERHANDBUCH.de.md) | **Français** | [Español](GUIA_USUARIO.es.md)

[Télécharger le PDF](../downloads/theme-studio-guide-utilisateur-fr.pdf) | [Dernière version](https://github.com/CjonesLAB/ha-theme-studio/releases/latest) | [Signaler un problème](https://github.com/CjonesLAB/ha-theme-studio/issues)

Ce guide présente Theme Studio, de l’installation à la conception visuelle mobile du tableau de bord et à la gestion sûre des anciennes règles. Il s’applique à la version **0.12.2-beta.1**.

> Créez toujours une sauvegarde complète de Home Assistant avant une installation, une mise à jour ou une modification importante du design.

![Theme Studio avec profils, réglages et aperçu](../images/v012/theme-studio-overview.png)

## Sommaire

1. Prérequis et compatibilité
2. Installation
3. Premier démarrage et interface
4. Galerie communautaire
5. Profils de design
6. Couleurs, cartes, navigation et arrière-plan
7. Effets du tableau de bord et des cartes
8. CSS hérité et anciennes règles de position
9. Appliquer, annuler, restaurer et réinitialiser
10. Importation, exportation et publication JSON
11. Réglages par administrateur, données et confidentialité
12. Mise à jour
13. Dépannage et méthode recommandée
14. Programmer les volets et les stores

### Nouveautés de la version 0.11.0

![Vue d’ensemble des cartes Theme Studio pour l’énergie, les volets, l’éclairage et l’horloge](../images/v011/device-cards-overview-v0110.png)

La version 0.11.0 ajoute trois cartes d’appareil Theme Studio facultatives et compactes. Elles suivent le design Theme Studio actif et proposent des commandes ciblées sans occuper durablement une grande partie du tableau de bord.

#### Carte prise et énergie

La carte prise regroupe la commande, la puissance actuelle, l’énergie totale, un graphique compact et une fenêtre d’analyse séparée. Les capteurs compatibles supplémentaires, comme la tension et le courant, sont détectés automatiquement lorsqu’ils sont disponibles.

![Cartes prises compactes avec puissance et énergie en direct](../images/v011/power-cards-v0110.png)

![Détails de la prise avec graphique de puissance et mesures supplémentaires](../images/v011/power-card-details-v0110.png)

#### Carte lumière

La carte lumière permet l’allumage et la variation directs. Sa fenêtre de détails sépare la couleur de la commande blanche native. Selon la lampe, elle commande directement un canal W dédié, les canaux blancs RGBW/RGBWW ou la plage de température déclarée, sans recréer le blanc avec les canaux RVB.

![Carte lumière compacte avec réglage de luminosité](../images/v011/light-card-v0110.png)

![Détails de la lumière avec commande directe du canal blanc](../images/v011/light-card-white-channel-details-v0110.png)

![Détails de la lumière avec cercle chromatique complet](../images/v011/light-card-details-v0110.png)

#### Carte universelle pour volet

La carte volet prend en charge les entités Cover normales de Home Assistant. Elle offre l’ouverture, l’arrêt et la fermeture, une fenêtre animée, un nom facultatif, le choix du matériau et de la surface, la saisie manuelle des temps de course, un contrôle passif de l’actionneur et une course d’apprentissage protégée. Pendant le contrôle passif, l’utilisateur actionne uniquement l’interrupteur mural ; Theme Studio observe les états signalés et n’envoie aucune commande de mouvement. Après confirmation, une course d’ouverture ou de fermeture peut être lancée. « Fin de course atteinte et arrêter » arrête immédiatement le moteur et enregistre le temps mesuré. Un arrêt d’urgence permanent et un arrêt de sécurité géré par Home Assistant après 60 secondes au maximum protègent la course d’apprentissage.

![Carte volet compacte avec fenêtre animée](../images/v011/cover-card-v0111.png)

![Éditeur de la carte volet avec apparence, course d’apprentissage et contrôle passif de l’actionneur](../images/v011/cover-card-editor-v0111.png)

![Détails du volet avec commandes claires d’ouverture, d’arrêt et de fermeture](../images/v011/cover-card-details-v0111.png)

> Pour les entités Cover sans retour de position, le pourcentage affiché est une estimation basée sur le temps de course saisi manuellement et porte le signe `~`. Les fins de course physiques et l’appareil restent prioritaires. Après une commande directe depuis la carte, Home Assistant exécute le mouvement et envoie une commande d’arrêt à la fin du temps de course restant calculé, même si le tableau de bord a été fermé. En cas d’échec de l’arrêt, Home Assistant peut renouveler la commande. La commande temporisée depuis la carte n’est activée que si l’intégration Cover prend en charge l’arrêt et si le contrôle passif de l’actionneur a été confirmé. Après un redémarrage de Home Assistant, Home Assistant tente par précaution d’arrêter toute manœuvre inachevée enregistrée.

### Nouveautés de la version 0.10.0

La version 0.10.0 ajoute 40 textures Carbon, Métal, Bois et Abstrait. Elles peuvent habiller le tableau de bord, toutes les cartes ou une carte précise depuis l’éditeur natif de Home Assistant. Des réglages globaux d’assombrissement et d’opacité préservent la lisibilité. La nouvelle horloge Theme Studio s’ajoute depuis le sélecteur de cartes, en version analogique ou numérique. Les cadres d’effet restent désormais à l’intérieur des cartes et sont limités à 2 px.

## 1. Prérequis et compatibilité

Theme Studio est une intégration personnalisée Home Assistant. Les droits d’administrateur sont nécessaires pour l’installation et pour toute utilisation quotidienne, car l’application d’un design écrit le fichier de thème généré et recharge les thèmes Home Assistant.

Theme Studio génère un véritable thème Home Assistant. Les couleurs et variables compatibles peuvent donc agir sur de nombreuses pages. Les effets de carte et le CSS expert nécessitent toutefois la structure standard des cartes **Lovelace**.

> **Limitation importante :** les tableaux de bord entièrement personnalisés ou les panneaux personnalisés qui génèrent leur propre structure HTML ou leurs propres composants Web ne sont pas pris en charge par les effets de carte ou le CSS expert. Les couleurs de base du thème peuvent encore fonctionner, mais les effets ne sont pas garantis.

À retenir également :

- Les effets sont désactivés dans les paramètres Home Assistant sous `/config` et dans les dialogues.
- L’option système **Réduire les animations** désactive automatiquement les effets animés.
- Les règles expertes peuvent nécessiter une adaptation après une mise à jour de Home Assistant.
- L’interface s’adapte à l’ordinateur, la tablette et le téléphone.

## 2. Installation

### 2.1 Recommandé : installation avec HACS

[![Ouvrir Theme Studio dans HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=CjonesLAB&repository=ha-theme-studio&category=integration)

[![Ajouter Theme Studio à Home Assistant](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=theme_studio)

Theme Studio apparaît ensuite dans la barre latérale pour les administrateurs Home Assistant. Le module d’effets est enregistré automatiquement ; aucune entrée `frontend.extra_module_url` n’est nécessaire.

### 2.2 Installation manuelle

1. Téléchargez le paquet de la dernière version GitHub.
2. Copiez le dossier `theme_studio` dans `/config/custom_components/theme_studio`.
3. Vérifiez que les thèmes sont activés dans `/config/configuration.yaml` :

```yaml
frontend:
  themes: !include_dir_merge_named themes
```

4. Vérifiez la configuration et redémarrez Home Assistant.
5. Ajoutez Theme Studio sous **Paramètres -> Appareils et services**.

Après une installation ou une mise à jour, rechargez complètement le navigateur avec `Ctrl + F5`. Fermez et rouvrez entièrement l’application Companion.

## 3. Premier démarrage et interface

Connectez-vous avec un compte administrateur Home Assistant et ouvrez Theme Studio depuis la barre latérale. Les actions principales se trouvent en haut :

- **Annuler / Rétablir :** corriger les modifications non appliquées.
- **Appliquer le thème :** enregistrer les valeurs, générer le thème et l’activer pour l’administrateur actuel.
- **Restaurer le dernier design :** revenir à l’état précédent sauvegardé automatiquement.
- **Version :** afficher la version installée.

La page contient trois zones principales :

1. **Galerie communautaire** pour les designs vérifiés.
2. **Mes profils de design** pour enregistrer et échanger des designs complets.
3. **Réglages** pour les couleurs, cartes, navigation, arrière-plan et effets.

L’aperçu réagit immédiatement. Le véritable thème Home Assistant ne change qu’après **Appliquer le thème**. Un message indique les modifications non appliquées ou non enregistrées dans le profil.

![Aperçu mobile avec accès direct aux sections de réglage](../images/mobile-preview-navigation-v090.png)

Sur téléphone, l’aperçu est le point de départ : touchez **Couleurs**, **Cartes**, **Navigation**, **Arrière-plan** ou **Effets**. Un aperçu compact reste visible en haut pendant le défilement des réglages. **Retour à l’aperçu** revient au choix des sections. **Appliquer le thème** enregistre et active le profil sélectionné, puis revient à l’aperçu et au choix des sections. Sur ordinateur, l’aperçu et les réglages restent côte à côte.

## 4. Galerie communautaire

La galerie charge des designs vérifiés depuis [ha-theme-studio.com](https://ha-theme-studio.com/). Chaque aperçu montre un tableau de bord compact et respecte le mode clair ou sombre du design.

1. Utilisez **Actualiser** si nécessaire.
2. Parcourez les designs avec les flèches ou un geste de balayage.
3. Choisissez **Importer en un clic**.
4. Sélectionnez le profil importé sous **Mes profils de design**.
5. Appuyez sur **Appliquer le thème**.

Les profils sont validés avant leur enregistrement. Les chemins d’images locaux du créateur ne sont pas importés, car les fichiers correspondants n’existent pas sur votre installation.

## 5. Profils de design

Un profil représente exactement **un design clair ou un design sombre**. Aucune variante opposée n’est générée automatiquement dans le même profil.

### Créer un profil

1. Saisissez un nom unique.
2. Choisissez **Clair** ou **Sombre**.
3. Sélectionnez **Créer un thème**.
4. Personnalisez-le dans les réglages.
5. Sélectionnez **Appliquer le thème**. Le profil choisi est enregistré automatiquement avant son activation.

### Gérer les profils

- **Charger :** placer les valeurs du profil dans l’éditeur.
- **Mettre à jour :** enregistrer les modifications dans le profil sélectionné.
- **Renommer :** changer uniquement son nom.
- **Dupliquer :** créer une copie indépendante.
- **Supprimer :** retirer le profil ; le thème actif reste en place jusqu’à la prochaine application.

Sur petit écran, seules les actions nécessaires à l’édition courante sont affichées. **Dupliquer**, **Exporter JSON** et **Importer JSON** restent disponibles dans la vue ordinateur.

Jusqu’à 64 designs indépendants peuvent être enregistrés. Le dernier profil appliqué est sélectionné automatiquement à la prochaine ouverture.

## 6. Couleurs, cartes, navigation et arrière-plan

### 6.1 Couleurs

La section **Couleurs** propose une couleur principale, des accents prédéfinis et les couleurs d’arrière-plan. Vérifiez le contraste du texte dans l’aperçu puis sur le véritable tableau de bord.

### 6.2 Cartes

![Réglages Standard, Verre et Tech Frame](../images/fine-settings-cards-tech-frame-v063.png)

Trois styles sont disponibles :

- **Standard :** cartes Home Assistant classiques sans filtre de verre.
- **Verre :** transparence, flou, saturation et reflets ; les valeurs incompatibles sont gérées automatiquement, avec une présentation plus simple si une fonction du navigateur n’est pas disponible.
- **Tech Frame :** coins asymétriques, contour fermé, lueur, bordure et ombre réglables.

Selon le style, vous pouvez régler le rayon ou la découpe, la couleur de carte, le texte, les icônes, la bordure, l’opacité, l’épaisseur, l’ombre, le flou et la lueur.

### 6.3 Navigation

![Navigation avec en-tête, barre latérale et élément actif](../images/fine-settings-navigation-v044.png)

L’en-tête et la barre latérale disposent de couleurs propres pour l’arrière-plan, le texte, les icônes et l’accent. Testez le résultat avec la barre latérale ouverte et fermée.

### 6.4 Arrière-plan

![Choix de l’arrière-plan et bibliothèque d’images](../images/fine-settings-background-library-v090.png)

Choisissez une couleur, un dégradé ou une image. La bibliothèque accepte jusqu’à 24 fichiers JPG, PNG ou WebP.

Theme Studio conserve les images importées dans un dossier protégé, en dehors de `www`. Lors de la mise à jour, les images identifiées comme des imports de Theme Studio sont déplacées automatiquement et restent associées à vos designs. Les autres fichiers ne sont pas modifiés. Si vous avez utilisé un ancien lien `/local/` en dehors de Theme Studio, remplacez-le séparément. Seuls les administrateurs gèrent la bibliothèque ; les utilisateurs connectés voient toujours les images sur leurs tableaux de bord.

- Seuls les administrateurs peuvent ajouter, renommer ou supprimer les images partagées.
- Chaque administrateur peut sélectionner une image disponible pour son design personnel.
- Une image utilisée par le design actif ou un profil est protégée contre la suppression.
- **Assombrir l’arrière-plan** améliore la lisibilité sur une image claire.

## 7. Effets du tableau de bord et des cartes

![Effets avec recherche d’entités et sélection multiple](../images/dashboard-effects-entity-selection-v090.png)

### Effet d’arrière-plan

**Space Command** ajoute un champ d’étoiles et des accents lumineux. Il fonctionne en mode clair et sombre, sauf si **Réduire les animations** est activé.

### Effets de carte

Les effets ne s’appliquent qu’aux entités sélectionnées :

- **Status Pulse :** pulsation pour les états.
- **Energy Flow :** affichage lié à la consommation avec seuils d’avertissement et critique.
- **Climate Aura :** couleurs liées à la température ou à l’humidité.
- **Alarm Focus :** mise en évidence des alarmes, problèmes et batteries.

Recherchez par nom, identifiant ou classe d’appareil, puis sélectionnez plusieurs entités. **Désactiver tous les effets de carte** supprime toutes les associations.

Une carte sans structure Lovelace standard peut empêcher la détection de l’entité. Ces effets ne sont pas disponibles dans les tableaux de bord entièrement personnalisés.

## 8. CSS hérité et anciennes règles de position

La version 0.9 revient entièrement au flux sans code pour les nouveaux designs. La section CSS apparaît uniquement si le profil chargé contient déjà du CSS libre ou des règles visuelles d’une ancienne version de Theme Studio. Elle reste masquée pour les profils sans données héritées.

> **Principe de compatibilité :** les données CSS existantes ne sont jamais modifiées ni supprimées automatiquement lors du chargement ou de l’enregistrement. La version 0.9 ne crée plus de règle CSS, de copie de règle ni de position de carte.

Les règles existantes peuvent être activées, désactivées, modifiées ou supprimées. Le CSS libre existant peut être maintenu, désactivé ou effacé. Ces données restent privées pour l’administrateur actuel.

### 8.1 Désactiver les anciens ajustements de position

Theme Studio détecte les règles créées par d’anciennes versions qui contiennent des valeurs X/Y et affiche **Anciennes règles de position détectées**.

1. Vérifiez le design concerné avant de le modifier.
2. Sélectionnez **Désactiver tous les ajustements de position**.
3. Confirmez la demande.
4. Appliquez le design.

Seuls les décalages horizontaux et verticaux sont supprimés. L’espacement intérieur, la largeur, la hauteur minimale, les colonnes, l’opacité, la taille du texte, les coins, la cible et la restriction d’appareil restent inchangés. Les règles enregistrées ne sont pas supprimées.

### 8.2 Gérer la disposition des cartes

Utilisez l’éditeur natif de Home Assistant pour déplacer les cartes, modifier les sections, la taille ou la disposition. Le tableau de bord reste ainsi adaptatif et utilise les règles de mise en page prises en charge par Home Assistant sur ordinateur, tablette et téléphone.

### 8.3 Entretenir les règles et le CSS libre existants

L’éditeur de règle s’ouvre uniquement avec **Modifier** sur une règle existante. Les cibles et restrictions d’appareil existantes sont conservées. `@import`, les URL distantes/data et les constructions exécutables anciennes restent refusés. Si un ancien profil pose problème, désactivez d’abord la règle concernée ou le CSS hérité de ce profil. Les exports JSON portables excluent volontairement ces anciennes données.

## 9. Appliquer, annuler, restaurer et réinitialiser

- **Annuler / Rétablir** agit sur les modifications actuelles.
- **Mettre à jour le profil** enregistre les changements sans activer le thème.
- **Appliquer le thème** enregistre automatiquement le profil sélectionné, génère le thème et l’active. Sur téléphone, Theme Studio revient ensuite à l’aperçu et au choix des sections.
- Avant chaque application, l’état actif devient un point de restauration.
- **Restaurer le dernier design** échange l’état actif avec ce point.
- **Restaurer le thème Home Assistant par défaut** désactive Theme Studio pour l’administrateur actuel et revient au mode **Auto**. Profils et images sont conservés.

Si l’aperçu est correct mais pas le véritable tableau de bord, appliquez le thème ou rechargez complètement le navigateur.

## 10. Importation, exportation et publication JSON

### Exportation

**Exporter le JSON** crée un profil portable avec les couleurs et les réglages des cartes, de navigation et d’arrière-plan.

Sont volontairement exclus :

- les fichiers et chemins d’images locaux
- les effets et associations d’entités
- le CSS expert et les règles visuelles

Ces données sont propres à l’installation ou à l’utilisateur.

### Importation

1. Choisissez **Importer le JSON**.
2. Sélectionnez un fichier de 1 Mo maximum.
3. Vérifiez l’aperçu validé.
4. Confirmez explicitement.
5. Sélectionnez le profil créé et appliquez-le.

### Publication

Un profil exporté peut être envoyé avec **Soumettre un design** sur [ha-theme-studio.com](https://ha-theme-studio.com/). La connexion utilise GitHub et chaque design est contrôlé avant publication.

## 11. Réglages par administrateur, données et confidentialité

Depuis la version 0.7.0, chaque administrateur Home Assistant possède ses réglages, profils, design actif, règles expertes et points de restauration. Plusieurs administrateurs n’écrasent pas leurs designs enregistrés respectifs. La bibliothèque d’images reste partagée et administrée par les administrateurs.

Les données restent locales, notamment dans :

```text
/config/themes/theme_studio.yaml
/config/www/theme_studio/
/config/.storage/theme_studio.settings
/config/.storage/theme_studio.profiles
/config/.storage/theme_studio.backgrounds
```

Seule la galerie facultative communique en HTTPS avec `ha-theme-studio.com`. Les identifiants, états d’entités et images locales ne sont pas transmis. Le diagnostic Home Assistant contient uniquement des états techniques et des nombres anonymes.

## 12. Mise à jour

### HACS

1. Installez la mise à jour dans HACS.
2. Redémarrez Home Assistant.
3. Utilisez `Ctrl + F5` ou redémarrez l’application Companion.

### Manuellement

Remplacez l’intégralité de `/config/custom_components/theme_studio` par le dossier de la nouvelle version. Ne mélangez pas les fichiers de versions différentes. Redémarrez ensuite Home Assistant et l’interface.

Les mises à jour normales ne remplacent pas les profils ni les réglages personnels. Une sauvegarde reste recommandée.

## 13. Dépannage et méthode recommandée

| Problème | Solution |
| --- | --- |
| Theme Studio manque dans la barre latérale | Ajoutez l’intégration sous **Paramètres -> Appareils et services**, puis redémarrez. |
| Les changements restent dans l’aperçu | Choisissez **Appliquer le thème**. |
| L’ancienne interface reste après la mise à jour | Rechargez avec `Ctrl + F5` ou redémarrez l’application. |
| Les effets manquent | Utilisez Lovelace, choisissez des entités compatibles et vérifiez **Réduire les animations**. |
| Les effets manquent dans un tableau personnalisé | Les tableaux entièrement personnalisés et panneaux personnalisés ne prennent pas en charge les effets de carte. |
| La section CSS hérité manque | La version 0.9 l’affiche uniquement pour les profils contenant déjà d’anciennes données CSS. |
| Une carte saute ou devient inutilisable | Désactivez l’ancienne règle concernée ou supprimez uniquement ses valeurs de position. |
| Une image ne peut pas être supprimée | Elle est encore utilisée par le design actif ou un profil. |
| L’import ne contient pas les effets/CSS | C’est normal : les profils JSON ne contiennent que les valeurs portables. |

Méthode recommandée :

1. Créez une sauvegarde.
2. Créez un profil clair ou sombre.
3. Réglez les couleurs et la navigation.
4. Choisissez le style de carte et l’arrière-plan.
5. Appliquez le design ; le profil sélectionné est enregistré automatiquement.
6. Affectez les effets à peu d’entités adaptées.
7. Gérez l’ordre et la disposition des cartes uniquement dans l’éditeur Home Assistant.
8. Ouvrez le CSS hérité uniquement pour entretenir des règles existantes.

Pour obtenir de l’aide, indiquez les versions de Home Assistant et Theme Studio, la plateforme, le type de tableau de bord et les journaux utiles dans le [suivi des problèmes GitHub](https://github.com/CjonesLAB/ha-theme-studio/issues).

## 14. Programmer les volets et les stores

Avec un compte administrateur Home Assistant, ouvrez **Theme Studio → Planificateur de volets**. Depuis la carte Theme Studio d’un volet, **Détails → Planning → Planificateur de volets** permet d’accéder directement à sa programmation. Home Assistant conserve et exécute les règles, même lorsque le tableau de bord est fermé. Il n’est pas nécessaire de créer un assistant, un blueprint ni une automatisation pour chaque règle.

**Faut-il ajouter la carte volet de Theme Studio ?** Non. Un volet qui sait atteindre une position donnée peut être programmé directement. Pour un relais sans retour de position, ouvrez **Planificateur de volets → Volets → Calibrer**. À la commande murale, ouvrez, arrêtez, fermez, puis arrêtez de nouveau. Chronométrez ensuite les deux courses complètes ou saisissez les temps déjà mesurés. Indiquez la butée réellement atteinte et validez. Les réglages sont enregistrés pour le volet et repris par toute carte ajoutée par la suite. L’assistant n’envoie aucune commande de mouvement ; la surveillance de sécurité déjà en place reste active.

![Planning hebdomadaire des ouvertures et des fermetures](../images/v012/planner-week.png)

### Le relais est dans Home Assistant, mais pas dans le planificateur

Ouvrez **Paramètres → Appareils et services → Entités**, recherchez le récepteur — « Easywave neo Motor 1 neu », par exemple — et regardez l’**identifiant de l’entité**. C’est le début de cet identifiant qui compte, pas le nom affiché ni l’icône.

- **L’identifiant commence par `cover.` :** Home Assistant reconnaît déjà le volet. Ouvrez les paramètres **de l’entité** à l’aide de la roue dentée. Dans **Afficher en tant que** (le libellé peut varier), choisissez le type d’équipement : un store à lames (`blind`) ou un volet roulant (`shutter`), par exemple. Enregistrez, puis vérifiez la zone qui lui est attribuée. Les règles par pièce prennent en compte les classes `blind`, `shutter`, `shade` et `curtain`. Sans classe, vous pouvez sélectionner le volet individuellement ou l’ajouter à un groupe du planificateur, mais il ne sera pas inclus automatiquement dans une règle par pièce. À défaut d’une zone propre à l’entité, celle de l’appareil s’applique. [Home Assistant : modifier la classe d’un volet](https://www.home-assistant.io/integrations/cover/#changing-the-device-class-of-a-cover)
- **L’identifiant commence par `switch.` ou `button.` :** Changer le nom, l’icône ou `device_class` ne suffit pas à créer une entité `cover.`. Cherchez d’abord un mode **volet roulant** ou **Cover** dans l’interface de l’appareil ou dans les options de l’intégration. Suivez la procédure du fabricant, puis consultez à nouveau les entités. Par exemple, sur un Shelly 2PM Gen3 compatible, l’interface Web du module propose **Settings → Device profile → Cover**. [Home Assistant : entités de type volet chez Shelly](https://www.home-assistant.io/integrations/shelly/#cover-entities)
- **Aucun mode volet :** Si le moteur dispose déjà de commandes distinctes et fiables pour ouvrir, fermer et arrêter, vous pouvez créer une entité volet à partir d’un modèle dans **Paramètres → Appareils et services → Entrées (assistants) → Créer une entrée → Modèle (Template)**. Affectez les commandes existantes aux trois actions, choisissez la classe, puis sélectionnez la nouvelle entité `cover.` dans Theme Studio. Ne renseignez une position que si vous disposez d’un retour réel. Une seule impulsion dont l’effet dépend de l’état du moteur ne remplace pas trois commandes fiables. Ne programmez pas le volet avant de les avoir essayées. [Home Assistant : créer une entité à partir d’un modèle](https://www.home-assistant.io/integrations/template/#creating-a-template-helper-from-the-user-interface) · [Options du modèle de volet](https://www.home-assistant.io/integrations/template/#cover)

<!-- Capture à ajouter : réglages de l’entité Home Assistant, avec l’identifiant et la liste du type d’affichage. -->

Si une entité `cover.` n’a pas d’identifiant unique et que le choix du type n’est pas disponible, indiquez la classe dans `configuration.yaml`, sous les clés `homeassistant:` et `customize:` existantes. Ne dupliquez pas ces clés. Si `customize: !include customize.yaml` est déjà configuré, ajoutez uniquement l’entrée commençant par `cover.…` dans ce fichier. Vérifiez la configuration avant de recharger la configuration de base de Home Assistant. Cette modification ne change pas les commandes du relais. [Home Assistant : personnaliser une entité en YAML](https://www.home-assistant.io/integrations/homeassistant/#editing-entity-settings-in-yaml)

```yaml
homeassistant:
  customize:
    cover.easywave_neo_motor_1_neu:
      device_class: blind
```

Pour contrôler le résultat, recherchez l’entité dans **Outils de développement → États** et vérifiez la présence de `device_class: blind` ou de la classe choisie. Ne modifiez pas l’état manuellement dans cet écran : cela ne change ni le type ni la configuration permanente. De retour dans le planificateur, cliquez sur **Recharger**.

### Calibrer un volet sans carte sur le tableau de bord

![Volet calibré avec ses temps de course et son modèle](../images/v012/planner-covers.png)

1. Ouvrez **Theme Studio → Planificateur de volets → Volets**. Choisissez **Calibrer**, ou **Recalibrer** si des temps de course existent déjà. Un volet qui sait atteindre une position donnée n’a pas besoin d’être calibré ici.
2. Placez le volet à mi-course. Sélectionnez **Démarrer le contrôle passif**, puis utilisez la commande murale : **ouvrir → arrêter → fermer → arrêter**. Attendez que chaque étape soit reconnue. Si l’arrêt n’est pas détecté, ne poursuivez pas.
3. Pour mesurer l’ouverture, partez du volet complètement fermé et sélectionnez **Chronométrer l’ouverture**. Lancez le mouvement depuis la commande murale et ne validez la mesure qu’à l’arrivée en butée. Partez ensuite du volet complètement ouvert et répétez l’opération avec **Chronométrer la fermeture**. Vous pouvez aussi saisir les durées déjà mesurées en secondes.
4. Une fois le volet à l’arrêt, indiquez sous **Position en butée connue** s’il est réellement ouvert ou fermé à fond. Cochez la confirmation et cliquez sur **Enregistrer**. La liste indique alors **Calibré**. Restez à proximité lors du premier essai programmé.

### Avant la première manœuvre programmée

- **Avec réglage de position intégré :** Testez sur place l’ouverture, la fermeture et l’arrêt. Ne programmez une ouverture à 50 % qu’après avoir vérifié que le moteur sait atteindre cette position depuis Home Assistant.
- **Sans retour de position :** Renseignez les durées des deux courses dans **Volets → Calibrer**, ou utilisez l’éditeur de carte Theme Studio. Pendant le **Contrôle passif de l’actionneur**, Theme Studio observe les états. À l’interrupteur mural, faites une ouverture, un arrêt, une fermeture, puis un nouvel arrêt ; confirmez le résultat. Pour l’apprentissage, partez de la butée opposée et sélectionnez **Fin de course atteinte et arrêter** à l’arrivée. Avant de programmer un mouvement temporisé, amenez réellement le volet en butée et choisissez **Marquer comme fermé** ou **Marquer comme ouvert** dans la carte. Cette action enregistre sa position sans le faire bouger. Sans temps de course enregistrés ou sans position de référence, le planificateur ne lance pas la manœuvre. Le pourcentage reste une estimation. L’arrêt de sécurité limite l’apprentissage à 60 secondes.
- Restez à proximité pour le premier essai programmé. Si l’arrêt, le sens de marche ou les fins de course ne sont pas fiables, laissez la règle désactivée. La programmation ne remplace ni les fins de course ni la protection contre le coincement.

### Créer et gérer une règle

1. Cliquez sur **Nouvelle règle**, donnez-lui un nom et sélectionnez un volet, une pièce ou un groupe. Les pièces et leurs photos sont reprises de Home Assistant. Créez vos propres groupes dans **Groupes**. En ouvrant une pièce, **Modifier** mène aux règles du planificateur pour cette pièce ; la **Couleur du planning** est simplement un repère.
2. Dans **Déclenchement → Répétition**, choisissez **Chaque semaine** et cochez les jours, ou **Une seule fois** et indiquez la date. Vous pouvez utiliser une heure fixe, le lever ou le coucher du soleil, avec un décalage en minutes. `−20` signifie 20 minutes avant ; `+20`, 20 minutes après. Pour une règle solaire ponctuelle, la date désigne le jour du lever ou du coucher avant décalage. La manœuvre peut donc tomber la veille ou le lendemain. Le calcul utilise la localisation et le fuseau horaire de Home Assistant.
3. Sélectionnez **Ouvert**, **Fermé** ou **Ouverture partielle** (1 à 99 %). **Enregistrer et activer** met la nouvelle règle en service. Modifier une règle ne change pas son état d’activation. Une règle ponctuelle reste dans la liste une fois exécutée, sans se répéter.

Le planning affiche la semaine en cours et la suivante. Sur téléphone, choisissez un jour en haut et passez d’une vue à l’autre en bas : **Planning**, **Règles**, **Groupes** et **Pièces**. Sélectionnez une manœuvre pour vérifier l’heure, le volet ou le groupe visé et l’ouverture demandée. Pour une règle récurrente, **Supprimer uniquement ce déplacement** ne retire que la manœuvre choisie ; **Supprimer toute la règle** efface la série. Pour modifier, désactiver ou supprimer une règle complète, ouvrez **Règles**.

![Règles ponctuelles et récurrentes](../images/v012/planner-rules.png)

![Vue des pièces avec les photos privées pixellisées](../images/v012/planner-rooms-redacted.png)

### Vous êtes dehors ? Passez la prochaine fermeture

Dans le planning, ouvrez **Exception ponctuelle** et sélectionnez le volet concerné, ou ouvrez **Détails → Planning** sur sa carte. Vérifiez la date et l’heure, utilisez **Passer la prochaine fermeture** et attendez la confirmation. L’exception ne vaut que pour ce volet à cette heure, même si la fermeture est programmée pour une pièce ou un groupe. Vous pouvez revenir sur votre choix avant l’heure prévue. Ce n’est pas un verrouillage permanent : les commandes murales, les autres automatisations et les fermetures suivantes restent actives.

### Si le volet ne bouge pas à l’heure prévue

- Vérifiez la date, l’heure, les jours cochés, l’activation de la règle et les exceptions. Les manœuvres manquées pendant une interruption de Home Assistant ne sont pas rattrapées.
- Si deux règles demandent des positions différentes pour le même volet à la même minute, le planificateur signale les conflits qu’il détecte à l’enregistrement. Si le conflit existe encore à l’heure prévue, il ne lance pas ce volet. Les demandes identiques sont regroupées. Laissez un délai suffisant entre deux manœuvres d’un même volet : le contrôle ne couvre pas tous les chevauchements possibles des temps de course.
- Le planificateur ne lance pas un volet indisponible, déjà en mouvement ou dépourvu de position de référence pour une manœuvre temporisée. Si le volet n’apparaît que hors des règles par pièce, vérifiez sa classe et sa zone dans Home Assistant.
