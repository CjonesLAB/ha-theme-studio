// Presentation only: schedule execution and persisted rule data stay unchanged.
const DAY = 86_400_000;
const BANDS = [
  [0, 6, "Nacht"],
  [6, 12, "Vormittag"],
  [12, 18, "Nachmittag"],
  [18, 24, "Abend"],
];
const bandTime = (hour) => `${String(hour).padStart(2, "0")}:00`;

export const node = (tag, text, className) => {
  const item = document.createElement(tag);
  if (text != null) item.textContent = text;
  if (className) item.className = className;
  return item;
};

function calendarDays(timeZone, weekOffset) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "numeric", day: "numeric",
  }).formatToParts(new Date());
  const date = Object.fromEntries(parts.map(({ type, value }) => [type, Number(value)]));
  const today = Date.UTC(date.year, date.month - 1, date.day);
  const weekday = (new Date(today).getUTCDay() + 6) % 7;
  const monday = today + (weekOffset * 7 - weekday) * DAY;
  return {
    todayIndex: weekOffset === 0 ? weekday : 0,
    days: Array.from({ length: 7 }, (_, index) => new Date(monday + index * DAY)),
  };
}

export function plannerNavigation(view, mobile) {
  const nav = node("nav", null, mobile ? "mobile-nav" : "planner-views");
  nav.setAttribute("aria-label", view.t("Jalousie-Planer"));
  const names = [
    [mobile ? "Plan" : "Wochenplan", "week", "▦"],
    ["Regeln", "rules", "☷"],
    ["Gruppen", "groups", "▱"],
    ["Räume", "rooms", "⌂"],
    ["Jalousien", "covers", "▤"],
  ];
  for (const [label, page, icon] of names) {
    const button = view.button(label, () => view.changeView(page));
    button.dataset.page = page;
    button.setAttribute("aria-pressed", String(view.page === page));
    if (mobile) {
      const mark = node("span", icon, "view-icon");
      mark.setAttribute("aria-hidden", "true");
      button.prepend(mark);
    }
    nav.append(button);
  }
  return nav;
}

export function plannerSidebar(view) {
  const side = node("aside", null, "planner-sidebar panel");
  side.append(plannerNavigation(view, false));
  return side;
}

const timeName = (mode) => ({
  sunrise: "Sonnenaufgang", sunset: "Sonnenuntergang", clock: "Uhrzeit",
})[mode] || "Uhrzeit";

function targetLabel(view, rule) {
  const kind = { entity: "Jalousie", area: "Raum", group: "Gruppe" }[rule.kind];
  return kind ? `${view.t(kind)}: ${view.targetName(rule)}` : view.targetName(rule);
}

function modeIcon(mode) {
  const mark = node("span", mode === "sunrise" ? "☀" : mode === "sunset" ? "◒" : "◷", "mode-icon");
  mark.setAttribute("aria-hidden", "true");
  return mark;
}

function occurrenceIssues(view, event) {
  return [
    ["Konflikt – Fahrt wird ausgelassen", event?.conflicts],
    ["Position oder Laufzeit fehlt", event?.needs_reference],
  ].flatMap(([label, ids]) => {
    const names = (ids || []).filter((id) => view.inScope(id))
      .map((id) => view.data.covers[id]?.name || id);
    return names.length ? [{ label: view.t(label), names: new Intl.ListFormat(view.lang).format(names) }] : [];
  });
}

export function plannerInspector(view, preview, rules, entries = preview) {
  const side = node("aside", null, "planner-inspector");
  side.setAttribute("aria-label", view.t("Fahrtdetails"));
  const next = preview[0];
  const card = node("section", null, "panel next");
  card.append(node("h2", view.t("Nächste geplante Fahrt")));
  if (!next) card.append(node("p", view.t("Keine geplante Fahrt.")));
  else {
    const target = rules.find((rule) => rule.id === next.id);
    const row = node("div", null, "next-body");
    const text = node("div");
    text.append(node("strong", view.date(next.at, { weekday: "short", hour: "2-digit", minute: "2-digit" }), "next-time"),
      node("p", target ? targetLabel(view, target) : next.name),
      node("small", `${next.name} · ${view.positionLabel(next.position)}`));
    row.append(modeIcon(next.mode), text);
    card.append(row);
    const entry = entries.find((event) => event.id === next.id && event.at === next.at);
    for (const { label, names } of occurrenceIssues(view, entry)) {
      card.append(node("p", `${label}: ${names}`));
    }
  }
  side.append(card);
  const occurrence = entries.find((event) => view.isSelectedOccurrence(event));
  const selected = rules.find((rule) => rule.id === occurrence?.id);
  const detail = node("section", null, "panel selected-rule");
  detail.append(node("h2", view.t("Ausgewählte Regel")));
  detail.firstElementChild.tabIndex = -1;
  if (selected) {
    detail.dataset.active = "";
    detail.append(node("strong", selected.name), node("p", targetLabel(view, selected)));
    if (selected.once_date) detail.append(node("small", view.t("Einmalig")));
    if (occurrence.inactive) detail.append(node("small", view.t("Deaktiviert")));
    for (const { label, names } of occurrenceIssues(view, occurrence)) {
      detail.append(node("p", `${label}: ${names}`));
    }
    if (occurrence.mode !== "clock") detail.append(node("small", view.t(timeName(occurrence.mode))));
    const time = node("time", view.date(occurrence.at, { hour: "2-digit", minute: "2-digit" }));
    time.dateTime = occurrence.at;
    const metrics = node("dl", null, "selected-rule-metrics");
    for (const [label, value] of [
      ["Uhrzeit", time],
      ["Öffnungsgrad", node("span", view.positionLabel(occurrence.position))],
    ]) {
      const row = node("div");
      const data = node("dd");
      data.append(value);
      row.append(node("dt", view.t(label)), data);
      metrics.append(row);
    }
    const actions = node("div", null, "actions");
    actions.append(view.button("Bearbeiten", () => view.editRule(selected, occurrence)),
      view.button("Löschen", () => view.confirmRuleDeletion(selected, occurrence)));
    detail.append(metrics, actions);
  } else {
    detail.append(node("p", view.t("Wähle eine Fahrt im Kalender.")));
  }
  side.append(detail);
  return side;
}

