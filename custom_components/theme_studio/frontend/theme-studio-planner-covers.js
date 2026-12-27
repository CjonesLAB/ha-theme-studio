import { node } from "./theme-studio-planner-overview.js?v=0.12.2-beta.1";

export const coverSetupStyles = `
  .setup-cover-room{display:grid;gap:4px;margin-top:16px}
  .setup-cover-room .item>div{min-width:0}
  .setup-cover-room .item small,.setup-cover-room .item p{margin-top:4px}
  .cover-setup-form{display:grid;gap:12px}
  .cover-setup-form ol{margin:0;padding-inline-start:22px}
  .cover-setup-form li{padding:3px 0;color:var(--secondary-text-color)}
  .cover-setup-form li[data-observed]{color:var(--primary-text-color);font-weight:600}
  .cover-setup-form li[data-observed]::marker{content:"✓  "}
  .cover-setup-form .setup-times{margin:0}
  .setup-times>div{margin-block-start:8px}
  .setup-times input[type=number]{width:100%}
  .setup-confirmation{display:flex;align-items:flex-start;gap:8px}
  .setup-confirmation input{flex:none}
  .cover-setup-form [role=status]:empty{display:none}
  .mobile-nav button{hyphens:auto}
`;

function coverStatus(cover) {
  if (cover.native_position) return "Eigene Positionssteuerung";
  if (cover.position_feedback) return "Positionsrückmeldung vorhanden";
  if (!cover.supports_setup) return "Rückmeldung oder Stopp fehlt";
  if (!cover.setup) return "Noch nicht eingerichtet";
  return cover.known_position == null ? "Position neu markieren" : "Eingelernt";
}

function coverHardware(view, cover) {
  const details = [["Hersteller", cover.manufacturer], ["Modell", cover.model]]
    .filter(([, value]) => typeof value === "string" && value.trim())
    .map(([label, value]) => `${view.t(label)}: ${value.trim()}`);
  return details.length ? node("p", details.join(" · ")) : null;
}

export function plannerCovers(view) {
  const panel = node("section", null, "panel planner-cover-setup");
  const title = node("h2", view.t("Jalousien"));
  title.tabIndex = -1;
  panel.append(title, node("p", view.t("Jalousien für den Planer einrichten – auch ohne Dashboard-Karte.")));
  const groups = new Map();
  const entries = Object.entries(view.data.covers).sort(([, a], [, b]) => a.name.localeCompare(b.name, view.lang));
  for (const [id, cover] of entries) {
    const room = view.data.areas[cover.area] || view.t("Ohne Raum");
    if (!groups.has(room)) groups.set(room, []);
    groups.get(room).push([id, cover]);
  }
  if (!groups.size) panel.append(node("p", view.t("Keine passenden Jalousien gefunden."), "empty"));
  for (const [room, covers] of [...groups].sort(([a], [b]) => a.localeCompare(b, view.lang))) {
    const section = node("section", null, "setup-cover-room");
    section.append(node("h3", room));
    for (const [id, cover] of covers) {
      const item = node("div", null, "item");
      const info = node("div");
      info.append(node("strong", cover.name));
      const hardware = coverHardware(view, cover);
      if (hardware) info.append(hardware);
      info.append(node("p", view.t(coverStatus(cover))));
      if (cover.setup && !cover.native_position && !cover.position_feedback) {
        const seconds = new Intl.NumberFormat(view.lang, {style:"unit", unit:"second", maximumFractionDigits:1});
        const values = languageTimes(view, cover.setup, seconds);
        info.append(node("small", values));
      }
      item.append(info);
      if (!cover.native_position && !cover.position_feedback && cover.supports_setup) {
        const button = view.button(cover.setup ? "Erneut einlernen" : "Einlernen",
          () => openCoverSetup(view, id, cover, button), true);
        item.append(button);
      }
      section.append(item);
    }
    panel.append(section);
  }
  return panel;
}

