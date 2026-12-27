import { formatPlannedCoverPosition, ThemeStudioLocalizer, themeStudioLanguage } from "./theme-studio-locales.js?v=0.12.2-beta.1";
import { node, plannerInspector, plannerNavigation, plannerSidebar, plannerWeek } from "./theme-studio-planner-overview.js?v=0.12.2-beta.1";
import { plannerException } from "./theme-studio-planner-exception.js?v=0.12.2-beta.1";
import { plannerRooms, roomStyles } from "./theme-studio-planner-rooms.js?v=0.12.2-beta.1";
import { plannerCovers, coverSetupStyles } from "./theme-studio-planner-covers.js?v=0.12.2-beta.1";

const weekday = (lang, day, width = "short") =>
  new Intl.DateTimeFormat(lang, { weekday: width, timeZone: "UTC" })
    .format(new Date(Date.UTC(2024, 0, 1 + day)));

const styles = `
  :host{display:block;color:var(--primary-text-color);font:inherit}
  :host(.studio-planner-view){--planner-layout-padding:0}
  .layout{max-width:1540px;margin:auto;padding:var(--planner-layout-padding,clamp(12px,2vw,28px))}
  h2,h3,p{margin:0} h2{font-size:1.13rem}.planner-title{font-size:1.35rem}
  h3{font-size:.94rem} small,p{color:var(--secondary-text-color)}
  .top,.bar,.actions,.item,.chips{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .top,.bar,.item{justify-content:space-between}
  .top{margin-bottom:16px}.top p,.item small{margin-top:4px;display:block}
  .panel{padding:16px;margin-bottom:14px;border-radius:var(--ha-card-border-radius,14px);
    background:var(--ha-card-background,var(--card-background-color));
    border:1px solid var(--divider-color)}
  .planner-grid{display:grid;grid-template-columns:minmax(136px,.9fr) minmax(0,4.3fr) minmax(164px,1.1fr);
    gap:12px;align-items:start}
  .planner-grid:not(.with-inspector){grid-template-columns:minmax(136px,.9fr) minmax(0,5.4fr)}
  .planner-sidebar{padding:10px;min-width:0}
  .planner-sidebar button{width:100%;text-align:start;overflow-wrap:anywhere;background:transparent}
  .planner-views{display:grid;gap:4px}
  .planner-grid button[aria-pressed=true]{border-color:var(--primary-color);
    background:color-mix(in srgb,var(--primary-color) 13%,var(--card-background-color))}
  .planner-content,.planner-inspector{min-width:0}
  .planner-inspector .panel{display:grid;gap:10px;overflow-wrap:anywhere}
  .selected-rule-metrics{display:grid;gap:6px;margin:0;padding-block:8px;
    border-top:1px solid var(--divider-color)}
  .selected-rule-metrics>div{display:flex;flex-wrap:wrap;justify-content:space-between;
    gap:4px 6px;align-items:baseline}
  .selected-rule-metrics dt{color:var(--secondary-text-color)}
  .selected-rule-metrics dd{margin:0;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
  .planner-exception p:empty{display:none}
  .next{background:color-mix(in srgb,var(--primary-color) 8%,var(--card-background-color))}
  .next-body{display:grid;grid-template-columns:38px minmax(0,1fr);align-items:center;gap:10px}
  .next-time{font-size:1.25rem;line-height:1.25;font-variant-numeric:tabular-nums}
  .mode-icon{display:grid;place-items:center;width:1.35rem;height:1.35rem;
    color:var(--primary-color);font-size:1.08rem}
  .next .mode-icon{width:38px;height:38px;border-radius:10px;font-size:1.45rem;
    background:color-mix(in srgb,var(--primary-color) 15%,var(--card-background-color))}
  button,input,select{font:inherit;color:inherit;min-height:40px;border-radius:8px;
    border:1px solid var(--divider-color);background:var(--secondary-background-color);
    box-sizing:border-box;padding:7px 11px;max-width:100%}
  button{cursor:pointer} button:disabled{cursor:default;opacity:.55}
  .primary{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:transparent}
  button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}
  .status{margin:0 0 12px}.status:empty{display:none}
  [data-conflict]{color:var(--primary-text-color);border-inline-start:3px solid var(--warning-color,var(--primary-color));
    padding-inline-start:8px;overflow-wrap:anywhere}
  .calendar{padding:12px}
  .calendar-title>span{color:var(--secondary-text-color);margin-inline-start:auto}
  .week-actions{display:flex;gap:4px}.week-actions button{width:36px;padding:0;font-size:1.2rem}
  .week{display:grid;grid-template-columns:minmax(5.5rem,10%) repeat(7,minmax(0,1fr));
    grid-template-rows:minmax(34px,auto) repeat(var(--planner-band-count),minmax(44px,auto))}
  .time-ruler,.day{display:grid;grid-row:1/-1;grid-template-rows:subgrid;min-width:0}
  .time-period{display:flex;flex-direction:column;gap:2px;padding:6px 4px 6px 0;
    border-top:1px solid var(--divider-color);font-size:.74rem;overflow-wrap:anywhere}
  .time-range{color:var(--secondary-text-color);font-variant-numeric:tabular-nums}
  .day{border-inline-start:1px solid var(--divider-color)}
  .day h3{padding:6px 4px;text-align:center}
  .day h3[aria-current=date]{color:var(--primary-text-color);
    background:color-mix(in srgb,var(--primary-color) 12%,var(--card-background-color))}
  .time-band{display:flex;flex-direction:column;gap:4px;padding:4px;border-top:1px solid var(--divider-color);min-width:0}
  .time-band:nth-of-type(even){background:var(--secondary-background-color)}
  .slot{display:grid;width:100%;grid-template-columns:auto minmax(0,1fr);align-items:start;
    text-align:start;gap:4px;padding:6px;border:0;
    background:color-mix(in srgb,var(--primary-color) 9%,var(--card-background-color))}
  .slot[data-solar]{background:color-mix(in srgb,var(--warning-color,#ad7800) 12%,var(--card-background-color))}
  .slot[data-solar] .mode-icon{color:var(--warning-color,#ad7800)}
  .slot[data-room-color]{border-inline-start:4px solid var(--planner-room-color)}
  .slot[data-inactive]{background:var(--card-background-color);
    outline:1px dashed var(--divider-color);outline-offset:-1px}
  .slot[data-inactive]:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}
  .slot .slot-status{font-weight:600;color:var(--primary-text-color)}
  .slot[data-warning]{box-shadow:inset 0 0 0 1px var(--warning-color,var(--divider-color))}
  .slot-copy{display:grid;gap:2px;overflow-wrap:anywhere;font-size:.78rem}
  .slot b{font-variant-numeric:tabular-nums;font-size:.88rem}
  .slot-target{font-weight:600;color:var(--primary-text-color)}
  .slot-rule-name{color:var(--secondary-text-color)}
  .slot small{font-size:.72rem}
  .mobile-nav,.day-strip,.mobile-day-label{display:none}
  .room-hint{grid-column:1/-1;overflow-wrap:anywhere}
  .item{padding:9px 0;border-top:1px solid var(--divider-color);overflow-wrap:anywhere}
  .bar{margin-bottom:9px}.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .field{display:grid;gap:4px;margin:6px 0;min-width:0}
  fieldset{min-width:0;border:1px solid var(--divider-color);border-radius:10px;margin:10px 0;padding:10px}
  .chips label{display:inline-flex;align-items:center;gap:4px;padding:0 6px;min-height:44px;overflow-wrap:anywhere}
  input[type=checkbox]{width:17px;min-height:0;height:17px;accent-color:var(--primary-color)}
  .form-actions{margin-top:12px}.empty{padding:10px 0}
  .rule-dialog{color:var(--primary-text-color);background:var(--card-background-color);
    border:1px solid var(--divider-color);border-radius:var(--ha-card-border-radius,14px);
    box-sizing:border-box;padding:0;width:min(620px,calc(100% - 24px));max-height:calc(100% - 24px)}
  .rule-dialog::backdrop{background:rgba(0,0,0,.55)}
  .rule-dialog form.panel{margin:0;border:0;padding:clamp(14px,3vw,26px)}
  .delete-dialog{width:min(420px,calc(100% - 24px));
    --delete-accent:var(--error-color,#db424f);--delete-surface:var(--card-background-color,Canvas)}
  .delete-dialog form{display:grid;gap:16px}
  .delete-heading{display:flex;align-items:center;gap:12px}
  .delete-mark{display:grid;place-items:center;flex:0 0 36px;block-size:36px;border-radius:10px;
    background:color-mix(in srgb,var(--delete-accent) 15%,var(--delete-surface));
    color:color-mix(in srgb,var(--delete-accent) 62%,var(--primary-text-color));font-weight:700}
  .delete-summary{display:grid;gap:4px;min-width:0;padding:12px;border:1px solid var(--divider-color);
    border-radius:10px;background:var(--secondary-background-color);overflow-wrap:anywhere}
  .delete-summary time,.delete-summary small{font-size:.88rem;color:var(--secondary-text-color)}
  .delete-summary time{font-variant-numeric:tabular-nums}
  .delete-actions{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px;
    padding-block-start:12px;border-block-start:1px solid var(--divider-color)}
  .delete-actions button{min-height:44px;overflow-wrap:anywhere}
  .delete-actions .delete-danger{font-weight:600;
    color:color-mix(in srgb,var(--delete-accent) 62%,var(--primary-text-color));
    border-color:color-mix(in srgb,var(--delete-accent) 48%,var(--divider-color));
    background:color-mix(in srgb,var(--delete-accent) 12%,var(--delete-surface))}
  .delete-actions .delete-danger:hover:not(:disabled){
    background:color-mix(in srgb,var(--delete-accent) 20%,var(--delete-surface))}
  .delete-dialog .delete-status{font-size:.88rem;overflow-wrap:anywhere}
  .delete-status:empty{display:none}
  @media(max-width:440px){
    .delete-actions button{flex:1 1 auto}
    .delete-dialog[data-series] .delete-actions button{flex-basis:100%}
  }
  .wizard-progress{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;
    margin:16px 0 12px;padding:0;list-style:none;font-size:.85rem}
  .wizard-progress li{padding:5px 0;border-bottom:2px solid var(--divider-color);overflow-wrap:anywhere;
    color:var(--secondary-text-color)}
  .wizard-progress [aria-current=step]{border-color:var(--primary-color);font-weight:600;color:var(--primary-text-color)}
  .wizard-page{min-width:0}.wizard-page fieldset{grid-column:1/-1}
  [hidden]{display:none!important}
  @media(min-width:901px) and (max-width:1140px){
    .slot{grid-template-columns:minmax(0,1fr)}.slot .mode-icon{display:none}
  }
  @media(max-width:900px){
    .layout{
      --dock-safe-bottom:env(safe-area-inset-bottom,0px);
      --dock-height:calc(5rem + var(--dock-safe-bottom));
    }
    .layout:has(>.mobile-nav){padding-block-end:calc(var(--dock-height) + 12px)}
    .layout :is(button,input,select,[tabindex]){scroll-margin-block-end:calc(var(--dock-height) + 8px)}
    .planner-grid,.planner-grid:not(.with-inspector){grid-template-columns:minmax(0,1fr)}
    .planner-sidebar,.time-ruler,.desktop-day-label,.day[data-selected=false]{display:none}
    .planner-inspector{grid-row:1}.planner-inspector .selected-rule:not([data-active]){display:none}
    .week{display:block}.day[data-selected=true]{display:block;border:0}
    .day h3{text-align:start;padding:10px 2px 4px}
    .time-band,.time-band:nth-of-type(even){padding:0;border:0;background:transparent}.time-band:empty{display:none}
    .slot{margin-top:8px;padding:12px;gap:10px}
    .slot-copy,.slot small{font-size:.88rem}.slot b{font-size:1rem}
    .desktop-slot-position{display:none}
    .day-strip{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
    .day-strip button{padding:3px 1px;font-size:.8rem;min-width:0}
    .day-strip small,.mobile-day-label{display:block}
    .mobile-nav{
      position:fixed;inset-inline:0;inset-block-end:0;z-index:4;
      display:flex;align-items:stretch;gap:6px;box-sizing:border-box;
      block-size:var(--dock-height);margin:0;border-radius:0;border-width:1px 0 0;
      padding-block:8px calc(8px + var(--dock-safe-bottom));
      padding-inline:max(12px,env(safe-area-inset-left,0px)) max(12px,env(safe-area-inset-right,0px));
      background:linear-gradient(var(--card-background-color,Canvas),var(--card-background-color,Canvas)),Canvas;
    }
    .mobile-nav button{flex:1;display:grid;place-items:center;align-content:center;min-width:0;
      gap:3px;padding-inline:3px;overflow-wrap:anywhere}
    .mobile-nav button[aria-pressed=true]{border-color:var(--primary-color);
      background:color-mix(in srgb,var(--primary-color) 13%,var(--card-background-color))}
    .view-icon{font-size:1.1rem;line-height:1}
    .actions{gap:6px}button,select{min-height:44px}
  }
  @media(max-width:520px){.form-grid{grid-template-columns:minmax(0,1fr)}}
`;

