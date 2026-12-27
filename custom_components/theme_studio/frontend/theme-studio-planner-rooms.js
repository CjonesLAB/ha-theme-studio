import { node } from "./theme-studio-planner-overview.js?v=0.12.2-beta.1";

export const roomStyles = `
  .room-grid{--room-gap:10px;display:grid;gap:var(--room-gap);
    grid-template-columns:repeat(auto-fill,minmax(min(100%,max(144px,calc((100% - 4 * var(--room-gap)) / 5))),1fr))}
  .room-card{display:flex;flex-direction:column;width:100%;min-width:0;padding:0;overflow:hidden;
    text-align:start;background:var(--secondary-background-color)}
  .room-card:hover{border-color:var(--primary-color)}
  .room-media{position:relative;display:grid;place-items:center;width:100%;aspect-ratio:16 / 9;
    overflow:hidden;color:var(--primary-text-color);
    background:var(--card-background-color)}
  .room-media ha-icon,.room-media span{font-size:1.55rem}
  .room-media img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  .room-stripe{display:block;width:100%;height:12px;flex:none;background:var(--planner-room-color)}
  .room-card strong{padding:11px 10px;overflow-wrap:anywhere}
  .room-search{display:grid;gap:4px;max-width:320px;margin-bottom:14px;color:var(--secondary-text-color)}
  .room-dialog{width:min(440px,calc(100% - 24px))}
  .room-dialog .room-media{height:96px;border-radius:8px}
  .room-details{display:grid;gap:14px;padding:clamp(14px,3vw,22px);overflow-wrap:anywhere}
  .room-details .bar{margin:0}
  .room-visual{overflow:hidden;border-radius:8px}
  .room-dialog .room-visual .room-media{border-radius:0}
  .room-color-form{display:grid;gap:8px;padding-block:10px;border-block:1px solid var(--divider-color)}
  .room-color-form label{display:flex;align-items:center;gap:10px}
  .room-color-form input[type=color]{width:52px;min-height:44px;padding:3px}
  @media(max-width:520px){.room-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;

function picturePath(picture) {
  if (typeof picture !== "string" || !picture) return null;
  try {
    const url = new URL(picture, window.location.origin);
    const local = /^\/(?:api\/image\/serve|local)\//.test(url.pathname);
    return url.origin === window.location.origin && local ? url.pathname + url.search : null;
  } catch {
    return null;
  }
}

function roomStripe(color) {
  const stripe = node("span", null, "room-stripe");
  stripe.style.setProperty("--planner-room-color", color);
  stripe.setAttribute("aria-hidden", "true");
  return stripe;
}

function roomColorForm(view, id, color) {
  const form = node("form", null, "room-color-form");
  const picker = node("input");
  picker.type = "color";
  picker.value = color || "#808080";
  const save = (value) => {
    const colors = { ...view.data.room_colors };
    if (value) colors[id] = value;
    else delete colors[id];
    view.save(view.planWith("room_colors", colors), form, `[data-room="${CSS.escape(id)}"]`);
  };
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    save(picker.value);
  });
  const actions = node("div", null, "actions");
  const submit = node("button", view.t("Farbe speichern"));
  submit.type = "submit";
  actions.append(submit);
  if (color) actions.append(view.button("Farbe entfernen", () => save("")));
  form.append(view.label("Planerfarbe", picker), actions);
  return form;
}

function roomMedia(area) {
  const media = node("div", null, "room-media");
  media.setAttribute("aria-hidden", "true");
  if (typeof area?.icon === "string" && /^[a-z0-9-]+:[a-z0-9-]+$/i.test(area.icon)) {
    const icon = node("ha-icon");
    icon.setAttribute("icon", area.icon);
    media.append(icon);
  } else {
    media.append(node("span", "⌂"));
  }
  const picture = picturePath(area?.picture);
  if (picture) {
    const image = node("img");
    image.alt = "";
    image.loading = "lazy";
    image.addEventListener("error", () => image.remove(), { once: true });
    image.src = picture;
    media.append(image);
  }
  return media;
}

function openRoomDetails(view, panel, opener, id, name, area) {
  const dialog = node("dialog", null, "rule-dialog room-dialog");
  const heading = node("h2", name);
  heading.id = "planner-room-title";
  dialog.setAttribute("aria-labelledby", heading.id);
  const header = node("div", null, "bar");
  const close = view.button("Schließen", () => dialog.close());
  close.setAttribute("autofocus", "");
  header.append(heading, close);
  const body = node("div", null, "room-details");
  const actions = node("div", null, "actions");
  const edit = view.button("Bearbeiten", () => {
    dialog.close();
    view.showRoomRules(id);
  }, true);
  actions.append(edit, view.button("Im Wochenplan anzeigen", () => {
    dialog.close();
    view.showRoomWeek(id);
  }));
  const color = view.roomColor(id);
  const visual = node("div", null, "room-visual");
  visual.append(roomMedia(area));
  if (color) visual.append(roomStripe(color));
  body.append(header, visual, node("p", view.roomSummary(id)), roomColorForm(view, id, color), actions);
  dialog.append(body);
  dialog.addEventListener("close", () => {
    dialog.remove();
    if (opener.isConnected) opener.focus({ preventScroll: true });
  }, { once: true });
  panel.append(dialog);
  dialog.showModal();
}

export function plannerRooms(view) {
  const panel = node("section", null, "panel");
  const heading = node("h2", view.t("Räume"));
  heading.id = "planner-rooms-title";
  panel.setAttribute("aria-labelledby", heading.id);
  const bar = node("div", null, "bar");
  bar.append(heading);
  panel.append(bar);
  const rooms = view.roomOptions();
  if (!rooms.length) {
    panel.append(node("p", view.t("Keine Bereiche in Home Assistant gefunden."), "empty"));
    return panel;
  }
  const grid = node("div", null, "room-grid");
  const search = node("input");
  search.type = "search";
  const label = view.label("Räume durchsuchen", search);
  label.classList.add("room-search");
  const empty = node("p", view.t("Keine passenden Räume"), "empty");
  empty.setAttribute("role", "status");
  empty.hidden = true;
  const normalize = (text) => text.toLocaleLowerCase(view.lang).normalize("NFD").replace(/\p{M}/gu, "");
  const tiles = rooms.map(([id, name]) => {
    // Read the same picture/icon properties as Home Assistant's Areas dashboard.
    // https://github.com/home-assistant/frontend/blob/dev/src/panels/config/areas/ha-config-areas-dashboard.ts
    const area = view.data.area_media?.[id] ?? view.hass.areas?.[id];
    const color = view.roomColor(id);
    const tile = view.button(name, () => openRoomDetails(view, panel, tile, id, name, area));
    tile.classList.add("room-card");
    tile.setAttribute("aria-haspopup", "dialog");
    tile.dataset.room = id;
    tile.replaceChildren(roomMedia(area));
    if (color) tile.append(roomStripe(color));
    tile.append(node("strong", name));
    grid.append(tile);
    return [tile, normalize(name)];
  });
  search.addEventListener("input", () => {
    const query = normalize(search.value.trim());
    for (const [tile, name] of tiles) tile.hidden = !name.includes(query);
    empty.hidden = tiles.some(([tile]) => !tile.hidden);
  });
  panel.append(label, grid, empty);
  return panel;
}