export function plannerWeek(view, preview, rules) {
  const panel = node("section", null, "panel calendar");
  const heading = node("header", null, "bar calendar-title");
  const { todayIndex, days } = calendarDays(view.data.time_zone, view.weekOffset);
  const selectedDay = view.selectedDay ?? todayIndex;
  const dateLabel = new Intl.DateTimeFormat(view.lang, { day: "numeric", month: "short", timeZone: "UTC" });
  const weekday = new Intl.DateTimeFormat(view.lang, { weekday: "short", timeZone: "UTC" });
  const fullDay = new Intl.DateTimeFormat(view.lang, { dateStyle: "full", timeZone: "UTC" });
  const weekActions = node("div", null, "week-actions");
  for (const [delta, label] of [[-1, "Diese Woche"], [1, "Nächste Woche"]]) {
    const button = view.button(delta < 0 ? "‹" : "›", () => view.changeWeek(delta));
    button.setAttribute("aria-label", view.t(label));
    button.dataset.week = String(delta);
    button.disabled = delta < 0 ? view.weekOffset === 0 : view.weekOffset === 1;
    weekActions.append(button);
  }
  heading.append(node("h2", view.t("Wochenplan")), node("span", `${dateLabel.format(days[0])} – ${dateLabel.format(days[6])}`), weekActions);
  panel.append(heading);
  const strip = node("div", null, "day-strip");
  strip.setAttribute("role", "group");
  strip.setAttribute("aria-label", view.t("Wochentage"));
  const week = node("div", null, "week");
  week.style.setProperty("--planner-band-count", BANDS.length);
  const ruler = node("div", null, "time-ruler");
  ruler.setAttribute("aria-hidden", "true");
  ruler.append(node("span"));
  for (const [start, end, label] of BANDS) {
    const period = node("div", null, "time-period");
    period.append(node("strong", view.t(label)),
      node("span", `${bandTime(start)} – ${bandTime(end)}`, "time-range"));
    ruler.append(period);
  }
  week.append(ruler);
  days.forEach((day, index) => {
    const iso = day.toISOString().slice(0, 10);
    const button = view.button(weekday.format(day), () => view.changeDay(index));
    button.append(node("small", String(day.getUTCDate())));
    button.setAttribute("aria-label", fullDay.format(day));
    button.setAttribute("aria-pressed", String(index === selectedDay));
    button.dataset.day = String(index);
    strip.append(button);
    const column = node("section", null, "day");
    column.dataset.selected = String(index === selectedDay);
    const desktopDay = node("h3", `${weekday.format(day)} ${day.getUTCDate()}.`, "desktop-day-label");
    if (view.weekOffset === 0 && index === todayIndex) desktopDay.setAttribute("aria-current", "date");
    column.append(desktopDay, node("h3", fullDay.format(day), "mobile-day-label"));
    const events = preview.filter((entry) => entry.at.slice(0, 10) === iso);
    if (!events.length) column.append(node("p", view.t("Keine geplante Fahrt."), "empty mobile-day-label"));
    const bands = BANDS.map(([start]) => {
      const band = node("div", null, "time-band");
      band.dataset.startHour = String(start);
      return band;
    });
    for (const event of events) {
      const rule = rules.find((row) => row.id === event.id);
      const slot = view.button("", () => view.selectOccurrence(event), false);
      slot.className = "slot";
      const stamp = view.date(event.at, { hour: "2-digit", minute: "2-digit" });
      const mode = view.t(timeName(event.mode));
      const target = rule ? targetLabel(view, rule) : "";
      const position = view.positionLabel(event.position);
      const issues = occurrenceIssues(view, event);
      const statuses = event.inactive ? [view.t("Deaktiviert")] : issues.map(({ label }) => label);
      slot.setAttribute("aria-label", [stamp, target, event.name, mode, position, ...statuses].filter(Boolean).join(" · "));
      slot.title = slot.getAttribute("aria-label");
      slot.setAttribute("aria-pressed", String(view.isSelectedOccurrence(event)));
      if (event.mode !== "clock") slot.dataset.solar = "";
      if (event.inactive) slot.dataset.inactive = "";
      if (issues.length) slot.dataset.warning = "";
      const color = view.ruleRoomColor(rule);
      if (color) {
        slot.dataset.roomColor = "";
        slot.style.setProperty("--planner-room-color", color);
      }
      const block = node("span", null, "slot-copy");
      block.append(node("b", stamp));
      if (target) block.append(node("span", target, "slot-target"));
      block.append(node("span", event.name, "slot-rule-name"),
        node("small", position, "desktop-slot-position"),
        node("small", `${mode} · ${position}`, "mobile-day-label"));
      for (const status of statuses) block.append(node("small", status, "slot-status"));
      slot.append(modeIcon(event.mode), block);
      const hour = Number(event.at.slice(11, 13));
      bands[BANDS.findIndex(([start, end]) => start <= hour && hour < end)]?.append(slot);
    }
    column.append(...bands);
    week.append(column);
  });
  panel.append(strip, week);
  return panel;
}