class ThemeStudioPlanner extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.filter = "";
    this.scope = { kind: "", id: "" };
    this.page = "week";
    this.weekOffset = 0;
    this.selectedDay = null;
    this.message = "";
  }

  open(hass, filter = "") {
    this.hass = hass;
    this.filter = filter;
    this.lang = themeStudioLanguage(hass);
    this.localizer = new ThemeStudioLocalizer(this.lang);
    this.load();
  }

  disconnectedCallback() {
    this.coverSetupCleanup?.();
  }

  t(text) { return this.localizer.translate(text); }
  positionLabel(position) { return formatPlannedCoverPosition(position, (text) => this.t(text)); }
  ws(command, extra = {}) { return this.hass.callWS({ type: `theme_studio/planner/${command}`, ...extra }); }
  button(text, action, primary = false) {
    const b = node("button", this.t(text), primary ? "primary" : "");
    b.type = "button";
    b.addEventListener("click", action);
    return b;
  }

  async load() {
    this.data = null;
    this.render("Zeitplan wird geladen …");
    try {
      this.data = await this.ws("get");
      this.render();
    } catch {
      this.render("Zeitplan konnte nicht geladen werden.", true);
    }
  }

  async refreshAfterSkip(panel) {
    const current = this.data;
    try {
      const updated = await this.ws("get");
      if (this.data !== current || !panel.isConnected || this.shadowRoot.querySelector("dialog[open]")) return;
      const focused = panel.contains(this.shadowRoot.activeElement);
      this.data = updated;
      this.render();
      if (focused) this.shadowRoot.querySelector(".planner-exception select")?.focus({ preventScroll: true });
    } catch {
      // The exception was acknowledged; the calendar can be refreshed separately.
      const status = this.shadowRoot.querySelector(".status");
      if (panel.isConnected && status) status.textContent = this.t("Zeitplan konnte nicht geladen werden.");
    }
  }

  async save(plan, form, focus = ".planner-title") {
    if (this.saving) return;
    this.saving = true;
    const status = form.querySelector(":scope > [role=status]") || form.appendChild(node("p"));
    status.setAttribute("role", "status");
    delete status.dataset.conflict;
    status.textContent = this.t("Zeitplan wird gespeichert …");
    const controls = [...form.querySelectorAll("button")].filter((button) => !button.disabled);
    controls.forEach((button) => { button.disabled = true; });
    try {
      await this.ws("save", { plan, revision: this.data.revision });
      this.message = this.t("Zeitplan gespeichert.");
      await this.load();
      this.shadowRoot.querySelector(focus)?.focus({ preventScroll: true });
    } catch (error) {
      const conflict = error?.code === "planner_conflict" ? error.conflict : null;
      if (conflict?.rules?.length) {
        const time = this.date(conflict.at, { weekday: "short", day: "numeric",
          month: "short", hour: "2-digit", minute: "2-digit" });
        const rules = conflict.rules.map(({ name, position }) => `${name}: ${this.positionLabel(position)}`);
        status.dataset.conflict = "";
        status.textContent = `${this.t("Zeitplan-Konflikt: Änderung nicht gespeichert.")} ${conflict.cover} · ${time} — ${rules.join("; ")}`;
      } else if (error?.code === "save_failed") {
        status.textContent = this.t("Speichern nicht bestätigt. Der bisherige Zeitplan bleibt aktiv.");
      } else {
        status.textContent = this.t("Speichern fehlgeschlagen. Bei Änderungen auf einem anderen Gerät bitte neu laden.");
      }
      controls.forEach((button) => { button.disabled = false; });
    } finally {
      this.saving = false;
    }
  }

  matches(rule) {
    if (!this.filter && !this.scope.id) return true;
    if (!this.filter && rule.kind === this.scope.kind && rule.target === this.scope.id) return true;
    return this.targets(rule.kind, rule.target).some((id) => this.inScope(id));
  }

  targets(kind, id) {
    if (kind === "entity") return [id];
    if (kind === "group") return this.data.groups.find((g) => g.id === id)?.members || [];
    return Object.keys(this.data.covers).filter((key) => this.data.covers[key].classified && this.data.covers[key].area === id);
  }

  inScope(id) {
    if (this.filter) return id === this.filter;
    if (this.scope.kind === "area") return this.data.covers[id]?.area === this.scope.id;
    return true;
  }

  roomOptions() {
    return Object.entries(this.data.areas).sort((a, b) => a[1].localeCompare(b[1], this.lang));
  }

  roomColor(id) {
    const color = this.data.room_colors?.[id];
    return typeof color === "string" && color.length === 7 && /^#[0-9a-f]{6}$/i.test(color) ? color : "";
  }

  ruleRoomColor(rule) {
    if (!rule) return "";
    if (rule.kind === "area") return this.roomColor(rule.target);
    const rooms = new Set(this.targets(rule.kind, rule.target).map((id) => this.data.covers[id]?.area));
    if (rooms.size !== 1) return "";
    const [room] = rooms;
    return room ? this.roomColor(room) : "";
  }

  roomSummary(id) {
    const names = this.targets("area", id).map((key) => this.data.covers[key].name);
    if (!names.length) {
      return this.t("Diesem Home-Assistant-Bereich sind keine für Raumregeln geeigneten Jalousien zugeordnet.");
    }
    return `${this.t("Jalousien")}: ${new Intl.ListFormat(this.lang).format(names)}`;
  }

  rerenderAndFocus(selector) {
    this.render();
    [...this.shadowRoot.querySelectorAll(selector)].find((element) => element.getClientRects().length)?.focus();
  }

  changeView(page) {
    this.scope = { kind: "", id: "" };
    this.selectedOccurrence = null;
    this.page = page;
    this.rerenderAndFocus(`[data-page="${page}"]`);
  }

  showRoomWeek(id) {
    this.filter = "";
    this.scope = { kind: id ? "area" : "", id };
    this.page = "week";
    this.selectedOccurrence = null;
    this.rerenderAndFocus(".calendar h2");
  }

  showRoomRules(id) {
    this.filter = "";
    this.scope = { kind: id ? "area" : "", id };
    this.page = "rules";
    this.rerenderAndFocus(".planner-rules h2");
  }

  changeWeek(delta) {
    this.weekOffset = Math.max(0, Math.min(1, this.weekOffset + delta));
    this.selectedDay = null;
    this.selectedOccurrence = null;
    this.rerenderAndFocus(".week-actions button:not(:disabled)");
  }

  changeDay(index) {
    this.selectedDay = index;
    this.selectedOccurrence = null;
    this.rerenderAndFocus(".day-strip [aria-pressed=true]");
  }

  isSelectedOccurrence({ id, at }) {
    return this.selectedOccurrence?.id === id && this.selectedOccurrence?.at === at;
  }

  selectOccurrence({ id, at }) {
    this.selectedOccurrence = { id, at };
    this.rerenderAndFocus(".selected-rule h2");
  }

  confirmRuleDeletion(rule, occurrence) {
    if (this.saving) return;
    const opener = this.shadowRoot.activeElement;
    const dialog = node("dialog", null, "rule-dialog delete-dialog");
    if (!rule.once_date) dialog.dataset.series = "";
    const heading = node("h2", this.t("Fahrt löschen?"));
    heading.id = "planner-delete-title";
    const header = node("header", null, "delete-heading");
    const mark = node("span", "!", "delete-mark");
    mark.setAttribute("aria-hidden", "true");
    header.append(mark, heading);
    dialog.setAttribute("aria-labelledby", heading.id);
    const form = node("form", null, "panel");
    const actions = node("div", null, "delete-actions");
    const cancel = this.button("Abbrechen", () => dialog.close());
    actions.append(cancel);
    const focus = this.page === "week" ? ".calendar h2" : ".planner-title";
    const summary = node("div", null, "delete-summary");
    summary.id = "planner-delete-summary";
    summary.append(node("strong", rule.name), node("small", this.targetName(rule)));
    if (occurrence) {
      const when = node("time", this.date(occurrence.at, { dateStyle: "medium", timeStyle: "short" }));
      when.dateTime = occurrence.at;
      summary.append(when);
    }
    dialog.setAttribute("aria-describedby", summary.id);
    form.append(header, summary);
    if (!rule.once_date && occurrence) {
      actions.append(this.button("Nur diese Fahrt löschen", () => {
        // Preview timestamps are ISO strings in Home Assistant's local time zone.
        const localDate = occurrence.at.slice(0, 10);
        const rules = this.data.rules.map((item) => item.id !== rule.id ? item : {
          ...item, excluded_dates: [...new Set([...(item.excluded_dates || []), localDate])].sort(),
        });
        this.save(this.planWith("rules", rules), form, focus);
      }));
    } else if (!rule.once_date) {
      form.append(node("p", this.t("Wähle im Wochenplan eine Fahrt, um nur diese zu löschen.")));
      actions.append(this.button("Zum Wochenplan", () => this.changeView("week")));
    }
    const remove = this.button(rule.once_date ? "Fahrt löschen" : "Ganze Regel löschen", () => {
      const rules = this.data.rules.filter((item) => item.id !== rule.id);
      this.save(this.planWith("rules", rules), form, focus);
    });
    remove.classList.add("delete-danger");
    actions.append(remove);
    const status = node("p", null, "delete-status");
    status.setAttribute("role", "status");
    form.append(actions, status);
    dialog.append(form);
    dialog.addEventListener("cancel", (event) => { if (this.saving) event.preventDefault(); });
    dialog.addEventListener("close", () => { dialog.remove(); opener?.focus(); }, { once: true });
    this.shadowRoot.querySelector(".layout").append(dialog);
    dialog.showModal();
    cancel.focus();
  }

  targetName(rule) {
    if (rule.kind === "entity") return this.data.covers[rule.target]?.name || rule.target;
    if (rule.kind === "area") return this.data.areas[rule.target] || rule.target;
    return this.data.groups.find((g) => g.id === rule.target)?.name || rule.target;
  }

  date(at, options) {
    return new Intl.DateTimeFormat(this.lang, { timeZone: this.data.time_zone, ...options })
      .format(new Date(at));
  }

  render(message = "", failed = false) {
    const layout = node("div", null, "layout");
    const title = node("h2", this.t("Jalousie-Planer"), "planner-title");
    title.tabIndex = -1;
    const intro = node("div");
    intro.append(title, node("p", this.t("Zeitpläne für Jalousien, Räume und Gruppen")));
    const top = node("header", null, "top");
    top.append(intro);
    const status = node("p", message ? this.t(message) : this.message, "status");
    status.setAttribute("role", "status");
    const editor = node("div");
    editor.id = "planner-editor";
    const mobile = plannerNavigation(this, true);
    mobile.classList.add("panel");
    layout.append(top, status, editor);
    this.shadowRoot.replaceChildren(node("style", styles + roomStyles + coverSetupStyles), layout);
    if (!this.data) {
      if (failed) top.append(this.button("Neu laden", () => this.load()));
      mobile.querySelectorAll("button").forEach((button) => { button.disabled = true; });
      layout.append(mobile);
      return;
    }
    const actions = node("div", null, "actions");
    actions.append(this.button("Neu laden", () => this.load()));
    actions.append(this.button("Neue Regel", () => this.editRule(), true));
    top.append(actions);
    if (this.filter && ["week", "rules"].includes(this.page)) {
      const filter = node("div", null, "panel bar");
      filter.append(node("strong", this.data.covers[this.filter]?.name || this.filter),
        this.button("Alle Jalousien", () => { this.filter = ""; this.render(); }));
      layout.append(filter);
    }
    const grid = node("div", null, "planner-grid");
    const content = node("div", null, "planner-content");
    grid.append(plannerSidebar(this), content);
    if (this.page === "rooms") content.append(plannerRooms(this));
    else if (this.page === "covers") content.append(plannerCovers(this));
    else if (this.page === "groups") content.append(this.groupList());
    else {
      const rules = this.data.rules.filter((rule) => this.matches(rule));
      if (this.page === "rules") content.append(this.ruleList(rules));
      else this.renderWeek(grid, content, rules);
    }
    layout.append(grid, mobile);
  }

  renderWeek(grid, content, rules) {
    const ids = new Set(rules.map((rule) => rule.id));
    const inView = (entry) => ids.has(entry.id)
      && ((!this.scope.id && !this.filter) || entry.eligible?.some((id) => this.inScope(id)));
    const preview = this.data.preview.filter(inView);
    const entries = [...(this.data.calendar_preview || this.data.preview).filter(inView),
      ...(this.data.inactive_preview || []).filter(inView)]
      .sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
    if (this.scope.kind === "area") {
      const filter = node("div", null, "panel");
      const bar = node("div", null, "bar");
      bar.append(node("strong", this.data.areas[this.scope.id]),
        this.button("Alle Jalousien", () => this.showRoomWeek("")));
      filter.append(bar, node("p", this.roomSummary(this.scope.id)));
      content.append(filter);
    }
    const calendar = plannerWeek(this, entries, rules);
    calendar.querySelector("h2").tabIndex = -1;
    content.append(calendar);
    const inspector = plannerInspector(this, preview, rules, entries);
    inspector.append(plannerException(this));
    grid.classList.add("with-inspector");
    grid.append(inspector);
  }

  planWith(key, records) {
    return { rules: this.data.rules, groups: this.data.groups,
      room_colors: this.data.room_colors || {}, [key]: records };
  }

  ruleList(rules) {
    const panel = node("section", null, "panel planner-rules");
    const area = this.scope.kind === "area" ? this.scope.id : "";
    const header = node("div", null, "bar");
    const title = this.t("Regeln");
    const heading = node("h2", area ? `${title}: ${this.data.areas[area] || area}` : title);
    heading.tabIndex = -1;
    header.append(heading);
    if (area) header.append(this.button("Alle Regeln", () => this.showRoomRules("")));
    else header.append(node("small", this.t("Neue Regeln sind nach dem Speichern aktiv.")));
    panel.append(header);
    if (area) panel.append(node("p", this.roomSummary(area), "empty"));
    if (!rules.length) panel.append(node("p", this.t("Noch keine Regeln für diese Auswahl."), "empty"));
    for (const rule of rules) {
      const ruleTime = rule.mode === "clock" ? rule.time
        : `${this.t(rule.mode === "sunrise" ? "Sonnenaufgang" : "Sonnenuntergang")} ${rule.offset > 0 ? "+" : ""}${rule.offset} min`;
      const repeat = rule.once_date
        ? `${this.t("Einmalig")} · ${this.date(`${rule.once_date}T00:00:00Z`, { dateStyle: "medium", timeZone: "UTC" })}`
        : [...new Set(rule.days)].sort().map((day) => weekday(this.lang, day)).join(" · ");
      const description = `${this.targetName(rule)} · ${repeat} · ${ruleTime} · ${this.positionLabel(rule.position)}`;
      const row = this.item(rule.name, description);
      const toggle = this.button(rule.enabled ? "Deaktivieren" : "Aktivieren", () => this.save(
        this.planWith("rules", this.data.rules.map((r) => r.id === rule.id ? { ...r, enabled: !r.enabled } : r)), row));
      row.lastElementChild.append(toggle, this.button("Bearbeiten", () => this.editRule(rule)));
      panel.append(row);
    }
    return panel;
  }

  item(name, description) {
    const row = node("article", null, "item");
    const label = node("div");
    label.append(node("strong", name), node("small", description));
    row.append(label, node("div", null, "actions"));
    return row;
  }

  groupList() {
    const panel = node("section", null, "panel");
    const bar = node("div", null, "bar");
    bar.append(node("h2", this.t("Eigene Gruppen")), this.button("Neue Gruppe", () => this.editGroup()));
    panel.append(bar);
    for (const group of this.data.groups) {
      const row = this.item(group.name, group.members.map((id) => this.data.covers[id]?.name || id).join(" · "));
      row.lastElementChild.append(this.button("Bearbeiten", () => this.editGroup(group)));
      panel.append(row);
    }
    return panel;
  }

  field(label, type, value, props = {}) {
    const input = Object.assign(node("input"), { type, value, ...props });
    return this.label(label, input);
  }

  label(label, input) {
    const wrapper = node("label", null, "field");
    wrapper.append(node("span", this.t(label)), input);
    input.setAttribute("aria-label", this.t(label));
    return wrapper;
  }

  select(options, selected) {
    const select = node("select");
    for (const [value, text] of options) select.add(new Option(text, value));
    if (options.some(([value]) => selected === value)) select.value = selected;
    select.required = true;
    return select;
  }

  form(title, record, key, collect, modal = false, occurrence = null) {
    const form = node("form", null, "panel");
    const opener = this.shadowRoot.activeElement;
    const dialog = modal ? node("dialog", null, "rule-dialog") : null;
    const name = this.field("Name", "text", record?.name || "", { required: true, maxLength: 80 });
    const body = node("div", null, "form-grid");
    const actions = node("div", null, "actions form-actions");
    const submit = this.button(key === "rules" && !record ? "Speichern und aktivieren" : "Speichern", () => {}, true);
    submit.type = "submit";
    const cancel = () => {
      if (dialog) dialog.close();
      else { form.remove(); opener?.focus(); }
    };
    actions.append(submit, this.button("Abbrechen", cancel));
    if (record) actions.append(this.button("Löschen", () => {
      if (key === "rules") {
        this.confirmRuleDeletion(record, occurrence);
        return;
      }
      if (this.data.rules.some((r) => r.kind === "group" && r.target === record.id)) {
        status.textContent = this.t("Diese Gruppe wird noch von Regeln verwendet.");
        return;
      }
      this.save(this.planWith(key, this.data[key].filter((item) => item.id !== record.id)), form);
    }));
    const status = node("p", null, "status");
    status.setAttribute("role", "status");
    const heading = node("h2", this.t(title));
    heading.id = "planner-form-title";
    form.append(heading, name, body, actions, status);
    const editor = this.shadowRoot.getElementById("planner-editor");
    if (dialog) {
      dialog.setAttribute("aria-labelledby", heading.id);
      dialog.addEventListener("close", () => { dialog.remove(); opener?.focus(); }, { once: true });
      dialog.append(form);
      editor.replaceChildren(dialog);
      dialog.showModal();
    } else editor.replaceChildren(form);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const values = collect();
      const label = name.lastElementChild.value.trim();
      if (!values || !label) {
        status.textContent = this.t("Bitte alle Pflichtfelder ausfüllen.");
        return;
      }
      const id = record?.id || globalThis.crypto.randomUUID?.().replaceAll("-", "") ||
        Array.from(globalThis.crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(16)).join("_");
      const next = { id, name: label, ...values };
      this.save(this.planWith(key, record
        ? this.data[key].map((item) => item.id === id ? next : item)
        : [...this.data[key], next]), form);
    });
    name.lastElementChild.focus();
    return body;
  }

  checks(legend, choices, selected) {
    const fieldset = node("fieldset");
    const labels = node("div", null, "chips");
    fieldset.append(node("legend", this.t(legend)), labels);
    for (const [value, text] of choices) {
      const label = node("label");
      const input = Object.assign(node("input"), { type: "checkbox", value, checked: selected.includes(value) });
      input.setAttribute("aria-label", text);
      label.append(input, node("span", text));
      labels.append(label);
    }
    return fieldset;
  }

  checked(fieldset) { return [...fieldset.querySelectorAll("input:checked")].map((input) => input.value); }

  buildRuleSteps(form, body, steps) {
    const name = form.querySelector(".field");
    const footer = form.querySelector(".form-actions");
    const submit = footer.querySelector("[type=submit]");
    const progress = node("ol", null, "wizard-progress");
    const previous = this.button("Zurück", () => show(step - 1));
    const next = this.button("Weiter", advance, true);
    const status = form.querySelector("[role=status]");
    const pages = steps.map(([title, fields], index) => {
      const page = node("div", null, "wizard-page form-grid");
      const label = node("li", `${index + 1}. ${this.t(title)}`);
      progress.append(label);
      page.append(...(index === 0 ? [name, ...fields] : fields));
      body.before(page);
      return { page, label };
    });
    let step = 0;
    pages[0].page.before(progress);
    body.remove();
    footer.prepend(previous, next);
    function show(index) {
      step = index;
      status.textContent = "";
      pages.forEach(({ page, label }, i) => {
        page.hidden = i !== step;
        if (i === step) label.setAttribute("aria-current", "step");
        else label.removeAttribute("aria-current");
      });
      previous.hidden = step === 0;
      next.hidden = step === pages.length - 1;
      submit.hidden = !next.hidden;
      pages[step].page.querySelector("input:not(:disabled),select")?.focus();
    }
    const t = (value) => this.t(value);
    function advance() {
      if (step >= pages.length - 1) return;
      for (const control of pages[step].page.querySelectorAll("input,select")) {
        if (!control.reportValidity()) return;
      }
      const weekdayFields = pages[step].page.querySelector("fieldset:not(:disabled)");
      if ((step === 0 && !name.lastElementChild.value.trim())
          || (step === 1 && weekdayFields && !weekdayFields.querySelector("input:checked"))) {
        status.textContent = t("Bitte alle Pflichtfelder ausfüllen.");
        return;
      }
      show(step + 1);
    }
    form.addEventListener("submit", (event) => {
      if (step === pages.length - 1) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      advance();
    }, { capture: true });
    show(0);
  }

  editRule(rule, occurrence = null) {
    const kinds = this.select([
      ["entity", this.t("Jalousie")], ["area", this.t("Raum")], ["group", this.t("Gruppe")],
    ], rule?.kind || this.scope.kind);
    const targets = this.label("Auswahl", node("select"));
    const roomHint = node("p", null, "room-hint");
    roomHint.setAttribute("role", "status");
    const syncRoomHint = () => {
      const area = kinds.value === "area" ? targets.lastElementChild.value : "";
      roomHint.hidden = !area;
      roomHint.textContent = area ? this.roomSummary(area) : "";
    };
    const updateTargets = (selected) => {
      const byKind = {
        entity: Object.entries(this.data.covers).map(([id, info]) => [id, info.name]),
        area: this.roomOptions(),
        group: this.data.groups.map((g) => [g.id, g.name]),
      };
      const options = byKind[kinds.value].sort((a, b) => a[1].localeCompare(b[1], this.lang));
      if (rule?.kind === kinds.value && !options.some(([id]) => id === rule.target)) options.push([rule.target, rule.target]);
      const select = targets.lastElementChild;
      select.replaceChildren();
      for (const [value, text] of [["", this.t("Bitte auswählen")], ...options]) {
        select.add(new Option(text, value));
      }
      select.required = true;
      select.value = options.some(([value]) => value === selected) ? selected : "";
      syncRoomHint();
    };
    updateTargets(rule?.target || this.filter || this.scope.id);
    kinds.addEventListener("change", () => updateTargets(""));
    targets.lastElementChild.addEventListener("change", syncRoomHint);
    const mode = this.select([["clock", this.t("Uhrzeit")], ["sunrise", this.t("Sonnenaufgang")],
      ["sunset", this.t("Sonnenuntergang")]], rule?.mode);
    const time = this.field("Uhrzeit", "time", rule?.time || "07:30", { required: true });
    const offset = this.field("Verschiebung in Minuten (− früher, + später)", "number", rule?.offset ?? 0,
      { min: -180, max: 180, required: true });
    const targetPosition = rule?.position ?? 100;
    const preset = this.select([
      ["100", this.positionLabel(100)],
      ["0", this.positionLabel(0)],
      ["partial", this.t("Teilöffnung")],
    ], targetPosition === 0 || targetPosition === 100 ? String(targetPosition) : "partial");
    const position = this.field("Öffnungsgrad (1–99 %)", "number",
      targetPosition > 0 && targetPosition < 100 ? targetPosition : 50,
      { min: 1, max: 99, step: 1, required: true });
    const positionInput = position.lastElementChild;
    const updatePosition = () => {
      position.hidden = positionInput.disabled = preset.value !== "partial";
    };
    preset.addEventListener("change", updatePosition);
    updatePosition();
    const recurrence = this.select([["weekly", this.t("Wöchentlich")], ["once", this.t("Einmalig")]],
      rule?.once_date ? "once" : "weekly");
    const dateField = this.field("Datum", "date", rule?.once_date || "", { required: true });
    const dateHint = node("p", this.t("Das Datum bezieht sich auf den Sonnenaufgang oder Sonnenuntergang vor der Verschiebung."), "room-hint");
    const days = this.checks("Wochentage", Array.from({ length: 7 }, (_, day) =>
      [String(day), weekday(this.lang, day, "long")]), (rule?.days?.length ? rule.days : [0, 1, 2, 3, 4]).map(String));
    const updateMode = () => {
      time.hidden = mode.value !== "clock";
      offset.hidden = !time.hidden;
      time.lastElementChild.disabled = time.hidden;
      offset.lastElementChild.disabled = offset.hidden;
      const once = recurrence.value === "once";
      days.hidden = days.disabled = once;
      dateField.hidden = dateField.lastElementChild.disabled = !once;
      dateHint.hidden = !once || mode.value === "clock";
    };
    mode.addEventListener("change", updateMode);
    recurrence.addEventListener("change", updateMode);
    const body = this.form(rule ? "Regel bearbeiten" : "Neue Regel", rule, "rules", () => {
      const once = recurrence.value === "once";
      const selected = once ? [] : this.checked(days).map(Number);
      const target = targets.lastElementChild.value;
      const date = dateField.lastElementChild.value;
      if (!target || (once ? !date : !selected.length)) return null;
      const repeat = once ? { once_date: date } : {};
      if (!once && rule?.excluded_dates) repeat.excluded_dates = rule.excluded_dates;
      return { kind: kinds.value, target, mode: mode.value, time: time.lastElementChild.value || "07:30",
        offset: Number(offset.lastElementChild.value), days: selected,
        ...repeat,
        position: preset.value === "partial" ? positionInput.valueAsNumber : Number(preset.value),
        enabled: rule?.enabled ?? true };
    }, true, occurrence);
    updateMode();
    this.buildRuleSteps(body.parentElement, body, [
      ["Auswahl", [this.label("Zieltyp", kinds), targets, roomHint]],
      ["Zeitpunkt", [this.label("Wiederholung", recurrence), dateField,
        this.label("Zeitpunkt", mode), time, offset, dateHint, days]],
      ["Position", [this.label("Position", preset), position]],
    ]);
  }

  editGroup(group) {
    const choices = Object.entries(this.data.covers).map(([id, info]) => [id, info.name]);
    for (const id of group?.members || []) if (!this.data.covers[id]) choices.push([id, id]);
    const members = this.checks("Jalousien", choices, group?.members || []);
    const body = this.form(group ? "Gruppe bearbeiten" : "Neue Gruppe", group, "groups", () => {
      const selected = this.checked(members);
      return selected.length && selected.length <= 64 ? { members: selected } : null;
    });
    body.after(members);
  }
}