function languageTimes(view, times, formatter) {
  return [
    `${view.t("Öffnen")}: ${formatter.format(times.opening)}`,
    `${view.t("Schließen")}: ${formatter.format(times.closing)}`,
  ].join(" · ");
}

function openCoverSetup(view, entityId, cover, opener) {
  const dialog = node("dialog", null, "rule-dialog");
  dialog.dataset.coverSetup = "";
  const heading = node("h2", cover.name);
  heading.id = "planner-cover-setup-title";
  dialog.setAttribute("aria-labelledby", heading.id);
  const form = node("form", null, "panel cover-setup-form");
  const intro = node("p", view.t("Bringe die Jalousie in die Mittelstellung. Starte die Prüfung und betätige am Wandtaster Auf, Stopp, Ab und Stopp."));
  const steps = [ "Öffnen erkannt", "Stopp erkannt", "Schließen erkannt", "Stopp erkannt" ].map((key) => node("li", view.t(key)));
  const list = node("ol");
  list.append(...steps);
  const status = node("p", null, "status");
  status.setAttribute("role", "status");
  const start = view.button("Passive Prüfung starten", startCheck, true);
  const values = node("fieldset", null, "setup-times");
  values.append(node("legend", view.t("Laufzeiten von Endlage zu Endlage")),
    node("p", view.t("Fahre mit dem Wandtaster in beiden Richtungen von Endlage zu Endlage. Miss die Zeit oder trage bekannte Laufzeiten ein.")));
  if (cover.setup) values.append(node("p", view.t("Die bisherige Sicherheitsüberwachung bleibt aktiv. Übernimm keine Messung, wenn die Jalousie vor der Endlage anhält.")));

  const fields = {};
  for (const [direction, label, measureLabel] of [
    ["opening", "Öffnen (Sekunden)", "Öffnungsfahrt messen"],
    ["closing", "Schließen (Sekunden)", "Schließfahrt messen"],
  ]) {
    const field = view.field(label, "number", cover.setup?.[direction] ?? "", { min:0.1, max:600, step:0.1, required:true });
    fields[direction] = field.lastElementChild;
    const row = node("div");
    row.append(field, view.button(measureLabel, () => {
      if (lastState === "opening" || lastState === "closing") {
        status.textContent = view.t("Bitte warte, bis die Jalousie steht.");
        return;
      }
      measurement = { direction, started:null, ended:null };
      finish.disabled = true;
      status.textContent = view.t("Bereit. Starte jetzt die Fahrt mit dem Wandtaster.");
    }));
    values.append(row);
  }
  const finish = view.button("Endlage erreicht – Messung übernehmen", () => {
    if (measurement?.started == null) return;
    const elapsed = Math.round(((measurement.ended ?? performance.now()) - measurement.started) / 100) / 10;
    if (elapsed >= 0.1 && elapsed <= 600) {
      fields[measurement.direction].value = elapsed;
      status.textContent = view.t("Messwert übernommen. Prüfe, ob die Jalousie die Endlage erreicht hat.");
    } else status.textContent = view.t("Messung ungültig. Bitte erneut messen.");
    measurement = null;
    finish.disabled = true;
  });
  finish.disabled = true;
  const position = view.select([["", view.t("Bitte auswählen")], ["0", view.t("Geschlossen")], ["100", view.t("Geöffnet")]], "");
  const confirm = node("label", null, "setup-confirmation");
  const checkbox = Object.assign(node("input"), { type:"checkbox", required:true });
  confirm.append(checkbox, node("span", view.t("Ich bestätige die Laufzeiten und dass die Jalousie tatsächlich in der gewählten Endlage steht.")));
  values.append(finish, view.label("Bekannte Endlage", position), confirm);
  const submit = view.button("Speichern", () => {}, true);
  submit.type = "submit";
  const cancel = view.button("Abbrechen", () => dialog.close());
  const actions = node("div", null, "actions");
  actions.append(cancel, start, submit);
  form.append(heading);
  const hardware = coverHardware(view, cover);
  if (hardware) form.append(hardware);
  form.append(intro, list, values, actions, status);
  dialog.append(form);

  let unsubscribe;
  let generation = 0;
  let measurement = null;
  let lastState = "";
  let saving = false;
  const cleanup = () => {
    generation++;
    if (unsubscribe) Promise.resolve().then(unsubscribe).catch(() => {});
    unsubscribe = null;
  };
  view.coverSetupCleanup = cleanup;
  const setSteps = (count) => {
    steps.forEach((step, index) => step.toggleAttribute("data-observed", index < count));
    values.hidden = values.disabled = count !== steps.length;
    submit.hidden = submit.disabled = values.hidden;
  };
  setSteps(0);

  function observe(result) {
    const previousStep = !values.hidden;
    setSteps(result.steps ?? 0);
    if (result.expired) {
      cleanup();
      start.disabled = false;
      status.textContent = view.t("Die Prüfung ist abgelaufen. Bitte starte sie neu.");
      return;
    }
    lastState = result.state || "";
    if (!previousStep && !values.hidden) status.textContent = view.t("Prüfung bestanden. Du kannst die Laufzeiten erfassen.");
    if (!measurement) return;
    if (values.hidden || ["unknown", "unavailable"].includes(lastState)
        || (["opening", "closing"].includes(lastState) && lastState !== measurement.direction)) {
      measurement = null;
      finish.disabled = true;
      status.textContent = view.t("Messung ungültig. Bitte erneut messen.");
    } else if (lastState === measurement.direction) {
      measurement.started = performance.now();
      measurement.ended = null;
      finish.disabled = false;
      status.textContent = view.t("Fahrt erkannt. Bestätige erst an der tatsächlichen Endlage.");
    } else if (measurement.started != null) {
      measurement.ended ??= performance.now();
    }
  }

  async function startCheck() {
    cleanup();
    const run = generation;
    start.disabled = true;
    setSteps(0);
    status.textContent = view.t("Prüfung wird vorbereitet …");
    try {
      const connection = view.hass?.connection;
      const stop = await connection.subscribeMessage((event) => {
        if (dialog.open && generation === run) observe(event);
      }, { type:"theme_studio/cover/setup_check", entity_id:entityId });
      if (generation !== run || !dialog.open) {
        await stop();
        return;
      }
      unsubscribe = stop;
      if (values.hidden) status.textContent = view.t("Prüfung läuft. Bitte jetzt den Wandschalter betätigen.");
    } catch {
      if (generation !== run || !dialog.open) return;
      start.disabled = false;
      status.textContent = view.t("Prüfung nicht verfügbar. Prüfe Verbindung, Stopp-Funktion und ob die Jalousie steht.");
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (saving || values.disabled || !form.reportValidity() || !checkbox.checked) return;
    if (measurement || ["opening", "closing"].includes(lastState)) {
      status.textContent = view.t("Bitte warte, bis die Jalousie steht.");
      return;
    }
    saving = true;
    submit.disabled = cancel.disabled = true;
    try {
      await view.hass.callWS({
        type:"theme_studio/cover/setup_save",
        entity_id:entityId,
        opening_time:fields.opening.valueAsNumber, closing_time:fields.closing.valueAsNumber,
        position:Number(position.value),
      });
      dialog.close();
      view.message = view.t("Einlerndaten gespeichert.");
      await view.load();
      view.shadowRoot.querySelector(".planner-cover-setup h2")?.focus();
    } catch {
      status.textContent = view.t("Einlerndaten konnten nicht gespeichert werden. Prüfe die Endlage und den Verbindungsstatus.");
    } finally {
      saving = false;
      submit.disabled = values.disabled;
      cancel.disabled = false;
    }
  });
  dialog.addEventListener("cancel", (event) => { if (saving) event.preventDefault(); });
  dialog.addEventListener("close", () => {
    cleanup();
    if (view.coverSetupCleanup === cleanup) view.coverSetupCleanup = null;
    dialog.remove();
    opener.focus({ preventScroll:true });
  }, { once:true });
  view.shadowRoot.querySelector(".layout").append(dialog);
  dialog.showModal();
  start.focus();
}
