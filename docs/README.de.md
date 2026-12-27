# Theme Studio für Home Assistant

[English](../README.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [Español](README.es.md)

Theme Studio ist eine benutzerdefinierte Home-Assistant-Integration zum Erstellen, Vorschauen und direkten Anwenden eigener Oberflächendesigns.

![Designübersicht von Theme Studio](images/v012/theme-studio-overview-v0121.png)

[Was ist neu in 0.12.2-beta.1?](releases/v0.12.2-beta.1.md#deutsch)

> Aktuelle Version: **0.12.2-beta.1**
>
> **Seit 0.12.0:** Mit dem [Jalousie-Planer](#0120-jalousie-planer) kannst du Jalousien und Rollläden auch ohne Dashboard-Karte planen.
>
> **Zugriff:** Theme Studio steht nur Home-Assistant-Administratoren zur Verfügung, da beim Anwenden eines Designs die erzeugte Theme-Datei geschrieben und die Home-Assistant-Themes neu geladen werden.
>
> Theme Studio befindet sich noch in einer frühen Entwicklungsphase. Vor der Installation oder einem Update sollte ein Home-Assistant-Backup erstellt werden.
>
> **Übergangshinweis:** Der direkte Karten- und Verschiebemodus wurde in Version 0.8.3 eingestellt, weil pixelbasierte Positionen nicht zuverlässig auf unterschiedliche Geräte übertragbar waren. Kartenlayout und Reihenfolge werden wieder mit den Dashboard-Werkzeugen von Home Assistant bearbeitet. Vorhandene Positionsregeln bleiben erhalten, bis der Nutzer sie in Theme Studio ausdrücklich deaktiviert.

Versionsverlauf: [Release-Hinweise](https://github.com/CjonesLAB/ha-theme-studio/releases).

## Benutzerhandbücher

| Sprache | Direkt lesen | PDF herunterladen |
| --- | --- | --- |
| Deutsch | [Anleitung öffnen](guides/BENUTZERHANDBUCH.de.md) | [PDF herunterladen](downloads/theme-studio-benutzerhandbuch-de.pdf) |
| English | [Open guide](guides/USER_GUIDE.en.md) | [Download](downloads/theme-studio-user-guide-en.pdf) |
| Français | [Ouvrir le guide](guides/GUIDE_UTILISATEUR.fr.md) | [Télécharger](downloads/theme-studio-guide-utilisateur-fr.pdf) |
| Español | [Abrir la guía](guides/GUIA_USUARIO.es.md) | [Descargar](downloads/theme-studio-guia-usuario-es.pdf) |

## Funktionen

### 0.12.0: Jalousie-Planer

Unter **Theme Studio → Jalousie-Planer** planst du Fahrten für eine einzelne Jalousie, einen Home-Assistant-Raum oder eine eigene Gruppe. Wähle ein einmaliges Datum oder eine wöchentliche Wiederholung, zur festen Uhrzeit oder relativ zu Sonnenauf- oder Sonnenuntergang. Home Assistant führt aktive Regeln auch bei geschlossenem Dashboard aus. YAML, Helfer oder eine Dashboard-Karte brauchst du nicht.

Im Wochenplan siehst du, welche Jalousie wann fährt. Mit **Nächste Schließfahrt auslassen** kannst du die nächste geplante Schließfahrt einer einzelnen Jalousie überspringen, ohne die Regel zu ändern. Unter **Jalousien** kannst du geeignete zeitgesteuerte Antriebe per Wandtaster einlernen; der Assistent selbst sendet keine Fahrbefehle.

![Jalousie-Planer mit Öffnungs- und Schließfahrten bei Sonnenauf- und Sonnenuntergang](images/v012/planner-week.png)

[Anleitung zum Planer](guides/BENUTZERHANDBUCH.de.md#14-jalousien-und-rollläden-planen) · [Jalousie ohne Karte einlernen](guides/BENUTZERHANDBUCH.de.md#jalousie-ohne-dashboard-karte-einlernen)

### 0.11.1: zuverlässige Jalousiefahrten und abgesicherte Lernfahrt

Bei Jalousien ohne Positionsrückmeldung wird die geschätzte Position jetzt über Home Assistant abgeglichen, damit Smartphone, Tablet und Desktop denselben Wert anzeigen. Zeitfahrten und Sicherheitsstopps laufen im Backend weiter, auch wenn das Dashboard geschlossen wurde. Richtungswechsel, Neuverbindungen, Neustarts, verzögerte Geräteantworten und fehlgeschlagene Stoppbefehle werden defensiv behandelt. Der Karteneditor bietet außerdem geschützte Öffnungs- und Schließlernfahrten mit ständig erreichbarem Not-Stopp und einem Sicherheitsstopp nach spätestens 60 Sekunden. Alle neuen Bedienelemente und Meldungen stehen auf Deutsch, Englisch, Französisch und Spanisch bereit.

### 0.11.0: kompakte Theme-Studio-Gerätekarten

![Theme-Studio-Karten für Energie, Jalousie, Licht und Uhr](images/v011/device-cards-overview-v0110.png)

Drei optionale Dashboard-Karten verbinden direkte Bedienung mit einer platzsparenden Darstellung: eine Lichtkarte für Helligkeit, einen separaten Weißkanal, Farbtemperatur und einen vollständigen Farbkreis, eine Energie-Steckdose mit Live-Leistung, Energie und zugehörigen Messwerten sowie eine universelle Jalousie-/Rollladenkarte mit Auf, Stopp, Zu, visueller Positionsschätzung, Materialauswahl, manuell eingetragenen Laufzeiten und passiver Aktor-Prüfung. Die Prüfung beobachtet nur Home-Assistant-Zustände und sendet keine Fahrbefehle. Bei bestätigten Aktoren ohne Positionsrückmeldung überwacht Home Assistant selbst die Restfahrzeit und sendet auch bei geschlossenem Dashboard genau einen Stopp-Befehl. Erweiterte Einstellungen öffnen sich in einem deckenden, scrollbaren Detailfenster. Die Karten übernehmen die Home-Assistant-Designwerte und normalen Kartenoberflächen, damit Theme-Studio-Designs, Texturen und Effekte weiterhin funktionieren.

| Energie-Steckdosen | Universelle Jalousie-/Rollladenkarte |
| --- | --- |
| ![Kompakte Steckdosenkarten mit Live-Leistung](images/v011/power-cards-v0110.png) | ![Kompakte Jalousie-/Rollladenkarte mit visueller Positionsschätzung](images/v011/cover-card-v0111.png) |

| Steckdosen-Details | Jalousie-/Rollladen-Details |
| --- | --- |
| ![Detailfenster der Steckdosenkarte mit Live-Leistung und elektrischen Messwerten](images/v011/power-card-details-v0110.png) | ![Detailfenster der Jalousie-/Rollladenkarte mit Öffnen, Stopp und Schließen](images/v011/cover-card-details-v0111.png) |

| Einrichtung, Darstellung und passive Aktor-Prüfung der Jalousie-/Rollladenkarte |
| --- |
| ![Editor der Jalousie-/Rollladenkarte mit eigenem Namen, Materialauswahl, Vorschau, Lernfahrt und passiver Aktor-Prüfung](images/v011/cover-card-editor-v0111.png) |

| Kompakte Lichtsteuerung | Separater Weißkanal | Farbsteuerung |
| --- | --- | --- |
| ![Kompakte Lichtkarte mit Helligkeitsregler](images/v011/light-card-v0110.png) | ![Licht-Detailfenster zur direkten Steuerung des Weißkanals](images/v011/light-card-white-channel-details-v0110.png) | ![Licht-Detailfenster mit vollständigem Farbkreis](images/v011/light-card-details-v0110.png) |

### 0.10.5: Privatsphäre, Stabilität und sauberere Technik

Overlay-Dialoge erhalten jetzt eine vollständig deckende Theme-Studio-Oberfläche, damit Dashboard-Inhalte nicht durchscheinen. Beim Kartenstil Liquid Glass wird der Hintergrund zusätzlich stark unscharf dargestellt; ausgewählte Kartentexturen und Hintergrundbilder bleiben dennoch erhalten. Außerdem wurden die große Vorschau- und Theme-Erzeugungslogik in klarere Bausteine aufgeteilt, unnötige Vorschauarbeit reduziert und die automatischen Prüfungen für unterstützte Home-Assistant-Versionen erweitert.

### 0.10.2: Die Uhr gehört zum Design

Die analoge oder digitale Darstellung der eingebauten Home-Assistant-Karte
„Uhr“ wird jetzt mit dem aktiven Theme-Studio-Design gespeichert. Beim Wechsel
des Designs erscheint automatisch die dazugehörige Uhrendarstellung. Zifferblatt,
Datum, Sekunden, Größe und weitere Einstellungen der Karte bleiben erhalten.

Jedes Profil ist genau ein eigenständiges **helles** oder **dunkles Design**. Unter **Neues Design erstellen** Name und Modus festlegen, danach direkt gestalten. **Design anwenden** aktiviert dessen Farben und festgelegten Modus. Innerhalb eines Designs gibt es keine Umschaltung und keine automatische Gegenmodus-Erzeugung mehr.

Alte Profile werden anhand ihrer gespeicherten Farben in zwei benannte Profile getrennt, ohne Umfärbung. Es sind bis zu 64 Designs möglich. Vor dem ersten Schreiben der Umstellung wird der alte Profilspeicher zusätzlich gesichert. Vor der Installation oder einem Update sollte trotzdem ein vollständiges HA-Backup erstellt werden.

Neue JSON-Exporte verwenden Einzelprofilformat v2. Beim Import alter v1-Dateien wird eine Variante ausgewählt. Die Galerie akzeptiert beide Formate. Importierte Designs behalten ihren festen Hell-/Dunkelmodus; die Vorschauen werden entsprechend gefiltert.

Galerie-Importe übernehmen nur den Designtitel als Profilnamen. Der getrennte Modushinweis erscheint genau einmal; auch bei älteren importierten Namen mit der Endung „Hell“ oder „Dunkel“ wird er nicht doppelt angezeigt.

Die Galerie folgt automatisch dem Modus des geladenen Profils. Sie zeigt ausschließlich passend zugeordnete Designs und importiert immer mit dem verbindlichen Modus des Designs. Eine fehlende helle oder dunkle Palette wird weder erzeugt noch umgefärbt. Alte Galeriekategorien ohne eindeutige Hell-/Dunkelzuordnung bleiben ausgeblendet, bis sie neu eingeordnet wurden.

- eigene Designprofile speichern, laden, umbenennen, duplizieren und löschen
- Designänderungen mit Rückgängig und Wiederholen korrigieren
- sichtbarer Hinweis auf noch nicht angewendete Änderungen
- kurze visuelle Erinnerung bei ungespeicherten Profiländerungen und einmaliges grünes Bestätigungspulsieren nach dem Speichern
- Space-Command-Hintergrundeffekt mit Sternenfeld und Lichtakzenten, ohne sichtbares Raster
- optionaler Liquid-Glass-Kartenstil mit eigenem Transparenzregler von 0–100 %, Hintergrundunschärfe, Sättigung und Reflexionen; widersprüchliche Karten-Materialwerte werden bei aktivem Glas automatisch gesetzt und gesperrt
- optionaler Tech-Frame-Kartenstil mit asymmetrischen Eckenschnitten, geschlossener einstellbarer Kontur, Leuchtstärke, Rahmenfarbe, Rahmenstärke und Schatten; Überschriften bleiben unverändert, während normale Karten und deckende Detaildialoge den gewählten Rahmen verwenden
- nur bei Bedarf sichtbare Legacy-CSS-Pflege mit sicherer Bereinigung alter Positionswerte
- Dashboard-Effekte werden in den Home-Assistant-Einstellungen unter `/config` und in Overlay-Dialogen automatisch deaktiviert
- automatischer Wiederherstellungspunkt vor dem Anwenden eines Designs
- zuletzt aktives Design auch nach einem Neustart mit einem Klick wiederherstellen
- automatische Bedienoberfläche auf Deutsch, Englisch, Französisch oder Spanisch
- Tastaturbedienung, sichtbare Fokusmarkierungen und barrierearmer Importdialog
- datenschutzfreundliche Home-Assistant-Diagnose mit ausschließlich technischen Zuständen und Anzahlen
- dauerhaft sichtbare Aktionsleiste zum Anwenden und Wechseln des Farbmodus beim Scrollen
- Designprofile ohne lokale Entitätszuordnungen und Hintergrundbild-Pfade als portable JSON-Datei exportieren
- JSON-Dateien vor dem Import serverseitig prüfen und bereinigen
- übersichtliche Importvorschau mit den übernommenen Farben und entfernten lokalen Inhalten
- installierte Theme-Studio-Version direkt im Bedienfeld anzeigen
- Einstellungen, gespeicherte Profile, aktives Design und Wiederherstellungspunkt für jeden Home-Assistant-Administrator getrennt speichern
- geprüfte Community-Designs in einer vollständigen Mini-Dashboard-Vorschau für Hell und Dunkel ansehen und mit einem Klick als lokales Profil importieren
- einzeilige Community-Galerie mit drei sichtbaren Designs auf dem Desktop sowie Pfeilsteuerung und Wischbedienung für weitere Designs
- eigene Designs über [ha-theme-studio.com](https://ha-theme-studio.com/) zur Prüfung und Veröffentlichung in der Community-Galerie einreichen
- anpassbare Haupt-, Hintergrund-, Karten-, Text-, Symbol- und Rahmenfarben
- Kopfzeile und Seitenleiste pro Farbmodus separat gestalten
- eigene Farben für Navigationshintergrund, Text, Symbole und den aktiven Menüpunkt
- Kartenradius, Deckkraft, Rahmenstärke und Schatten
- Farbverläufe sowie eine Bibliothek für mehrere eigene Hintergrundbilder
- Hintergrundbilder auswählen, umbenennen und sicher löschen
- Dashboard-Hintergrundeffekt **Space Command**
- frei kombinierbare Karteneffekte:
  - **Status Pulse** für gezielt ausgewählte Entitäten
  - **Energy Flow** für Leistungssensoren mit Warn- und Kritisch-Schwellenwerten
  - **Climate Aura** für Temperatur- und Luftfeuchtigkeitssensoren
  - **Alarm-Fokus** für Alarm-, Problem- und Batteriesensoren
- Suche und Mehrfachauswahl in allen Entitätslisten
- Anzeige der Anzahl gewählter Entitäten
- dauerhafte Speicherung der ausgewählten Effekt-Entitäten
- Speicherung aller Einstellungen in Home Assistant
- Erzeugung und direkte Aktivierung eines echten Home-Assistant-Themes
- sichere Rückkehr zum originalen Home-Assistant-Standarddesign
- responsive Bedienung auf Desktop, Tablet und Smartphone

Theme Studio ist ausschließlich für Administratoren verfügbar. Einstellungen, Profile, das aktive Design und der Wiederherstellungspunkt bleiben für das aktuelle Administratorkonto privat. Beim ersten Zugriff nach dem Update von 0.6.4 wird das vorhandene Design in dessen persönlichen Bereich kopiert. Mehrere Administratoren überschreiben ihre gespeicherten Profile nicht gegenseitig. Die Hintergrundbild-Bibliothek bleibt innerhalb der Home-Assistant-Instanz gemeinsam und kann von Administratoren verwaltet und verwendet werden.

## Screenshots

### Feineinstellungen

| Farben und Karten | Navigation |
| --- | --- |
| ![Karteneinstellungen mit Standard, Liquid Glass und Tech Frame](images/fine-settings-cards-tech-frame-v063.png) | ![Kopfzeile, Seitenleiste und aktive Navigation gestalten](images/fine-settings-navigation-v044.png) |

| Hintergrund und Bildbibliothek | Dashboard-Effekte und Entitätsauswahl |
| --- | --- |
| ![Hintergrundauswahl, Upload und Bildbibliothek](images/fine-settings-background-library-v090.png) | ![Dashboard- und Karteneffekte mit durchsuchbarer Mehrfachauswahl](images/dashboard-effects-entity-selection-v090.png) |

## Eigenes Design veröffentlichen

Eigene Designprofile können direkt auf [ha-theme-studio.com](https://ha-theme-studio.com/) für die Community-Galerie eingereicht werden. Dazu das Profil in Theme Studio als portable JSON-Datei exportieren, auf der Webseite mit einem GitHub-Konto anmelden und über **Design einreichen** hochladen. Lokale Hintergrundbild-Pfade, Dashboard-Effekte und Entitätszuordnungen werden nicht exportiert. Beim lokalen Import zeigt Theme Studio zunächst eine geprüfte Vorschau und speichert das Profil erst nach ausdrücklicher Bestätigung. Jede Einreichung wird vor der Veröffentlichung geprüft, damit die öffentliche Galerie übersichtlich und qualitativ einheitlich bleibt.

## Installation über HACS

[![Theme Studio in HACS öffnen](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=CjonesLAB&repository=ha-theme-studio&category=integration)

[![Theme Studio zu Home Assistant hinzufügen](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=theme_studio)

Danach erscheint **Theme Studio** für Home-Assistant-Administratoren in der Seitenleiste.

Theme Studio registriert sein Dashboard-Effektmodul automatisch. Ein Eintrag unter `frontend.extra_module_url` ist nicht erforderlich.

## Manuelle Installation

1. Den Ordner `custom_components/theme_studio` aus dem aktuellen Release nach `/config/custom_components/theme_studio` kopieren.
2. In `/config/configuration.yaml` das Laden von Themes eintragen:

   ```yaml
   frontend:
     themes: !include_dir_merge_named themes
   ```

3. Die Konfiguration prüfen und Home Assistant neu starten:

   ```bash
   ha core check
   ha core restart
   ```

4. Unter **Einstellungen → Geräte & Dienste → Integration hinzufügen** nach **Theme Studio** suchen und die Integration hinzufügen.

## Bedienung

1. Mit einem Home-Assistant-Administratorkonto anmelden und in der Seitenleiste **Theme Studio** öffnen.
2. In der **Community-Galerie** ein geprüftes Design mit **Mit einem Klick importieren** übernehmen oder ein eigenes Profil laden.
3. Ein gespeichertes Design wählen oder ein neues Design mit Name und festem Modus Hell/Dunkel erstellen.
4. Farben, Karten, Navigation und Hintergrund anpassen.
5. Unter **Dashboard-Effekte** die gewünschten Effekte aktivieren.
6. Entitätslisten nach Name, Entitäts-ID oder Geräteklasse filtern und mehrere Entitäten auswählen.
7. Optional das komplette Design unter **Eigene Designprofile** speichern.
8. Mit **Design anwenden** die Einstellungen speichern und das Theme aktivieren.

**Individuelle Karten** behalten ihr Design beim Wechsel des globalen Profils und beim Zurückkehren zum Home-Assistant-Standard. Im Karteneditor unter **Design** kannst du eine Karte separat gestalten, das Design speichern oder es wieder zurücksetzen. Das funktioniert auch ohne aktives Theme-Studio-Theme.

Mit **Home-Assistant-Standard wiederherstellen** wird Theme Studio deaktiviert und die Darstellung des aktuellen Administrators auf das Home-Assistant-Standarddesign im Modus **Auto** zurückgesetzt. Danach sind die nativen Optionen **Auto / Hell / Dunkel** wieder verfügbar. Profile und Hintergrundbilder bleiben erhalten. Ältere Installationen, bei denen nach einer Wiederherstellung noch Theme Studio ausgewählt ist, werden beim Öffnen des Panels automatisch repariert.

Vor dem Anwenden speichert Theme Studio den bisher aktiven Stand automatisch. **Letztes Design wiederherstellen** kann diesen Stand auch nach einem Neustart aktivieren. Der dabei abgelöste Stand wird zum neuen Wiederherstellungspunkt.

Profile können geladen, aktualisiert, umbenannt, dupliziert oder gelöscht werden. Das zuletzt aktivierte Profil wird beim nächsten Öffnen automatisch ausgewählt. **JSON exportieren** sichert die portablen Gestaltungseinstellungen; **JSON importieren** lädt sie auf einer anderen Installation. Dashboard-Effekte, Entitätszuordnungen und lokale Hintergrundbild-Pfade werden bewusst nicht exportiert.

Dropdown-Einträge verwenden eine feste kontrastreiche Auswahlfarbe, damit Profilnamen auch bei einem sehr hellen Design lesbar bleiben.

Die Community-Galerie zeigt ausschließlich geprüfte Designs von [ha-theme-studio.com](https://ha-theme-studio.com). Jede Vorschau stellt ein kompaktes Home-Assistant-Dashboard dar und folgt der Auswahl für hellen oder dunklen Modus. Importierte Profile werden erneut durch Home Assistant validiert. Lokale Hintergrundbild-Pfade des Erstellers werden nicht übernommen.

Unter **Hintergrund → Bildbibliothek** können bis zu 24 JPG-, PNG- oder WebP-Dateien verwaltet werden. Verwendete Bilder sind vor versehentlichem Löschen geschützt. Karteneffekte gelten nur für die ausgewählten Entitäten.

### Expertenmodus für CSS

In Version 0.9 erscheint der Legacy-CSS-Bereich nur, wenn das ausgewählte Profil bereits eigenes CSS oder visuelle Regeln aus einer älteren Version enthält. Vorhandene Daten bleiben dem aktuellen Administratorkonto zugeordnet und werden nicht automatisch verändert.

> **Experimentelle Legacy-Funktion:** Vorhandene Regeln können aktiviert, deaktiviert, bearbeitet oder gelöscht werden. Version 0.9 bietet keine neuen Regeln, Duplikate, CSS-Beispiele oder Kartenpositionen mehr an. Bestehende X/Y-Werte können mit **Alle Positionsanpassungen deaktivieren** entfernt werden, ohne andere Kartenwerte zu verändern.

> **Kompatibilität:** Karteneffekte und Experten-CSS benötigen die übliche Lovelace-Kartenstruktur. Vollständig selbst entwickelte Dashboards oder Custom Panels mit eigener HTML- beziehungsweise Web-Component-Struktur werden von diesen Funktionen nicht unterstützt. Theme-Farben und kompatible Home-Assistant-Variablen können dort weiterhin wirken, Karteneffekte sind jedoch nicht gewährleistet.

Die visuelle Regelliste pflegt weiterhin vorhandene Darstellungsanpassungen. Kartenreihenfolge, Abschnitte und Layout werden im Dashboard-Editor von Home Assistant bearbeitet. Profile ohne Legacy-CSS zeigen diesen Bereich nicht.

Theme Studio stellt dafür stabile Zielattribute im Dashboard bereit:

```css
/* Karte mit einer bestimmten Entität */
ha-card[data-theme-studio-entity~="sensor.house_power"] {
  min-height: 120px;
}

/* Äußeres Dashboard-Element positionieren oder vergrößern */
[data-theme-studio-card-container][data-theme-studio-id="energie"] {
  grid-column: span 2;
  margin: 0 !important;
}

/* Freiraum in erkannten Dashboard-Rastern verkleinern */
[data-theme-studio-layout] {
  gap: 6px !important;
}
```

Für eine eindeutige ID in der YAML-Konfiguration der Karte beispielsweise `theme_studio_id: energie` ergänzen. Erlaubt sind Buchstaben, Zahlen, Unterstriche und Bindestriche. Externe `@import`-Regeln, Remote-/Data-URLs und ausführbare veraltete CSS-Konstrukte werden abgewiesen. Experten-CSS wird bewusst nicht in portable Profil-Exporte übernommen.

## Aktualisierung

### Über HACS

Das Update in HACS installieren und Home Assistant anschließend neu starten.

### Manuell

Den vollständigen Ordner `custom_components/theme_studio` durch die Dateien des neuen Releases ersetzen und Home Assistant neu starten.

Anschließend die Oberfläche vollständig neu laden:

- Desktop: `Strg + F5`
- Companion App: App vollständig schließen und erneut öffnen

Die aktuelle Version steht auf der [Releases-Seite](https://github.com/CjonesLAB/ha-theme-studio/releases/latest) bereit.

## Automatisierte Tests

GitHub prüft bei jedem Push und Pull Request:

- Syntax aller Python- und JavaScript-Dateien
- sichere Bereinigung portabler Profilimporte
- Entfernung lokaler Bildpfade, Effekte und Entitätszuordnungen
- Ablehnung beschädigter Einstellungs- und Wiederherstellungsdaten
- persistente Wiederherstellungspunkte
- Bereinigung und Begrenzung gespeicherter Profile
- sichere Validierung und Zwischenspeicherung der Galeriedaten
- Erkennung und Schutz lokaler Hintergrundbilder
- Migration älterer Einstellungs- und Effektformate

Die Tests laufen gegen Home Assistant 2026.8.1. Lokal können sie mit Python 3.14 ausgeführt werden:

```bash
python -m pip install --requirement requirements_test.txt
python -m pytest
```

## Erzeugte Daten

```text
/config/themes/theme_studio.yaml
/config/www/theme_studio/
/config/.storage/theme_studio.settings
/config/.storage/theme_studio.profiles
/config/.storage/theme_studio.backgrounds
```

Diese benutzerspezifischen Dateien gehören nicht zum Repository und werden bei Updates nicht überschrieben.

## Datenschutz

Designbearbeitung, Theme-Erzeugung, Profile und eigene Hintergrundbilder bleiben lokal. Für die optionale Galerie stellt Home Assistant eine HTTPS-Verbindung zu `ha-theme-studio.com` her. Dabei können technisch notwendige Verbindungsdaten wie die IP-Adresse in Serverprotokollen anfallen. Zugangsdaten, Entitätszustände und lokale Hintergrundbilder werden nicht übertragen.

Der über Home Assistant verfügbare Diagnose-Download enthält absichtlich keine Farben, Designwerte, Entitäts-IDs, Profilnamen, Bildnamen oder Pfade, Zugangsdaten oder gespeicherten Designs. Ausgegeben werden ausschließlich Theme-Studio-Version, Speicherformat-Versionen, Gültigkeit der Speicherbereiche, Funktionsverfügbarkeit und anonyme Anzahlen. Die Datei kann unter **Einstellungen → Geräte & Dienste → Theme Studio → Diagnose herunterladen** für eine Supportanfrage erstellt werden.

## Fehler melden

Fehler und Vorschläge können über den [GitHub-Issue-Tracker](https://github.com/CjonesLAB/ha-theme-studio/issues) gemeldet werden. Bitte möglichst Home-Assistant-Version, Theme-Studio-Version, Plattform und relevante Protokollmeldungen angeben.

## Transparenz bei der Entwicklung

Teile der Entwicklung, Prüfung, Tests und Dokumentation wurden mit Unterstützung von OpenAI Codex erstellt. Entsprechende Commits tragen den Hinweis `Assisted-by: OpenAI Codex`. Dieser Hinweis steht nicht für ein GitHub-Collaborator-Konto und gewährt keinen Zugriff auf das Repository.

## Lizenz

Theme Studio wird unter der [MIT-Lizenz](../LICENSE) veröffentlicht.