customElements.define("theme-studio-planner", ThemeStudioPlanner);

const studioTabsStyles = `
  .topbar[data-studio-sections]{display:grid;grid-template-columns:minmax(0,1fr) auto;
    gap:8px 24px;padding:10px 0 0}
  .topbar[data-studio-sections] .studio-tabs{grid-column:1/-1}
  .studio-tabs{display:flex;gap:clamp(12px,3vw,24px);border-block-end:1px solid var(--divider-color);min-width:0}
  .studio-tabs button{appearance:none;min-height:44px;min-width:0;padding:0 2px;
    border:0;border-block-end:2px solid transparent;border-radius:0;
    background:transparent;color:var(--secondary-text-color);font:inherit;font-weight:600;
    text-align:start;overflow-wrap:anywhere;cursor:pointer}
  .studio-tabs button[aria-pressed=true]{border-block-end-color:var(--primary-color);color:var(--primary-text-color)}
  .studio-tabs button:hover{color:var(--primary-text-color)}
  .studio-tabs button:focus-visible{outline-offset:-3px}
  .studio-design,.studio-planner-view{margin-block-start:20px}
  .studio-planner-view[hidden],.topbar-actions[hidden]{display:none!important}
  @media(max-width:900px){
    .page:has(>.topbar[data-studio-sections]){scroll-margin-block-start:56px}
    .topbar[data-studio-sections]{grid-template-columns:minmax(0,1fr);gap:6px}
    .topbar[data-studio-sections] .topbar-intro{display:block}
    .topbar[data-studio-sections] .topbar-intro h1{font-size:22px}
    .topbar[data-studio-sections] .studio-tabs{grid-row:2}
    .topbar[data-studio-sections] .topbar-actions{grid-row:3;padding-block:4px}
  }
`;

