# Theme Studio 0.12.2-beta.1 - User Guide

**English** | [Deutsch](BENUTZERHANDBUCH.de.md) | [Français](GUIDE_UTILISATEUR.fr.md) | [Español](GUIA_USUARIO.es.md)

[Download PDF](../downloads/theme-studio-user-guide-en.pdf) | [Latest release](https://github.com/CjonesLAB/ha-theme-studio/releases/latest) | [Report an issue](https://github.com/CjonesLAB/ha-theme-studio/issues)

This guide explains Theme Studio from installation through mobile-first visual dashboard design and safe management of legacy rules. It applies to version **0.12.2-beta.1**.

> Always create a complete Home Assistant backup before installation, updates, or major design changes.

![Theme Studio with profiles, fine-tuning, and dashboard preview](../images/v012/theme-studio-overview.png)

## Contents

1. Requirements and compatibility
2. Installation
3. First start and interface
4. Community Gallery
5. Custom design profiles
6. Colors, cards, navigation, and background
7. Dashboard and card effects
8. Legacy CSS and legacy position rules
9. Apply, undo, restore, and reset
10. JSON import, export, and publication
11. Per-administrator settings, data, and privacy
12. Updating
13. Troubleshooting and recommended workflow
14. Schedule blinds and shutters

### New in 0.11.0

![Overview of Theme Studio energy, cover, light, and clock cards](../images/v011/device-cards-overview-v0110.png)

Version 0.11.0 adds three optional, compact Theme Studio device cards. They follow the active Theme Studio design and provide focused controls without filling the dashboard with large permanent panels.

#### Smart-plug and energy card

The smart-plug card combines switching, current power, total energy, a compact activity graph, and a separate analysis dialog. Additional compatible sensors such as voltage and current are detected automatically when available.

![Compact smart-plug cards with live power and energy values](../images/v011/power-cards-v0110.png)

![Smart-plug details with live power graph and additional measurements](../images/v011/power-card-details-v0110.png)

#### Light card

The light card offers direct switching and dimming. Its details dialog separates color from native white control. Depending on the selected light, it directly controls a dedicated W channel, RGBW/RGBWW white channels, or the reported color-temperature range without approximating white through RGB.

![Compact light card with brightness control](../images/v011/light-card-v0110.png)

![Light details controlling the dedicated white channel](../images/v011/light-card-white-channel-details-v0110.png)

![Light details with the full color wheel](../images/v011/light-card-details-v0110.png)

#### Universal cover card

The cover card supports normal Home Assistant cover entities and includes open, stop, and close controls, an animated window view, an optional custom name, material and surface choices, manually entered travel times, a passive actuator compatibility check, and a protected learning ride. During the passive check, the user operates only the wall switch; Theme Studio merely observes reported states and sends no movement commands. Once confirmed, an opening or closing learning ride can be started. “Endpoint reached & stop” stops the motor immediately and saves the measured time. A permanent emergency-stop control and a Home Assistant-side safety stop after no more than 60 seconds protect the learning ride.

![Compact cover card with animated window view](../images/v011/cover-card-v0111.png)

![Cover card editor with appearance, learning ride, and passive actuator check](../images/v011/cover-card-editor-v0111.png)

![Cover details with clear open, stop, and close controls](../images/v011/cover-card-details-v0111.png)

> For cover entities without position feedback, the displayed percentage is an estimate based on the manually entered travel time and is marked with `~`. Physical end stops and the device remain authoritative. After a direct command from the card, Home Assistant executes the movement and sends a stop command after the calculated remaining travel time, even if the dashboard has been closed. Home Assistant can retry if the stop command fails. Timed control from the card is enabled only when the cover integration supports stopping and the passive actuator check has been confirmed. After a Home Assistant restart, Home Assistant attempts to stop any stored unfinished movement as a precaution.

### New in 0.10.0

Version 0.10.0 adds 40 bundled Carbon, Metal, Wood, and Abstract textures. They can be used for the dashboard, globally for cards, or as an individual card design inside Home Assistant's native card editor. Global card texture darkening and opacity controls improve readability. The new Theme Studio Clock can be added from the normal card picker in analog or digital form. Card effect frames now stay inside card boundaries and are limited to 2 px.

## 1. Requirements and compatibility

Theme Studio is a custom Home Assistant integration. Administrator rights are required for installation and for all day-to-day design work because applying a design writes the generated theme file and reloads Home Assistant themes.

Theme Studio generates a real Home Assistant theme, so colors and compatible theme variables can affect many pages. Card effects and Expert CSS require the normal **Lovelace card structure**.

> **Important limitation:** Fully custom dashboards or custom panels that render their own HTML or web-component structure are not supported by card effects or Expert CSS. Base theme colors may still work, but effects cannot be guaranteed.

Also note:

- Dashboard effects are disabled in Home Assistant settings under `/config` and inside dialogs.
- The system setting **Reduce motion** automatically disables animated effects.
- Expert rules may need adjustment after a Home Assistant update.
- The interface is responsive on desktop, tablet, and phone.

## 2. Installation

### 2.1 Recommended: install through HACS

[![Open Theme Studio in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=CjonesLAB&repository=ha-theme-studio&category=integration)

[![Add Theme Studio to Home Assistant](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=theme_studio)

Theme Studio then appears in the sidebar for Home Assistant administrators. Its dashboard-effects module is registered automatically; no `frontend.extra_module_url` entry is required.

### 2.2 Manual installation

1. Download the installation package from the latest GitHub release.
2. Copy the included `theme_studio` folder to `/config/custom_components/theme_studio`.
3. Make sure themes are enabled in `/config/configuration.yaml`:

```yaml
frontend:
  themes: !include_dir_merge_named themes
```

4. Check the configuration and restart Home Assistant.
5. Add Theme Studio under **Settings -> Devices & services**.

After installation or an update, hard-refresh the browser with `Ctrl + F5`. Fully close and reopen the Companion App.

## 3. First start and interface

Sign in with a Home Assistant administrator account and open Theme Studio from the sidebar. The main actions are shown at the top:

- **Undo / Redo:** correct unapplied editing steps.
- **Apply design:** save current values, generate the theme, and activate it for the current administrator.
- **Restore last design:** switch back to the automatically saved previous state.
- **Version badge:** displays the installed Theme Studio version.

The page has three main areas:

1. **Community Gallery** for reviewed designs.
2. **My design profiles** for storing and sharing complete designs.
3. **Fine-tuning** for colors, cards, navigation, background, and effects.

The preview reacts immediately. The real Home Assistant theme changes only after **Apply design**. A visible notice indicates unapplied changes or profile changes that have not yet been saved.

![Mobile preview with direct access to the settings sections](../images/mobile-preview-navigation-v090.png)

On a phone, the preview is the starting point: tap **Colors**, **Cards**, **Navigation**, **Background**, or **Effects**. A compact preview remains visible at the top while the settings scroll below it. **Back to preview** returns to the section chooser. **Apply design** saves and activates the selected profile, then returns to the preview and section chooser. On desktop, preview and settings remain side by side.

## 4. Community Gallery

The gallery loads reviewed designs from [ha-theme-studio.com](https://ha-theme-studio.com/). Each preview shows a compact dashboard and follows the fixed Light or Dark mode of the design.

To use a gallery design:

1. Select **Refresh** when needed.
2. Browse with the arrow buttons or a swipe gesture.
3. Select **Import with one click** on the desired design.
4. Select the imported profile under **My design profiles**.
5. Press **Apply design**.

Gallery profiles are validated again before storage. The creator's local image paths are not imported because those image files do not exist on your installation.

## 5. Custom design profiles

A profile is exactly **one Light or one Dark design**. Theme Studio does not generate an automatic counterpart inside the same profile.

### Create a profile

1. Enter a unique name.
2. Choose **Light** or **Dark**.
3. Select **Create new design**.
4. Customize it in Fine-tuning.
5. Select **Apply design**. The selected profile is saved automatically before activation.

### Manage profiles

- **Load:** copy profile values into the editor.
- **Update profile:** write current changes into the selected profile.
- **Rename:** change only the profile name.
- **Duplicate:** create an independent copy.
- **Delete:** remove the profile; the active theme remains until another design is applied.

On small screens, Theme Studio shows only the actions needed for active editing. **Duplicate**, **Export JSON**, and **Import JSON** remain available in the desktop view.

Up to 64 independent designs can be stored. The most recently applied profile is selected automatically the next time Theme Studio opens.

## 6. Colors, cards, navigation, and background

### 6.1 Colors

The **Colors** section provides a primary color, preset accents, and background colors. Color swatches open the native picker. Verify text contrast in both the preview and the real dashboard before final use.

### 6.2 Cards

![Card settings with Standard, Glass, and Tech Frame](../images/fine-settings-cards-tech-frame-v063.png)

Three card styles are available:

- **Standard:** classic Home Assistant cards without glass filtering.
- **Glass:** transparent cards with blur, saturation, and light reflections. Conflicting material values are controlled automatically, with a quieter fallback when a browser feature is unavailable.
- **Tech Frame:** asymmetric corner cuts with a closed outline, configurable glow, border, and shadow.

Depending on the style, you can adjust radius or corner cut, card color, text and icon color, border color, opacity, border width, shadow, blur, and glow.

### 6.3 Navigation

![Navigation with header, sidebar, and selected item](../images/fine-settings-navigation-v044.png)

Header and sidebar can use custom background, text, icon, and accent colors. The active menu item can be highlighted separately. Test the result with the sidebar expanded and collapsed.

### 6.4 Background

![Background selection and image library](../images/fine-settings-background-library-v090.png)

Choose a solid color, gradient, or custom image. The image library supports up to 24 JPG, PNG, or WebP files.

Theme Studio stores uploads in a protected folder outside `www`. When you update, uploads that belong to Theme Studio move automatically and stay linked to your designs. Other files are left alone. If you used an old `/local/` link outside Theme Studio, replace it separately. Only admins manage the library; signed-in users can still see the images in their dashboard designs.

- Only administrators can add, rename, or delete shared images.
- Every administrator can select an available shared image for a private design.
- Images used by the active design or a saved profile are protected from accidental deletion.
- **Darken background** helps keep text readable over bright images.

## 7. Dashboard and card effects

![Dashboard effects with entity search and multiple selection](../images/dashboard-effects-entity-selection-v090.png)

### Background effect

**Space Command** adds a star field and light accents. It works in Light and Dark mode but stays disabled when the system setting **Reduce motion** is active.

### Card effects

Card effects are applied only to selected entities:

- **Status Pulse:** pulsing emphasis for state values.
- **Energy Flow:** consumption-based styling for power sensors with warning and critical thresholds.
- **Climate Aura:** temperature- or humidity-based accent colors.
- **Alert Focus:** prominent marking for alarm, problem, and battery sensors.

Search by friendly name, entity ID, or device class, then select multiple entities. **Disable all card effects** removes all assignments.

Theme Studio may not detect an entity inside cards that do not expose a standard Lovelace structure. These effects are unavailable in fully custom dashboards.

## 8. Legacy CSS and legacy position rules

Version 0.9 returns new designs fully to the no-code workflow. The CSS section is shown only when the loaded profile already contains raw CSS or visual rules from an older Theme Studio version. Profiles without legacy data do not show it.

> **Compatibility principle:** Existing CSS data is never changed or removed automatically when a profile is loaded or saved. Version 0.9 does not create new CSS rules, duplicates, or card positions.

Existing visual rules can be enabled, disabled, edited, or deleted. Existing raw CSS can be maintained, disabled, or cleared. All legacy CSS remains private to the current administrator.

### 8.1 Disable legacy position adjustments

Theme Studio detects rules created by older versions that contain X/Y offsets and displays **Legacy position rules detected**.

1. Review the affected design before changing it.
2. Select **Disable all position adjustments**.
3. Confirm the prompt.
4. Apply the design.

Only the horizontal and vertical offsets are removed. Padding, width, minimum height, column span, opacity, font size, rounded corners, target, and device restriction remain unchanged. The saved rules are not deleted.

### 8.2 Manage card layout

Open Home Assistant’s native dashboard editor to move cards, change sections, or adjust the layout. This keeps the dashboard responsive and uses Home Assistant’s supported layout rules on desktop, tablet, and phone.

### 8.3 Maintain existing rules and raw CSS

The rule editor opens only through **Edit** on an existing rule. Existing target and device restrictions remain available. `@import`, remote/data URLs, and executable legacy CSS constructs are still rejected. If an older profile causes a problem, first disable the affected rule or turn off legacy CSS for that profile. Portable JSON exports intentionally exclude this legacy data.

## 9. Apply, undo, restore, and reset

- **Undo / Redo** affects current edits in the open editor.
- **Update profile** saves changes into the selected profile without activating the theme.
- **Apply design** automatically saves the selected profile, generates the theme, and activates it for the current administrator. On a phone, Theme Studio then returns to the preview and section chooser.
- Before each application, the current active state is saved as a recovery point.
- **Restore last design** swaps the active state with that recovery point, allowing you to move between both states.
- **Restore Home Assistant default** disables Theme Studio for the current administrator and returns appearance selection to Home Assistant **Auto**. Profiles and background images remain stored.

If the preview is correct but the real dashboard is unchanged, **Apply design** was usually not selected or the browser needs a hard refresh.

## 10. JSON import, export, and publication

### Export

**Export JSON** creates a portable profile containing colors plus card, navigation, and background settings.

It intentionally excludes:

- local background-image files and local paths
- dashboard and card effects
- selected entities
- Expert CSS and visual CSS rules

These values are installation- or user-specific and could target the wrong elements on another system.

### Import

1. Select **Import JSON**.
2. Choose a file up to 1 MB.
3. Review the validated import preview.
4. Explicitly confirm the import.
5. Select the new profile and press **Apply design**.

### Publish a design

Upload an exported profile through **Submit design** at [ha-theme-studio.com](https://ha-theme-studio.com/). Sign-in uses GitHub. Every submission is reviewed before it appears in the public gallery.

## 11. Per-administrator settings, data, and privacy

Since version 0.7.0, every Home Assistant administrator has private settings, profiles, active design, Expert rules, and recovery points. Multiple administrators do not overwrite one another's stored designs. The shared image library remains administrator-managed.

Theme Studio stores data locally in Home Assistant, including:

```text
/config/themes/theme_studio.yaml
/config/www/theme_studio/
/config/.storage/theme_studio.settings
/config/.storage/theme_studio.profiles
/config/.storage/theme_studio.backgrounds
```

Only the optional Community Gallery connects to `ha-theme-studio.com` over HTTPS. Credentials, entity states, and local background images are not transmitted. Home Assistant diagnostics contain technical status and anonymous counts only, not colors, profile names, entity IDs, or credentials.

## 12. Updating

### HACS

1. Install the update in HACS.
2. Restart Home Assistant.
3. Hard-refresh with `Ctrl + F5`, or restart the Companion App.

### Manual

Replace the complete `/config/custom_components/theme_studio` folder with the folder from the new release. Do not mix individual files from different versions. Restart Home Assistant and the frontend afterward.

Normal updates do not overwrite saved profiles or per-administrator settings. A backup is still strongly recommended.

## 13. Troubleshooting and recommended workflow

| Problem | Solution |
| --- | --- |
| Theme Studio is missing from the sidebar | Add the integration under **Settings -> Devices & services**, then restart Home Assistant. |
| Changes appear only in the preview | Select **Apply design**. |
| Old UI remains after an update | Hard-refresh with `Ctrl + F5`; fully close the Companion App. |
| Effects are missing | Use a Lovelace dashboard, choose compatible entities, and check **Reduce motion**. |
| Effects are missing in a custom dashboard | Fully custom dashboards and custom panels are unsupported for card effects. |
| The legacy CSS section is missing | Version 0.9 shows it only for profiles that already contain legacy CSS data. |
| A card jumps or becomes unusable | Disable the affected legacy rule or remove only its old position values. |
| A background image cannot be deleted | It is still used by the active design or a saved profile. |
| Imported profile has no effects or CSS | This is expected; JSON profiles contain portable design values only. |

Recommended order for a new design:

1. Create a backup.
2. Create a profile with a fixed Light or Dark mode.
3. Set base colors and navigation.
4. Select the card style and background.
5. Apply the design; the selected profile is saved automatically.
6. Assign effects to a small number of suitable entities.
7. Manage card order and layout only in Home Assistant's dashboard editor.
8. Open legacy CSS only to maintain rules that already exist.

For support, include the Home Assistant version, Theme Studio version, platform, dashboard type, and relevant log messages. Report issues through the [GitHub issue tracker](https://github.com/CjonesLAB/ha-theme-studio/issues).

## 14. Schedule blinds and shutters

As a Home Assistant admin, open **Theme Studio → Cover planner**. To go straight to one blind’s schedule, open its Theme Studio card and select **Details → Schedule → Cover planner**. Home Assistant stores and runs the rules, even when the dashboard is closed. The planner itself does not need a helper, blueprint, or extra automation.

**Do I need the Theme Studio cover card?** No. Schedule a cover with built-in position control directly. For a relay without position feedback, open **Cover planner → Covers → Calibrate**. Use the wall control to open, stop, close, and stop again. Then time the full travel in each direction or enter the measured times, select the actual end position, and confirm. The settings are stored for the entity and are available to any card you add later. The assistant sends no movement commands. Existing safety monitoring stays active during recalibration.

![Weekly schedule with opening and closing movements](../images/v012/planner-week.png)

### The relay is in Home Assistant but missing from the planner

Go to **Settings → Devices & services → Entities**, find the receiver (for example, “Easywave neo Motor 1 neu”), and check its **entity ID**. What matters is the prefix, not the display name or icon.

- **The ID starts with `cover.`:** Home Assistant already recognises it as a cover. Open the **entity’s** settings using the gear icon. Under **Show as**, select the appropriate type, such as **Blind** (`blind`) for slatted blinds or **Shutter** (`shutter`) for roller shutters. Update the entity and check which area it belongs to. Theme Studio includes `blind`, `shutter`, `shade`, and `curtain` in area rules. You can still select an unclassified cover on its own or add it to a planner group, but it will not be picked up by an area rule. If the entity has no area of its own, it inherits the device’s area. [Home Assistant: change a cover’s device class](https://www.home-assistant.io/integrations/cover/#changing-the-device-class-of-a-cover)
- **The ID starts with `switch.` or `button.`:** Renaming it or changing its icon or `device_class` will not turn it into a `cover.` entity. Check whether your model offers a shutter or Cover mode in the device’s own settings or integration options. Follow the manufacturer’s instructions, then check the entities again. On a supported Shelly 2PM Gen3, for example, the device’s own web interface has **Settings → Device profile → Cover**. [Home Assistant: Shelly cover entities](https://www.home-assistant.io/integrations/shelly/#cover-entities)
- **No Cover mode:** If the motor already has separate, reliable open, close, and stop commands, create a Template cover under **Settings → Devices & services → Helpers → Create helper → Template**. Map the existing commands, set the device class, then select the new `cover.` entity in Theme Studio. Only configure position feedback if you have a real position reading. A single toggle command that might start or stop the motor depending on its state is not a substitute. Do not schedule this motor until you have verified all three commands. [Home Assistant: create a Template helper](https://www.home-assistant.io/integrations/template/#creating-a-template-helper-from-the-user-interface) · [Template cover options](https://www.home-assistant.io/integrations/template/#cover)

<!-- Screenshot to add: Home Assistant entity settings with the entity ID and Show as dropdown. -->

If a cover has no unique ID and **Show as** is unavailable, you can set the device class in YAML. Add the actual entity ID under the existing `homeassistant:` and `customize:` keys in `configuration.yaml`; don’t create duplicate keys. If you use `customize: !include customize.yaml`, place only the entry starting at `cover.…` in that file. Check the configuration before reloading Home Assistant Core configuration. This changes the classification, not what the relay can do. [Home Assistant: editing entity settings in YAML](https://www.home-assistant.io/integrations/homeassistant/#editing-entity-settings-in-yaml)

```yaml
homeassistant:
  customize:
    cover.easywave_neo_motor_1_neu:
      device_class: blind
```

To check the result, find the real entity under **Developer tools → States** and look for `device_class: blind` or the class you chose. Don’t use **Set state** for this: it does not change the device or its permanent configuration. Return to the planner and select **Reload**.

### Calibrate a cover without a dashboard card

![Calibrated cover with saved travel times and its reported model](../images/v012/planner-covers.png)

1. Open **Theme Studio → Cover planner → Covers**. Choose **Calibrate** next to the cover, or **Recalibrate** if it already has travel times. Covers with built-in position control do not need calibration.
2. Move the cover halfway open. Select **Start passive check**, then use the wall control to **open → stop → close → stop**. Wait for each step to register. If the stop does not register, do not continue.
3. Start fully closed and select **Time opening**. Start the movement with the wall control and accept the reading only at the actual end position. Start fully open and repeat with **Time closing**. If you have already measured both travel times, you can enter them in seconds instead.
4. Once the cover has stopped, choose whether it is actually fully open or fully closed under **Known end position**. Tick the confirmation box and select **Save**. The cover is now listed as **Calibrated**. Stay nearby for the first scheduled run.

### Before your first scheduled run

- **A motor with built-in position control:** Test opening, closing, and stopping while you are there. Use targets such as 50% only after confirming the motor can actually reach them from Home Assistant.
- **A motor without position feedback:** Set the full travel times under **Covers → Calibrate**, or use the Theme Studio card editor if you prefer. During the **Passive actuator check**, Theme Studio only watches the Home Assistant states. Use the wall control to open, stop, close, and stop again, then confirm the result. For a learning run, start from the opposite end and select **Endpoint reached & stop** when the blind reaches its end position. Before scheduling a timed movement, put the blind in a known end position and choose **Mark as closed** or **Mark as open** in the card’s details. This records where the blind already is; it does not move the motor. Timed runs require stored travel times and a position reference. The displayed percentage is an estimate. The learning run has a 60-second safety stop.
- Stay nearby for the first scheduled run. If stop, direction, or end limits are unreliable, leave the rule disabled. The planner is not a substitute for the motor’s limit switches or obstruction protection.

### Create and manage a rule

1. Select **New rule**, name it, and choose a single cover, a room, or a group. Rooms and their pictures come from Home Assistant. Create your own groups under **Groups**. Select a room to see its details. **Edit** takes you to that room’s rules in the planner; the **Planner color** is only a visual cue.
2. Under **Trigger time → Repeat**, select **Weekly** and choose the weekdays, or select **One-time** and pick a date. Either can use a fixed time, sunrise, or sunset with an offset in minutes. `−20` means 20 minutes before; `+20` means 20 minutes after. For a one-time solar rule, the selected date is the day of the sun event itself. The offset can move the run into the previous or next day. Times and sun events use Home Assistant’s location and time zone.
3. Choose **Open**, **Closed**, or **Partially open** (1–99%). **Save and enable** turns on a new rule straight away. Edits keep the rule’s existing enabled or disabled state. A one-time rule stays in the list after it runs but does not run again.

The weekly schedule shows this week and next week. On a phone, pick a day at the top; switch between **Plan**, **Rules**, **Groups**, and **Rooms** at the bottom. Select a scheduled movement to review its time, target, and opening level. Choose **Delete only this trip** to remove that one occurrence, or **Delete the entire rule** to remove the series. Use **Rules** to edit, disable, or delete a whole rule.

![Rules for one-time and recurring movements](../images/v012/planner-rules.png)

![Rooms view with private photographs redacted](../images/v012/planner-rooms-redacted.png)

### Outside? Skip the next closing movement

In the weekly schedule, open **One-time exception** and select the cover, or go to **Details → Schedule** on its card. Check the date and time, choose **Skip next closing movement**, and wait for confirmation. The exception applies to this cover at that time only, even if the movement comes from a room or group rule. Use **Undo skip** before it is due to run if you change your mind. This is not a lockout mode: it does not block the wall control, separate automations, or later scheduled movements.

### If a scheduled movement does not happen

- Check the date, time, weekdays, whether the rule is enabled, and whether a skip is set. Missed movements are not replayed after Home Assistant comes back online.
- Different target positions for the same cover in the same minute are flagged when the planner detects them on save. If such a conflict exists at run time, that cover does not move for that slot. Matching targets are merged. Leave enough time between movements on the same cover; the conflict check does not predict every possible overlap in motor travel.
- The planner won’t start a cover that is unavailable, already moving, or missing the reference needed for a timed run. If it is only missing from a room rule, check the entity’s area and device class first.
