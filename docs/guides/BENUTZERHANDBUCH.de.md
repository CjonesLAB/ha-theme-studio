# Theme Studio 0.12.2-beta.1 - Benutzerhandbuch

[English](USER_GUIDE.en.md) | **Deutsch** | [Français](GUIDE_UTILISATEUR.fr.md) | [Español](GUIA_USUARIO.es.md)

[PDF herunterladen](../downloads/theme-studio-benutzerhandbuch-de.pdf) | [Aktuelle Version](https://github.com/CjonesLAB/ha-theme-studio/releases/latest) | [Fehler melden](https://github.com/CjonesLAB/ha-theme-studio/issues)

Dieses Handbuch erklärt Theme Studio vollständig - von der Installation bis zur mobilen visuellen Dashboard-Gestaltung und sicheren Verwaltung vorhandener Altregeln. Es gilt für Version **0.12.2-beta.1**.

> Vor Installation, Update oder größeren Designänderungen immer ein vollständiges Home-Assistant-Backup erstellen.

![Theme Studio mit Profilen, Feineinstellungen und Dashboard-Vorschau](../images/v012/theme-studio-overview.png)

## Inhalt

1. Voraussetzungen und Kompatibilität
2. Installation
3. Erster Start und Bedienoberfläche
4. Community-Galerie
5. Eigene Designprofile
6. Farben, Karten, Navigation und Hintergrund
7. Dashboard- und Karteneffekte
8. Legacy-CSS und alte Positionsregeln
9. Anwenden, Rückgängig, Wiederherstellen und Zurücksetzen
10. JSON-Import, Export und Veröffentlichung
11. Administratorbezogene Einstellungen, Daten und Datenschutz
12. Aktualisierung
13. Fehlerbehebung und bewährte Vorgehensweise
14. Jalousien und Rollläden planen

### Neu in 0.11.0

![Übersicht der Theme-Studio-Karten für Energie, Jalousie, Licht und Uhr](../images/v011/device-cards-overview-v0110.png)

Version 0.11.0 ergänzt drei optionale, kompakte Theme-Studio-Gerätekarten. Sie übernehmen das aktive Theme-Studio-Design und bieten gezielte Bedienmöglichkeiten, ohne das Dashboard dauerhaft mit großen Ansichten zu füllen.

#### Steckdosen- und Energiekarte

Die Steckdosenkarte verbindet Schalten, aktuelle Leistung, Gesamtenergie, eine kompakte Aktivitätsanzeige und einen getrennten Analysedialog. Weitere kompatible Sensoren wie Spannung und Stromstärke werden automatisch erkannt, sofern sie vorhanden sind.

![Kompakte Steckdosenkarten mit Live-Leistung und Energie](../images/v011/power-cards-v0110.png)

![Steckdosen-Details mit Leistungsdiagramm und weiteren Messwerten](../images/v011/power-card-details-v0110.png)

#### Lichtkarte

Die Lichtkarte bietet direktes Schalten und Dimmen. Der Detaildialog trennt Farbe von der nativen Weißsteuerung. Abhängig von der Leuchte steuert die Karte einen separaten W-Kanal, RGBW-/RGBWW-Weißkanäle oder den gemeldeten Farbtemperaturbereich direkt an, ohne Weiß über RGB anzunähern.

![Kompakte Lichtkarte mit Helligkeitsregler](../images/v011/light-card-v0110.png)

![Licht-Details zur direkten Steuerung des Weißkanals](../images/v011/light-card-white-channel-details-v0110.png)

![Licht-Details mit vollständigem Farbkreis](../images/v011/light-card-details-v0110.png)

#### Universelle Jalousiekarte

Die Jalousiekarte unterstützt normale Home-Assistant-Cover-Entitäten. Sie bietet Öffnen, Stopp und Schließen, eine animierte Fensterdarstellung, einen optionalen Kartennamen, Material- und Oberflächenauswahl, manuell eingetragene Laufzeiten, eine passive Aktor-Prüfung und eine abgesicherte Lernfahrt. Bei der passiven Prüfung bedient der Benutzer ausschließlich den Wandschalter; Theme Studio beobachtet nur die gemeldeten Zustände und sendet keine Fahrbefehle. Nach erfolgreicher Bestätigung kann die Öffnungs- oder Schließfahrt gestartet werden. „Endpunkt erreicht & stoppen“ stoppt den Motor sofort und übernimmt die gemessene Zeit. Ein jederzeit erreichbarer Not-Stopp und ein Home-Assistant-seitiger Sicherheitsstopp nach spätestens 60 Sekunden sichern die Lernfahrt ab.

![Kompakte Jalousiekarte mit animierter Fensterdarstellung](../images/v011/cover-card-v0111.png)

![Editor der Jalousiekarte mit Darstellung, Lernfahrt und passiver Aktor-Prüfung](../images/v011/cover-card-editor-v0111.png)

![Jalousie-Details mit klaren Bedienelementen für Öffnen, Stopp und Schließen](../images/v011/cover-card-details-v0111.png)

> Bei Cover-Entitäten ohne Positionsrückmeldung ist der angezeigte Prozentwert eine Schätzung auf Grundlage der manuell eingetragenen Laufzeit und wird mit `~` gekennzeichnet. Maßgeblich bleiben die physischen Endlagen und das Gerät selbst. Nach einer direkten Bedienung über die Karte führt Home Assistant den Fahrbefehl aus und sendet nach der berechneten Restfahrzeit einen Stopp-Befehl – auch wenn das Dashboard inzwischen geschlossen wurde. Wenn der Stopp eindeutig fehlschlägt, kann Home Assistant ihn erneut versuchen. Die Zeitsteuerung über die Karte wird nur freigegeben, wenn die Cover-Integration das Stoppen unterstützt und die passive Aktor-Prüfung bestätigt wurde. Nach einem Home-Assistant-Neustart versucht Home Assistant, eine noch gespeicherte Fahrt vorsorglich zu stoppen.

### Neu in 0.10.0

Version 0.10.0 ergänzt 40 mitgelieferte Texturen aus den Bereichen Carbon, Metall, Holz und Abstrakt. Sie lassen sich für den Dashboard-Hintergrund, global für alle Karten oder als individuelles Kartendesign direkt im normalen Home-Assistant-Karteneditor einsetzen. Globale Regler für Abdunklung und Deckkraft sichern die Lesbarkeit. Die neue Theme-Studio-Uhr wird als echte analoge oder digitale Karte über die normale Kartenauswahl hinzugefügt. Rahmen von Karteneffekten liegen nun innerhalb der Karte und sind auf 2 px begrenzt.

## 1. Voraussetzungen und Kompatibilität

Theme Studio ist eine benutzerdefinierte Home-Assistant-Integration. Für die Installation und die tägliche Gestaltung werden Administratorrechte benötigt, weil beim Anwenden eines Designs die erzeugte Theme-Datei geschrieben und die Home-Assistant-Themes neu geladen werden.

Theme Studio erzeugt ein echtes Home-Assistant-Theme. Farben und kompatible Theme-Variablen können daher auf vielen Seiten wirken. Karteneffekte und Experten-CSS benötigen jedoch die übliche **Lovelace-Kartenstruktur**.

> **Wichtige Einschränkung:** Vollständig selbst entwickelte Dashboards oder Custom Panels, die ihre eigene HTML- oder Web-Component-Struktur erzeugen, werden von Karteneffekten und Legacy-CSS nicht unterstützt. Grundfarben können dort weiterhin funktionieren, die Effekte sind aber nicht gewährleistet.

Zusätzlich gilt:

- Dashboard-Effekte werden in Home-Assistant-Einstellungen unter `/config` und in Dialogfenstern nicht angewendet.
- Die Systemoption **Bewegung reduzieren** deaktiviert animierte Effekte automatisch.
- Expertenregeln können nach einem Home-Assistant-Update angepasst werden müssen.
- Oberfläche und Bedienung sind für Desktop, Tablet und Smartphone ausgelegt.

## 2. Installation

### 2.1 Empfohlen: Installation über HACS

[![Theme Studio in HACS öffnen](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=CjonesLAB&repository=ha-theme-studio&category=integration)

[![Theme Studio zu Home Assistant hinzufügen](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=theme_studio)

Danach erscheint **Theme Studio** für Home-Assistant-Administratoren in der Seitenleiste. Das Modul für Dashboard-Effekte wird automatisch registriert. Ein Eintrag unter `frontend.extra_module_url` ist nicht erforderlich.

### 2.2 Manuelle Installation

1. Das Installationspaket der aktuellen GitHub-Version herunterladen.
2. Den enthaltenen Ordner `theme_studio` nach `/config/custom_components/theme_studio` kopieren.
3. Sicherstellen, dass Themes in `/config/configuration.yaml` aktiviert sind:

```yaml
frontend:
  themes: !include_dir_merge_named themes
```

4. Die Konfiguration prüfen und Home Assistant neu starten.
5. Theme Studio anschließend unter **Einstellungen -> Geräte & Dienste** als Integration hinzufügen.

Nach einer Installation oder Aktualisierung den Browser mit `Strg + F5` vollständig neu laden. In der Companion App die App vollständig schließen und erneut öffnen.

## 3. Erster Start und Bedienoberfläche

Mit einem Home-Assistant-Administratorkonto anmelden und Theme Studio über den Eintrag in der Seitenleiste öffnen. Oben befinden sich die wichtigsten Aktionen:

- **Rückgängig / Wiederholen:** noch nicht angewendete Bearbeitungsschritte korrigieren.
- **Design anwenden:** aktuelle Werte speichern, Theme erzeugen und für den aktuellen Administrator aktivieren.
- **Letztes Design wiederherstellen:** zum automatisch gesicherten vorherigen Stand wechseln.
- **Versionsanzeige:** zeigt die installierte Theme-Studio-Version.

Die Seite gliedert sich in drei Hauptbereiche:

1. **Community-Galerie** für geprüfte Designs.
2. **Eigene Designprofile** zum Speichern und Austauschen kompletter Designs.
3. **Feineinstellungen** mit Farben, Karten, Navigation, Hintergrund und Effekten.

Die Vorschau reagiert sofort auf Änderungen. Das echte Home-Assistant-Theme ändert sich erst nach **Design anwenden**. Ein sichtbarer Hinweis erinnert an noch nicht angewendete oder noch nicht im Profil gespeicherte Änderungen.

![Mobile Vorschau mit direkter Auswahl der Einstellungsbereiche](../images/mobile-preview-navigation-v090.png)

Auf dem Smartphone ist die Vorschau der Ausgangspunkt: Tippe auf **Farben**, **Karten**, **Navigation**, **Hintergrund** oder **Effekte**. Während die Einstellungen darunter gescrollt werden, bleibt eine kompakte Vorschau oben sichtbar. **Zur Vorschau** führt zurück zur Bereichsauswahl. Nach **Design anwenden** wird das gewählte Profil gespeichert und aktiviert; anschließend erscheint wieder die Bereichsauswahl. Auf dem Desktop stehen Vorschau und Einstellungen nebeneinander.

## 4. Community-Galerie

Die Galerie lädt geprüfte Designs von [ha-theme-studio.com](https://ha-theme-studio.com/). Die Vorschau zeigt ein kompaktes Dashboard und folgt dem hellen oder dunklen Modus des ausgewählten Designs.

So wird ein Design übernommen:

1. Galerie bei Bedarf mit **Aktualisieren** neu laden.
2. Mit Pfeilen oder Wischgeste durch weitere Designs wechseln.
3. Beim gewünschten Eintrag **Mit einem Klick importieren** wählen.
4. Das importierte Profil unter **Eigene Designprofile** auswählen.
5. **Design anwenden** drücken.

Galerieprofile werden vor dem Speichern erneut validiert. Lokale Bildpfade des Erstellers werden nicht übernommen, da die Bilddateien auf der eigenen Installation nicht vorhanden sind.

## 5. Eigene Designprofile

Ein Profil ist immer genau **ein helles oder ein dunkles Design**. Es gibt innerhalb eines Profils keine automatische Gegenvariante.

### Neues Profil erstellen

1. Einen eindeutigen Namen eingeben.
2. Als Modus **Hell** oder **Dunkel** wählen.
3. **Neues Design erstellen** drücken.
4. Das Design in den Feineinstellungen bearbeiten.
5. **Design anwenden**. Das ausgewählte Profil wird dabei automatisch gespeichert und anschließend aktiviert.

### Vorhandene Profile verwalten

- **Laden:** Profilwerte in den Editor übernehmen.
- **Profil aktualisieren:** aktuelle Änderungen in das ausgewählte Profil schreiben.
- **Umbenennen:** nur den Profilnamen ändern.
- **Duplizieren:** eine unabhängige Kopie als Ausgangspunkt erzeugen.
- **Löschen:** Profil entfernen; das derzeit aktive Theme bleibt bis zur nächsten Anwendung bestehen.

Auf kleinen Bildschirmen werden nur die für die laufende Gestaltung wichtigen Aktionen gezeigt. **Duplizieren**, **JSON exportieren** und **JSON importieren** stehen in der Desktop-Ansicht zur Verfügung.

Es können bis zu 64 eigenständige Designs gespeichert werden. Das zuletzt angewendete Profil wird beim nächsten Öffnen automatisch ausgewählt.

## 6. Farben, Karten, Navigation und Hintergrund

### 6.1 Farben

Unter **Farben** stehen eine Hauptfarbe, vordefinierte Farbakzente sowie Hintergrundfarben zur Verfügung. Farbfelder öffnen den nativen Farbwähler. Prüfe helle und dunkle Textkontraste in der Vorschau, bevor das Design angewendet wird.

### 6.2 Karten

![Karteneinstellungen mit Standard, Glas und Tech Frame](../images/fine-settings-cards-tech-frame-v063.png)

Es gibt drei Kartenstile:

- **Standard:** klassische Home-Assistant-Karten ohne Glasfilter.
- **Glas:** transparente Karten mit Unschärfe, Sättigung und Lichtreflexen. Theme Studio steuert dabei widersprüchliche Materialwerte automatisch und fällt bei nicht unterstützten Browserfunktionen auf eine ruhigere Darstellung zurück.
- **Tech Frame:** asymmetrisch geschnittene Ecken mit geschlossener Kontur, einstellbarem Leuchten, Rahmen und Schatten.

Je nach Stil können Eckenradius beziehungsweise Eckenschnitt, Kartenfarbe, Text- und Symbolfarbe, Rahmenfarbe, Deckkraft, Rahmenstärke, Schatten, Unschärfe und Leuchtstärke eingestellt werden.

### 6.3 Navigation

![Navigation mit Kopfzeile, Seitenleiste und aktivem Menüpunkt](../images/fine-settings-navigation-v044.png)

Kopfzeile und Seitenleiste lassen sich mit eigenen Hintergrund-, Text-, Symbol- und Akzentfarben gestalten. Der aktive Menüpunkt kann gesondert hervorgehoben werden. Änderungen sollten bei geöffneter und eingeklappter Seitenleiste geprüft werden.

### 6.4 Hintergrund

![Hintergrundauswahl und Bildbibliothek](../images/fine-settings-background-library-v090.png)

Zur Verfügung stehen einfarbige Flächen, Farbverläufe und eigene Bilder. In der Bildbibliothek können bis zu 24 JPG-, PNG- oder WebP-Dateien verwaltet werden.

Theme Studio speichert eigene Uploads geschützt außerhalb von `www`. Beim Update ziehen eindeutig zugeordnete Uploads automatisch um; die Designs behalten ihre Bilder. Andere Dateien bleiben unverändert. Hast du einen alten `/local/`-Link außerhalb von Theme Studio eingebaut, musst du ihn separat ersetzen. Nur Admins verwalten die Bibliothek; angemeldete Benutzer sehen die Bilder weiterhin in ihren Dashboard-Designs.

- Nur Administratoren können gemeinsame Hintergrundbilder hinzufügen, umbenennen oder löschen.
- Jeder Administrator kann ein vorhandenes Bild für sein eigenes Design auswählen.
- Bilder, die vom aktiven Design oder einem Profil verwendet werden, sind vor versehentlichem Löschen geschützt.
- Mit **Hintergrund abdunkeln** bleibt Text vor hellen Bildern lesbar.

## 7. Dashboard- und Karteneffekte

![Dashboard-Effekte mit Entitätssuche und Mehrfachauswahl](../images/dashboard-effects-entity-selection-v090.png)

### Hintergrundeffekt

**Space Command** erzeugt ein Sternenfeld mit Lichtakzenten. Der Effekt gilt in hellem und dunklem Modus, bleibt aber bei aktivierter Systemoption **Bewegung reduzieren** ausgeschaltet.

### Karteneffekte

Karteneffekte werden nur auf ausgewählte Entitäten angewendet:

- **Status Pulse:** pulsierende Hervorhebung für Statuswerte.
- **Energy Flow:** energieabhängige Darstellung für Leistungssensoren; Warn- und Kritisch-Schwellenwerte sind einstellbar.
- **Climate Aura:** temperatur- oder feuchteabhängige Akzentfarben.
- **Alarm-Fokus:** auffällige Markierung für Alarm-, Problem- und Batteriesensoren.

Entitäten lassen sich nach Name, Entitäts-ID oder Geräteklasse suchen. Mehrere Treffer können gleichzeitig gewählt werden. **Alle Karteneffekte ausschalten** entfernt die Zuweisungen.

Wenn eine Karte keine Standard-Lovelace-Struktur besitzt, kann Theme Studio die zugehörige Entität eventuell nicht erkennen. In vollständig eigenen Dashboards sind diese Effekte nicht nutzbar.

## 8. Legacy-CSS und alte Positionsregeln

Version 0.9 kehrt für neue Designs vollständig zum No-Code-Prinzip zurück. Der CSS-Bereich wird nur angezeigt, wenn das geladene Profil bereits freies CSS oder visuelle Regeln aus einer älteren Theme-Studio-Version enthält. Ohne Altlasten bleibt der Bereich verborgen.

> **Kompatibilitätsprinzip:** Vorhandene CSS-Daten werden beim Laden oder Speichern nicht automatisch verändert oder gelöscht. Neue CSS-Regeln, Duplikate und Kartenpositionen werden in Version 0.9 jedoch nicht mehr angelegt.

Vorhandene visuelle Regeln können aktiviert, deaktiviert, bearbeitet oder gelöscht werden. Vorhandenes freies CSS kann gewartet, deaktiviert oder geleert werden. Alles gilt weiterhin nur für das aktuelle Administratorkonto.

### 8.1 Alte Positionsanpassungen deaktivieren

Theme Studio erkennt Regeln aus älteren Versionen, die X/Y-Werte enthalten, und zeigt **Alte Positionsregeln erkannt** an.

1. Das betroffene Design vor der Änderung prüfen.
2. **Alle Positionsanpassungen deaktivieren** auswählen.
3. Die Sicherheitsabfrage bestätigen.
4. Das Design anwenden.

Entfernt werden ausschließlich horizontale und vertikale Verschiebungen. Innenabstand, Breite, Mindesthöhe, Spaltenbreite, Deckkraft, Schriftgröße, Rundung, Ziel und Gerätebegrenzung bleiben unverändert. Die gespeicherten Regeln werden nicht gelöscht.

### 8.2 Kartenlayout bearbeiten

Zum Verschieben von Karten sowie zum Ändern von Abschnitten, Größe und Layout wird der normale Dashboard-Editor von Home Assistant verwendet. Dadurch bleibt das Dashboard responsiv und nutzt die von Home Assistant unterstützten Layoutregeln auf Desktop, Tablet und Smartphone.

### 8.3 Vorhandene Regeln und freies CSS warten

Der Regel-Editor öffnet sich nur über **Bearbeiten** an einer bereits vorhandenen Regel. Die bisherigen Ziel- und Gerätebegrenzungen bleiben erhalten. `@import`, Remote- und Data-URLs sowie ausführbare veraltete CSS-Konstrukte werden weiterhin abgewiesen. Wenn ein altes Profil Probleme verursacht, zuerst die betroffene Regel deaktivieren oder das Legacy-CSS für dieses Profil ausschalten. Portable JSON-Exporte enthalten diese Altlasten bewusst nicht.

## 9. Anwenden, Rückgängig, Wiederherstellen und Zurücksetzen

- **Rückgängig / Wiederholen** betrifft aktuelle Bearbeitungsschritte im geöffneten Editor.
- **Profil aktualisieren** speichert Änderungen im ausgewählten Profil, ohne das Theme zu aktivieren.
- **Design anwenden** speichert das ausgewählte Profil automatisch, erzeugt das Theme und aktiviert es für den aktuellen Administrator. Auf dem Smartphone kehrt Theme Studio danach zur Vorschau und Bereichsauswahl zurück.
- Vor jeder Anwendung wird der bisher aktive Zustand als Wiederherstellungspunkt gesichert.
- **Letztes Design wiederherstellen** tauscht den aktiven Stand mit dem Wiederherstellungspunkt. Dadurch kann zwischen beiden Zuständen gewechselt werden.
- **Home-Assistant-Standard wiederherstellen** deaktiviert Theme Studio für den aktuellen Administrator und setzt die Darstellung auf Home Assistant **Auto** zurück. Profile und Hintergrundbilder bleiben erhalten.

Wenn die Vorschau richtig aussieht, das echte Dashboard aber unverändert bleibt, wurde meistens **Design anwenden** noch nicht gedrückt oder der Browser benötigt einen vollständigen Reload.

## 10. JSON-Import, Export und Veröffentlichung

### Export

**JSON exportieren** erstellt eine portable Profildatei mit Farben, Karten-, Navigations- und Hintergrundeinstellungen.

Bewusst nicht enthalten sind:

- lokale Hintergrundbild-Dateien und deren lokale Pfade
- Dashboard- und Karteneffekte
- ausgewählte Entitäten
- Experten-CSS und visuelle CSS-Regeln

Diese Daten sind installations- oder benutzerspezifisch und könnten auf einem anderen System falsche Ziele ansprechen.

### Import

1. **JSON importieren** wählen.
2. Datei auswählen; maximale Größe ist 1 MB.
3. Die geprüfte Importvorschau kontrollieren.
4. Import ausdrücklich bestätigen.
5. Neues Profil auswählen und **Design anwenden**.

### Eigenes Design veröffentlichen

Ein exportiertes Profil kann auf [ha-theme-studio.com](https://ha-theme-studio.com/) über **Design einreichen** hochgeladen werden. Die Anmeldung erfolgt mit GitHub. Jedes Design wird vor Aufnahme in die öffentliche Galerie geprüft.

## 11. Administratorbezogene Einstellungen, Daten und Datenschutz

Seit Version 0.7.0 besitzt jeder Home-Assistant-Administrator eigene Einstellungen, Profile, ein aktives Design, Expertenregeln und Wiederherstellungspunkte. Mehrere Administratoren überschreiben ihre gespeicherten Designs nicht gegenseitig. Die Bildbibliothek bleibt gemeinsam und wird von Administratoren verwaltet.

Theme Studio speichert seine Daten lokal in Home Assistant, unter anderem in:

```text
/config/themes/theme_studio.yaml
/config/www/theme_studio/
/config/.storage/theme_studio.settings
/config/.storage/theme_studio.profiles
/config/.storage/theme_studio.backgrounds
```

Nur die optionale Community-Galerie verbindet sich per HTTPS mit `ha-theme-studio.com`. Zugangsdaten, Entitätszustände und lokale Hintergrundbilder werden nicht übertragen. Der Home-Assistant-Diagnosedownload enthält nur technische Zustände und anonyme Anzahlen, keine Farben, Profilnamen, Entitäts-IDs oder Zugangsdaten.

## 12. Aktualisierung

### HACS

1. Update in HACS installieren.
2. Home Assistant neu starten.
3. Oberfläche mit `Strg + F5` neu laden beziehungsweise Companion App neu starten.

### Manuell

Den vollständigen Ordner `/config/custom_components/theme_studio` durch den Ordner aus dem neuen Release ersetzen. Keine Einzeldateien mischen. Danach Home Assistant und die Oberfläche neu starten.

Gespeicherte Profile und Administratoreinstellungen werden bei normalen Updates nicht überschrieben. Ein Backup bleibt trotzdem erforderlich.

## 13. Fehlerbehebung und bewährte Vorgehensweise

| Problem | Lösung |
| --- | --- |
| Theme Studio fehlt in der Seitenleiste | Integration unter **Einstellungen -> Geräte & Dienste** hinzufügen und Home Assistant neu starten. |
| Änderungen erscheinen nur in der Vorschau | **Design anwenden** drücken. |
| Alte Oberfläche nach einem Update | Browser mit `Strg + F5` neu laden; Companion App vollständig beenden. |
| Effekte fehlen | Prüfen, ob ein Lovelace-Dashboard, passende Entitäten und keine Option **Bewegung reduzieren** verwendet werden. |
| Effekte fehlen in eigenem Dashboard | Vollständig eigene Dashboards und Custom Panels werden für Karteneffekte nicht unterstützt. |
| Legacy-CSS-Bereich fehlt | Er erscheint in Version 0.9 nur bei Profilen, die bereits alte CSS-Daten enthalten. |
| Karte springt oder ist unbedienbar | Betroffene Altregel deaktivieren oder nur deren alte Positionswerte entfernen. |
| Hintergrundbild lässt sich nicht löschen | Das Bild wird noch von einem aktiven Design oder Profil verwendet. |
| Import enthält keine Effekte/CSS | Das ist beabsichtigt; JSON-Profile enthalten nur portable Designwerte. |

Bewährte Reihenfolge für neue Designs:

1. Backup erstellen.
2. Neues Profil mit festem Hell-/Dunkelmodus anlegen.
3. Grundfarben und Navigation festlegen.
4. Kartenstil und Hintergrund einstellen.
5. Design anwenden; das ausgewählte Profil wird dabei automatisch gespeichert.
6. Effekte gezielt wenigen Entitäten zuweisen.
7. Kartenreihenfolge und Layout ausschließlich im Home-Assistant-Dashboard-Editor bearbeiten.
8. Legacy-CSS nur zur Pflege bereits vorhandener Regeln öffnen.

Für Supportanfragen sind Home-Assistant-Version, Theme-Studio-Version, Plattform, betroffene Dashboard-Art und relevante Protokollmeldungen hilfreich. Fehler können im [GitHub-Issue-Tracker](https://github.com/CjonesLAB/ha-theme-studio/issues) gemeldet werden.

## 14. Jalousien und Rollläden planen

Öffne als Home-Assistant-Administrator **Theme Studio → Jalousie-Planer**. Alternativ führt **Details → Zeitplan → Jalousie-Planer** auf der Theme-Studio-Jalousiekarte direkt zum Plan dieser Jalousie. Die Regeln werden in Home Assistant gespeichert und auch bei geschlossenem Dashboard ausgeführt. Für die Planung selbst brauchst du weder Helfer noch einen Blueprint oder eine zusätzliche Automation.

**Brauche ich die Theme-Studio-Jalousie-Karte?** Nein. Eine Jalousie mit eigener Positionssteuerung kannst du direkt einplanen. Für ein Relais ohne Positionsrückmeldung öffnest du im **Jalousie-Planer → Jalousien → Einlernen**. Prüfe Auf, Stopp, Ab und Stopp am Wandtaster. Miss danach die Laufzeiten von Endlage zu Endlage oder trage sie ein, wähle die tatsächliche Endlage und bestätige. Die Werte werden pro Entität gespeichert und stehen auch einer später angelegten Karte zur Verfügung. Der Assistent sendet keine Fahrbefehle; eine bereits aktive Sicherheitsüberwachung bleibt beim erneuten Einlernen in Betrieb.

![Wochenplan mit Öffnungs- und Schließfahrten](../images/v012/planner-week.png)

### Das Relais ist in Home Assistant, fehlt aber im Planer

Öffne **Einstellungen → Geräte & Dienste → Entitäten**, suche nach dem Empfänger, zum Beispiel „Easywave neo Motor 1 neu“, und prüfe die **Entitäts-ID**. Entscheidend ist der Anfang der ID, nicht der Anzeigename oder das Symbol.

- **Die ID beginnt mit `cover.`:** Home Assistant kennt den Antrieb bereits. Öffne die Einstellungen **der Entität** über das Zahnrad. Wähle bei **Anzeigen als** (Bezeichnung je nach HA-Version) den passenden Typ: etwa **Jalousie** (`blind`) für Lamellen oder **Rollladen** (`shutter`) für einen Rollladen. Aktualisiere die Entität und prüfe ihre Bereichszuordnung. Für Raumregeln akzeptiert Theme Studio `blind`, `shutter`, `shade` und `curtain`. Ohne Geräteklasse lässt sich die Entität zwar einzeln oder in einer eigenen Planergruppe auswählen, wird aber nicht automatisch in eine Raumregel aufgenommen. Ein am Gerät gesetzter Bereich wird übernommen, sofern die Entität keinen eigenen Bereich hat. [Home Assistant: Geräteklasse einer Cover-Entität ändern](https://www.home-assistant.io/integrations/cover/#changing-the-device-class-of-a-cover)
- **Die ID beginnt mit `switch.` oder `button.`:** Ein anderer Name, ein Rollladen-Symbol oder `device_class` macht daraus keine `cover.`-Entität. Prüfe zuerst in der Geräteoberfläche oder den Optionen der Herstellerintegration, ob dein Modell einen **Rollladen-/Cover-Modus** anbietet. Aktiviere ihn nach Herstelleranleitung und prüfe anschließend die Entitäten erneut. Bei einem unterstützten Shelly 2PM Gen3 befindet sich die Option beispielsweise in der Geräteoberfläche unter **Settings → Device profile → Cover**. [Home Assistant: Shelly-Cover-Entitäten](https://www.home-assistant.io/integrations/shelly/#cover-entities)
- **Kein Cover-Modus verfügbar:** Wenn der Antrieb bereits getrennte, verlässliche Befehle zum Öffnen, Schließen und Stoppen hat, kannst du in Home Assistant unter **Einstellungen → Geräte & Dienste → Helfer → Helfer erstellen → Template** eine Cover-Entität (Jalousie/Rollladen) anlegen. Weise den drei Aktionen die vorhandenen Befehle zu, wähle die Geräteklasse und danach die neue `cover.`-Entität in Theme Studio. Trage eine Positionsrückmeldung nur ein, wenn es eine echte Messung gibt. Ein einzelner unklarer Umschaltimpuls ist kein zuverlässiger Ersatz für Öffnen, Schließen und Stopp. Verwende den Planer für diesen Antrieb erst, wenn alle Funktionen sicher geprüft sind. [Home Assistant: Template-Helfer anlegen](https://www.home-assistant.io/integrations/template/#creating-a-template-helper-from-the-user-interface) · [Optionen für Template-Cover](https://www.home-assistant.io/integrations/template/#cover)

<!-- Screenshot später: HA-Entitätseinstellungen, Entitäts-ID und Auswahl „Anzeigen als“; nicht die Geräteeinstellungen. -->

Fehlt bei einer vorhandenen `cover.`-Entität ohne eindeutige ID die Auswahl **Anzeigen als**, ist eine YAML-Anpassung möglich. Ergänze unter dem vorhandenen `homeassistant:`- und `customize:`-Abschnitt in `configuration.yaml` die tatsächliche ID; lege keine zweiten gleichnamigen Abschnitte an. Bei `customize: !include customize.yaml` gehört nur der Eintrag ab `cover.…` in diese Datei. Prüfe anschließend die Konfiguration und lade die Home-Assistant-Kernkonfiguration neu. Das ändert nur die Geräteklasse, nicht die Befehle des Antriebs. [Home Assistant: Entitätsanpassung per YAML](https://www.home-assistant.io/integrations/homeassistant/#editing-entity-settings-in-yaml)

```yaml
homeassistant:
  customize:
    cover.easywave_neo_motor_1_neu:
      device_class: blind
```

Zum Gegencheck: **Entwicklerwerkzeuge → Zustände** öffnen und die echte Entität suchen. Bei einer Jalousie sollte dort zum Beispiel `device_class: blind` stehen. Verwende dafür nicht **Zustand setzen**: Das ändert weder den Gerätetyp noch die dauerhafte Konfiguration. Lade danach den Planer über **Neu laden** neu.

### Jalousie ohne Dashboard-Karte einlernen

![Bereits eingelernte Jalousie mit gespeicherten Laufzeiten und Modellangabe](../images/v012/planner-covers.png)

1. Öffne **Theme Studio → Jalousie-Planer → Jalousien**. Wähle bei deiner Jalousie **Einlernen** oder **Erneut einlernen**. Bei eingebauter Positionssteuerung ist keine Lernfahrt nötig.
2. Bringe die Jalousie in Mittelstellung. Klicke auf **Passive Prüfung starten** und betätige den Wandtaster: **Auf → Stopp → Ab → Stopp**. Warte nach jedem Druck auf die Anzeige. Wenn der Stopp nicht erkannt wird, fahre nicht mit der Einrichtung fort.
3. Für die Öffnungszeit beginne ganz geschlossen und wähle **Öffnungsfahrt messen**. Starte am Wandtaster, warte bis zur tatsächlichen Endlage und übernimm den Messwert. Für die Schließzeit beginne ganz geöffnet und wiederhole den Ablauf mit **Schließfahrt messen**. Bereits gemessene Laufzeiten kannst du stattdessen in Sekunden eingeben.
4. Wenn die Jalousie steht, wähle unter **Bekannte Endlage**, ob sie tatsächlich ganz geöffnet oder geschlossen ist. Setze das Bestätigungshäkchen und klicke auf **Speichern**. Die Liste zeigt anschließend **Eingelernt**. Teste die erste geplante Fahrt vor Ort.

### Vor der ersten automatischen Fahrt

- **Antrieb mit nativer Positionssteuerung:** Öffnen, Schließen und Stopp vor Ort testen. Eine Zielposition wie 50 % erst verwenden, wenn der Antrieb sie auch in Home Assistant anfahren kann.
- **Antrieb ohne Positionsrückmeldung:** Beide Laufzeiten kannst du zentral unter **Jalousien → Einlernen** oder wie bisher in der Theme-Studio-Jalousiekarte hinterlegen. Bei der **Passiven Aktor-Prüfung** beobachtet Theme Studio nur die Zustände; du prüfst Auf, Stopp, Ab und Stopp am Wandschalter und bestätigst das Ergebnis. Zum Einlernen jeweils an der gegenüberliegenden Endlage beginnen und am Ziel **Endpunkt erreicht & stoppen** wählen. Vor einer Zeitfahrt die Jalousie tatsächlich in eine bekannte Endlage bringen und in den Kartendetails **Als geschlossen markieren** oder **Als geöffnet markieren** wählen. Das markiert die tatsächliche Position, es fährt den Motor nicht. Ohne gespeicherte Laufzeiten oder Positionsreferenz startet der Planer keine Zeitfahrt. Die Prozentanzeige bleibt eine Schätzung. Der Sicherheitsstopp begrenzt eine Lernfahrt auf 60 Sekunden.
- Die erste geplante Fahrt unter Aufsicht testen. Wenn Stopp, Fahrtrichtung oder Endlagen nicht verlässlich funktionieren, die Regel deaktiviert lassen. Der Planer ersetzt weder die Motor-Endabschaltung noch einen Einklemmschutz.

### Eine Regel anlegen und verwalten

1. Wähle **Neue Regel**, gib ihr einen eindeutigen Namen und wähle als Ziel eine **Jalousie**, einen **Raum** oder eine **Gruppe**. Räume und ihre Bilder kommen aus Home Assistant. Eigene Gruppen legst du unter **Gruppen** an. Ein Klick auf einen Raum öffnet seine Details; **Bearbeiten** führt zu seinen Planerregeln, nicht in die Home-Assistant-Geräteeinstellungen. Die **Planerfarbe** dient nur der Orientierung.
2. Unter **Zeitpunkt → Wiederholung** wählst du **Wöchentlich** mit Wochentagen oder **Einmalig** mit einem Datum. Beides funktioniert mit einer festen Uhrzeit oder mit Sonnenauf- bzw. -untergang und einem Versatz in Minuten. `−20` bedeutet 20 Minuten davor, `+20` 20 Minuten danach. Bei einer einmaligen Sonnenregel wählst du das Datum des Sonnenereignisses; der Versatz kann die Fahrt auf den vorherigen oder nächsten Kalendertag verschieben. Maßgeblich sind Standort und Zeitzone von Home Assistant.
3. Wähle **Geöffnet**, **Geschlossen** oder **Teilöffnung** (1–99 %). **Speichern und aktivieren** schaltet eine neue Regel sofort ein; ein zweiter Klick ist nicht nötig. Beim Bearbeiten bleibt der bisherige Aktivierungsstatus erhalten. Eine einmalige Regel bleibt nach ihrer Fahrt in der Liste, wird aber nicht erneut ausgeführt.

Im **Wochenplan** siehst du die aktuelle und die nächste Woche. Auf dem Handy wählst du oben den Tag und wechselst unten zwischen **Plan**, **Regeln**, **Gruppen** und **Räume**. Wähle eine Fahrt, um Zeit, Ziel und Öffnungsgrad zu prüfen. Beim Löschen einer wiederkehrenden Fahrt kannst du **Nur diese Fahrt löschen** oder **Ganze Regel löschen** wählen. Einzelne Fahrten wählst du dafür im Wochenplan; über **Regeln** kannst du eine ganze Regel bearbeiten, deaktivieren oder löschen.

![Regeln für einmalige und wiederkehrende Fahrten](../images/v012/planner-rules.png)

![Raumübersicht mit unkenntlich gemachten Fotos](../images/v012/planner-rooms-redacted.png)

### Auf der Terrasse? Eine Schließfahrt auslassen

Unter **Einmalige Ausnahme** im Wochenplan wählst du die betreffende Jalousie. Alternativ öffnest du auf ihrer Karte **Details → Zeitplan**. Prüfe Datum und Uhrzeit, wähle **Nächste Schließfahrt auslassen** und warte auf die Bestätigung. Die Ausnahme betrifft nur diese Jalousie zu dieser Zeit – auch wenn die Fahrt aus einer Raum- oder Gruppenregel stammt. Spätere Fahrten bleiben geplant; mit **Auslassen widerrufen** kannst du die Ausnahme vorab zurücknehmen. Das ist kein dauerhafter Aussperrschutz: Wandschalter, andere Automationen und spätere Fahrten werden dadurch nicht gesperrt.

### Wenn eine Fahrt nicht ausgeführt wird

- Prüfe zuerst Datum, Uhrzeit, Wochentag, Aktivierungsstatus und mögliche Ausnahmen. Nach einem Ausfall werden verpasste Fahrten nicht nachgeholt.
- Treffen für dieselbe Jalousie in derselben Minute verschiedene Zielpositionen zusammen, meldet der Planer erkannte Konflikte beim Speichern. Bleibt zur Laufzeit ein Konflikt bestehen, fährt die betroffene Jalousie zu diesem Zeitpunkt nicht. Gleiche Zielpositionen werden zusammengefasst. Plane für dieselbe Jalousie zusätzlich ausreichend Abstand zwischen zwei Fahrten; die Konfliktprüfung ist keine Berechnung aller sich überlappenden Motorlaufzeiten.
- Ist die Jalousie nicht verfügbar, fährt sie schon oder fehlt die Positionsreferenz für eine Zeitfahrt, startet der Planer sie nicht. Fehlt sie nur in der Raumregel, prüfe zuerst Geräteklasse und Bereich der Entität.