export function mountPlannerTabs(root, hass) {
  const nav = root.querySelector(".studio-tabs");
  const header = nav.closest(".topbar");
  const design = root.querySelector(".studio-design");
  const designActions = header.querySelector(".topbar-actions");
  const planner = node("theme-studio-planner", null, "studio-planner-view");
  design.id = "studio-design-view";
  planner.id = "studio-planner-view";
  const t = new ThemeStudioLocalizer(themeStudioLanguage(hass));
  nav.setAttribute("aria-label", "Theme Studio");
  const designButton = node("button", t.translate("Design"));
  const plannerButton = node("button", t.translate("Jalousie-Planer"));
  designButton.type = plannerButton.type = "button";
  designButton.setAttribute("aria-controls", design.id);
  plannerButton.setAttribute("aria-controls", planner.id);
  const filter = new URLSearchParams(window.location.search).get("cover") || "";
  const show = (active) => {
    design.hidden = designActions.hidden = active;
    planner.hidden = !active;
    if (!active) planner.shadowRoot.querySelector("dialog[data-cover-setup][open]")?.close();
    designButton.setAttribute("aria-pressed", String(!active));
    plannerButton.setAttribute("aria-pressed", String(active));
    if (active && !planner.localizer) planner.open(hass, filter);
  };
  for (const [button, active] of [[designButton, false], [plannerButton, true]]) {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-pressed") === "true") return;
      show(active);
      header.parentElement.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }
  nav.append(designButton, plannerButton);
  design.after(planner);
  (root.head || root).append(node("style", studioTabsStyles));
  header.dataset.studioSections = "";
  nav.hidden = false;
  show(Boolean(filter));
}
