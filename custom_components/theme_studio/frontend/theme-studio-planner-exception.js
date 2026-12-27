import { node } from "./theme-studio-planner-overview.js?v=0.12.2-beta.1";

export function plannerException(view) {
  const panel = node("section", null, "panel planner-exception");
  const title = node("h2", view.t("Einmalige Ausnahme"));
  title.id = "planner-exception-title";
  panel.setAttribute("aria-labelledby", title.id);
  panel.append(title);

  const covers = Object.entries(view.data.covers)
    .filter(([id]) => view.inScope(id))
    .sort(([, a], [, b]) => a.name.localeCompare(b.name, view.lang));
  if (!covers.length) {
    panel.append(node("p", view.t("Keine geplante Fahrt.")));
    return panel;
  }

  const selected = view.filter || view.skipSelection || (covers.length === 1 ? covers[0][0] : "");
  const picker = view.select([["", view.t("Bitte auswählen")], ...covers.map(([id, cover]) => [id, cover.name])], selected);
  picker.required = false;
  const status = node("p");
  status.setAttribute("role", "status");
  const details = node("p");
  const action = view.button("Nächste Schließfahrt auslassen", apply, true);
  const format = (at) => view.date(at, {
    weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit",
  });
  let summary = null;
  let generation = 0;

  function display(result, message = "") {
    summary = result;
    status.textContent = message ? view.t(message) : result?.skipped
      ? `${view.t("Fahrt wird ausgelassen")}: ${format(result.skipped)}`
      : result?.next_closing ? "" : view.t("Keine geplante Schließfahrt.");
    const closing = result?.next_closing;
    details.hidden = !closing || Boolean(result.skipped);
    details.textContent = closing
      ? `${view.t("Nächste Schließfahrt")}: ${format(closing.at)} · ${view.positionLabel(closing.position)}` : "";
    action.hidden = !result?.can_skip || !(closing || result.skipped);
    action.disabled = action.hidden;
    action.textContent = view.t(result?.skipped ? "Auslassen widerrufen" : "Nächste Schließfahrt auslassen");
  }

  async function load() {
    const entity = picker.value;
    const request = ++generation;
    if (!entity) {
      display(null, "Bitte auswählen");
      return;
    }
    display(null, "Zeitplan wird geladen …");
    try {
      const result = await view.ws("get", { entity });
      if (request === generation) display(result);
    } catch {
      if (request === generation) display(null, "Zeitplan konnte nicht geladen werden.");
    }
  }

  async function apply() {
    const entity = picker.value;
    const at = summary?.skipped || summary?.next_closing?.at;
    if (!entity || !summary?.can_skip || !at || view.skipUpdating) return;
    const skip = !summary.skipped;
    view.skipUpdating = picker.disabled = action.disabled = true;
    try {
      const result = await view.ws("skip", { entity, at, skip, closing_only: true });
      display(result);
      if (panel.isConnected) await view.refreshAfterSkip(panel);
    } catch {
      display(summary, "Änderung nicht bestätigt. Bitte den Zeitplan erneut prüfen.");
    } finally {
      view.skipUpdating = picker.disabled = false;
    }
  }

  picker.addEventListener("change", () => {
    view.skipSelection = picker.value;
    load();
  });
  panel.append(view.label("Jalousie", picker), details, status, action);
  load();
  return panel;
}
