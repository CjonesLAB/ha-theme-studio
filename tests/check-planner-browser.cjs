// Run with Playwright available in NODE_PATH and a Chromium or Edge executable.
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("playwright");

const frontend = path.join(__dirname, "../custom_components/theme_studio/frontend");
const html = `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<style>html{color-scheme:dark;background:#121212;font:16px system-ui;
--primary-color:#00a4c7;--primary-text-color:#f2f2f2;--secondary-text-color:#b8b8b8;
--divider-color:#393939;--card-background-color:#1d1d1d;--secondary-background-color:#262626}</style>
<main class=page>
  <header class="topbar">
    <div class="topbar-intro"><h1>Theme Studio</h1></div>
    <div class="topbar-actions">Design anwenden</div>
    <nav class="studio-tabs" hidden></nav>
  </header>
  <div class="studio-design"><h2>Community-Galerie</h2></div>
</main>
<script type=module>
window.plan = {groups:[],rules:[],revision:1,preview:[],time_zone:"Europe/Berlin",
  areas:{office:"Büro",kitchen:"Küche",terrace:"Terrasse",bath:"Bad",dining:"Esszimmer",
    living:"Wohnzimmer",hall:"Flur",bed:"Schlafzimmer"},room_colors:{},
  area_media:{
    office:{picture:"/api/image/serve/office/256x256",icon:"mdi:desk"},
    kitchen:{picture:"https://example.invalid/kitchen.png"},
  },covers:{
    "cover.office":{name:"Büro",area:"office",classified:true,native_position:true},
    "cover.terrace":{name:"Terrassentür",area:"terrace",classified:false,supports_setup:true,manufacturer:"ELDAT",model:"Easywave neo"}
  }};
window.skips = {};
const hass = {language:"de",connection:{subscribeMessage:async (receive,msg)=>{
  if (msg.type !== "theme_studio/cover/setup_check") throw new Error("Unexpected command");
  window.receiveSetup = receive;
  return async () => { window.receiveSetup = null; };
}},callWS:async (msg)=>{
  if (msg.type === "theme_studio/cover/setup_save") {
    const cover = window.plan.covers[msg.entity_id];
    cover.setup = {opening:msg.opening_time,closing:msg.closing_time,central:true};
    cover.known_position = msg.position;
    return {};
  }
  if (msg.type.endsWith("/save")) {
    if (window.rejectWrite) throw {code:"save_failed"};
    if (window.rejectConflict) throw {code:"planner_conflict", conflict:{
      at:"2026-11-27T21:30:00+01:00",cover:"Terrassentür",
      rules:[{name:"Wohnzimmer",position:50},{name:"Abendfahrt 21:30",position:0}],
    }};
    if (msg.revision !== window.plan.revision) throw new Error("obsolete");
    Object.assign(window.plan, msg.plan);
    window.plan.revision++;
  }
  const result = structuredClone(window.plan);
  const buildEvents = (rule) => (rule.once_date ? [
    {id:rule.id,at:rule.once_date+"T"+rule.time+":00+01:00",name:rule.name,position:rule.position,mode:rule.mode,eligible:[rule.target]},
  ] : [
    {id:rule.id,at:"2026-11-27T"+ (rule.mode === "clock" ? rule.time : "12:20") + ":00+01:00",name:rule.name,position:rule.position,mode:rule.mode,eligible:[rule.target]},
    {id:rule.id,at:"2026-12-01T08:10:00+01:00",name:rule.name,position:rule.position,mode:rule.mode,eligible:[rule.target]},
  ]).filter((event) => !(rule.excluded_dates || []).includes(event.at.slice(0, 10)));
  result.preview = result.rules.filter((rule)=>rule.enabled).flatMap(buildEvents);
  result.inactive_preview = result.rules.filter((rule)=>!rule.enabled).flatMap(buildEvents)
    .map((event)=>({...event,inactive:true}));
  result.preview = result.preview.filter((event) => window.skips[event.eligible[0]] !== event.at);
  if (window.calendarWarnings) {
    const officeConflict = result.preview.find((event) => event.id === "area");
    const late = result.preview.find((event) => event.id === "late");
    result.preview = result.preview.filter((event) => event !== officeConflict);
    result.calendar_preview = [
      ...result.preview.map((event)=>event === late ? {...event,needs_reference:["cover.terrace"]} : event),
      {...officeConflict,eligible:["cover.office"],conflicts:["cover.office"]},
    ];
  }
  if (msg.entity) {
    let next = result.preview.find((event) => event.eligible.includes(msg.entity)) || null;
    if (msg.type.endsWith("/skip")) {
      if (window.failSkip) throw new Error("offline");
      if (msg.skip) {
        if (msg.at !== next?.at) throw new Error("slot changed");
        window.skips[msg.entity] = msg.at;
        next = result.preview.find((event) => event.eligible.includes(msg.entity) && event.at !== msg.at) || null;
      } else {
        if (window.skips[msg.entity] !== msg.at) throw new Error("slot changed");
        delete window.skips[msg.entity];
      }
    }
    return {next, next_closing:next, skipped:window.skips[msg.entity] || null, can_skip:true};
  }
  return result;
}};
if (new URLSearchParams(location.search).has("full-panel")) {
  await import("/theme-studio-panel.js");
  customElements.get("theme-studio-panel").prototype._loadSettings = async function() {};
  const panel = document.createElement("theme-studio-panel");
  document.querySelector("main").replaceWith(panel);
  panel.hass = {...hass, user:{is_admin:true}, states:{}, selectedTheme:{dark:true}, themes:{darkMode:true}};
} else {
  const { mountPlannerTabs } = await import("/theme-studio-planner.js");
  mountPlannerTabs(document, hass);
}
</script>`;

(async () => {
  const browser = await chromium.launch({ executablePath: process.argv[2] });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 900 } });
    const errors = [];
    page.on("console", (message) => { if (message.type() === "error" && message.text().startsWith("Theme Studio")) errors.push(message.text()); });
    await page.clock.setFixedTime(new Date("2026-11-27T10:00:00Z"));
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("https://planner.test/**", async (route) => {
      const pathname = new URL(route.request().url()).pathname;
      if (pathname === "/") return route.fulfill({ contentType: "text/html", body: html });
      if (!/^\/(?:locales\/)?[a-z.-]+\.js$/.test(pathname)) {
        if (pathname === "/api/image/serve/office/256x256") return route.fulfill({
          contentType: "image/svg+xml",
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="60"><rect width="120" height="60" fill="#347365"/></svg>',
        });
        return route.abort();
      }
      const body = await fs.readFile(path.join(frontend, pathname.slice(1)), "utf8");
      return route.fulfill({ contentType: "text/javascript", body });
    });
    await page.goto("https://planner.test/?cover=cover.office");
    const planner = page.locator("theme-studio-planner");
    await planner.getByRole("heading", { name: "Jalousie-Planer" }).waitFor({timeout:3000});
    const studio = page.getByRole("main");
    const tabs = studio.getByRole("navigation", { name: "Theme Studio", exact: true });
    const designTab = tabs.getByRole("button", { name: "Design", exact: true });
    const plannerTab = tabs.getByRole("button", { name: "Jalousie-Planer", exact: true });
    await plannerTab.waitFor({timeout:2000});
    await studio.getByRole("heading", { name: "Theme Studio", level: 1 }).waitFor();
    assert.equal(await plannerTab.getAttribute("aria-pressed"), "true");
    await designTab.press("Enter");
    await studio.getByRole("heading", { name: "Community-Galerie" }).waitFor();
    assert.equal(await planner.isVisible(), false);
    await plannerTab.press("Enter");
    assert.equal(await planner.getByRole("heading", { name: "Jalousie-Planer", level: 2 }).isVisible(), true);
    for (const width of [320, 768, 1024, 1440]) {
      await page.setViewportSize({width,height:900});
      assert.ok(Math.abs((await tabs.boundingBox()).x - (await planner.locator(".top").boundingBox()).x) < 2);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    }
    await page.setViewportSize({ width: 320, height: 900 });
    assert.equal(await planner.locator(".day-strip button").count(), 7);
    assert.equal(await planner.locator(".day-strip button[aria-pressed=true]").count(), 1);
    assert.equal(await planner.locator(".day:visible").count(), 1);
    await planner.locator(".day-strip button[aria-pressed=false]").first().click();
    assert.equal(await planner.locator(".day:visible").count(), 1);
    await planner.getByRole("button", { name: "Neue Regel" }).click();
    await planner.getByRole("dialog", { name: "Neue Regel" }).waitFor();
    await planner.getByLabel("Name", { exact: true }).fill("Büro morgens");
    assert.equal(await planner.getByLabel("Auswahl", { exact: true }).inputValue(), "cover.office");
    await planner.getByRole("button", { name: "Weiter", exact: true }).click();
    await planner.getByLabel("Zeitpunkt").selectOption("sunrise");
    assert.equal(await planner.getByLabel("Uhrzeit", { exact: true }).isVisible(), false);
    await planner.getByLabel(/Verschiebung in Minuten/).fill("20");
    await planner.getByRole("button", { name: "Weiter", exact: true }).click();
    const newRule = planner.getByRole("dialog", { name: "Neue Regel" });
    assert.equal(await newRule.getByLabel("Position", { exact: true }).inputValue({timeout:2000}), "100");
    assert.equal(await newRule.getByLabel(/Öffnungsgrad/).isVisible(), false);
    await newRule.getByLabel("Position", { exact: true }).selectOption({ label: "Teilöffnung" });
    await planner.getByLabel(/Öffnungsgrad/).fill("55");
    await planner.getByRole("button", { name: "Speichern und aktivieren", exact: true })
      .click({ timeout: 2000 });
    await planner.getByRole("button", { name: "Regeln", exact: true }).click();
    await planner.getByRole("button", { name: "Deaktivieren", exact: true }).waitFor();
    const rule = await page.evaluate(() => window.plan.rules[0]);
    assert.equal(rule.position, 55);
    assert.equal(rule.mode, "sunrise");
    assert.equal(rule.offset, 20);
    assert.equal(rule.enabled, true);
    await planner.getByRole("button", { name: "Alle Jalousien", exact: true }).click();
    await planner.getByRole("button", { name: "Gruppen", exact: true }).click();
    const dock = planner.locator(".mobile-nav");
    const assertDockAtBottom = async () => {
      const box = await dock.boundingBox();
      assert(box && Math.abs(box.y + box.height - page.viewportSize().height) <= 1,
        "mobile navigation must sit at the viewport bottom even on a short page");
      return box;
    };
    await assertDockAtBottom();
    await planner.getByRole("button", { name: "Neue Gruppe", exact: true }).click();
    await planner.getByLabel("Name", { exact: true }).fill("Morgenrunde");
    assert.equal(await planner.locator('input[type="checkbox"]').count(), 2);
    await planner.locator('input[type="checkbox"][value="cover.office"]').check();
    await planner.getByRole("button", { name: "Speichern", exact: true }).click();
    await planner.locator(".planner-content").getByText("Morgenrunde", { exact: true }).waitFor();
    assert.deepEqual(await page.evaluate(() => window.plan.groups[0].members), ["cover.office"]);
    await planner.getByRole("button", { name: "Plan", exact: true }).click();
    await planner.getByRole("button", { name: "Räume", exact: true }).click({timeout:2000});
    const rooms = planner.getByRole("region", { name: "Räume" });
    const kitchen = rooms.getByRole("button", { name: /^Küche/ });
    const kitchenDetails = planner.getByRole("dialog", { name: "Küche" });
    await kitchen.waitFor();
    assert.equal(await planner.locator(".week").count(), 0);
    assert.equal(await rooms.locator(".room-grid").evaluate(
      (grid) => getComputedStyle(grid).gridTemplateColumns.split(" ").length,
    ), 2);
    await assertDockAtBottom();
    await kitchen.click();
    assert.equal(await kitchenDetails.getByText("Diesem Home-Assistant-Bereich sind keine für Raumregeln geeigneten Jalousien zugeordnet.", { exact: true }).isVisible(), true);
    await page.keyboard.press("Escape");
    await kitchenDetails.waitFor({state:"hidden"});
    assert.equal(await kitchen.evaluate((button) => button.matches(":focus")), true);
    await kitchen.click();
    await kitchenDetails.getByRole("button", { name: "Im Wochenplan anzeigen" }).click();
    await planner.getByRole("button", { name: "Alle Jalousien", exact: true }).click();
    await planner.locator(".day-strip button[data-day='4']").click();
    const friday = planner.locator(".day:visible");
    assert.equal(await friday.getByText("Büro morgens", { exact: true }).count(), 1);
    const exception = planner.getByRole("region", { name: "Einmalige Ausnahme" });
    await exception.getByLabel("Jalousie", { exact: true }).selectOption("cover.office", {timeout:2000});
    await exception.getByText(/12:20.*55 %/).waitFor();
    await page.evaluate(() => { window.failSkip = true; });
    await exception.getByRole("button", { name: "Nächste Schließfahrt auslassen" }).click();
    await exception.getByText(/Änderung nicht bestätigt/).waitFor();
    assert.deepEqual(await page.evaluate(() => window.skips), {});
    await page.evaluate(() => { window.failSkip = false; });
    await exception.getByRole("button", { name: "Nächste Schließfahrt auslassen" }).click();
    await exception.getByText(/Fahrt wird ausgelassen.*12:20/).waitFor();
    await friday.getByText("Büro morgens", { exact: true }).waitFor({state:"hidden"});
    assert.equal(await page.evaluate(() => window.plan.rules[0].enabled), true);
    await exception.getByRole("button", { name: "Auslassen widerrufen" }).click();
    await friday.getByText("Büro morgens", { exact: true }).waitFor();
    await exception.getByRole("button", { name: "Nächste Schließfahrt auslassen" }).waitFor();
    if (process.argv[3]) await page.screenshot({ path: path.join(process.argv[3], "planner-mobile.png") });
    await friday.getByRole("button", { name: /Büro morgens/ }).click();
    const detail = planner.locator(".selected-rule");
    assert.equal(await detail.getByText("Büro morgens", { exact: true }).isVisible(), true);
    await detail.getByText("Sonnenaufgang", { exact: true }).waitFor({timeout:2000});
    const time = detail.getByText("12:20", { exact: true });
    const position = detail.getByText("55 %", { exact: true });
    await time.waitFor({timeout:2000});
    await position.waitFor({timeout:2000});
    assert((await time.boundingBox()).y < (await position.boundingBox()).y);
    await planner.getByRole("button", { name: "Nächste Woche", exact: true }).click();
    await planner.locator(".day-strip button[data-day='1']").click();
    assert.equal(await planner.locator(".day:visible").getByText("Büro morgens", { exact: true }).isVisible(), true);
    await planner.locator(".day:visible").getByRole("button", { name: /Büro morgens/ }).click();
    await detail.getByText("08:10", { exact: true }).waitFor({timeout:2000});
    await planner.getByRole("button", { name: "Diese Woche", exact: true }).click();
    await page.setViewportSize({ width: 1440, height: 900 });
    assert.equal(await planner.locator(".day:visible").count(), 7);
    assert.deepEqual(await planner.locator(".time-ruler .time-range").allTextContents(), [
      "00:00 – 06:00", "06:00 – 12:00", "12:00 – 18:00", "18:00 – 24:00",
    ]);
    const emptyRange = await planner.locator(".time-ruler .time-period").first().boundingBox();
    const occupiedRange = await planner.locator(".time-ruler .time-period").nth(2).boundingBox();
    assert(emptyRange.height < occupiedRange.height,
      `empty time range should stay compact (${emptyRange.height}px vs ${occupiedRange.height}px)`);
    const sidebar = planner.locator(".planner-sidebar");
    const left = await sidebar.boundingBox();
    const right = await planner.getByRole("complementary", { name: "Fahrtdetails" }).boundingBox();
    const calendar = await planner.locator(".week").boundingBox();
    assert(left.x < calendar.x && calendar.x < right.x);
    assert.deepEqual(await sidebar.getByRole("button").allTextContents(), ["Wochenplan", "Regeln", "Gruppen", "Räume", "Jalousien"]);
    await sidebar.getByRole("button", { name: "Räume", exact: true }).click();
    await rooms.getByRole("button", { name: /^Terrasse/ }).waitFor();
    assert.equal(await planner.locator(".week,.planner-inspector").count(), 0);
    assert.equal(await rooms.locator("img").count(), 1);
    const rows = await rooms.locator(".room-card").evaluateAll((tiles) => {
      const first = tiles[0].getBoundingClientRect().top;
      return tiles.filter((tile) => tile.getBoundingClientRect().top === first).length;
    });
    assert.equal(rows, 5);
    const officeTile = rooms.getByRole("button", { name: /^Büro/ });
    await officeTile.locator("img").evaluate((image) => image.decode());
    const imageBox = await officeTile.locator("img").boundingBox();
    assert(Math.abs(imageBox.width / imageBox.height - 16 / 9) < 0.03);
    assert.equal(await officeTile.locator(".room-stripe").count(), 0);
    const searchRooms = rooms.getByRole("searchbox");
    await searchRooms.fill("kuche");
    assert.equal(await rooms.getByRole("button", { name: /^Terrasse/ }).count(), 0);
    await kitchen.click();
    await kitchenDetails.getByRole("button", { name: "Im Wochenplan anzeigen" }).click();
    assert.equal(await rooms.isVisible(), false);
    await planner.getByRole("button", { name: "Neue Regel", exact: true }).click();
    assert.equal(await planner.getByLabel("Zieltyp").inputValue(), "area");
    assert.equal(await planner.getByLabel("Auswahl", { exact: true }).inputValue(), "kitchen");
    assert.equal(await planner.getByRole("dialog").getByText("Diesem Home-Assistant-Bereich sind keine für Raumregeln geeigneten Jalousien zugeordnet.", { exact: true }).isVisible(), true);
    await planner.getByRole("button", { name: "Abbrechen", exact: true }).click();
    await planner.getByRole("button", { name: "Alle Jalousien", exact: true }).click();
    assert.equal(await planner.locator(".slot").getByText("Jalousie: Büro", { exact: true }).isVisible(), true);
    if (process.argv[3]) await page.screenshot({ path: path.join(process.argv[3], "planner-desktop.png") });
    await sidebar.getByRole("button", { name: "Räume", exact: true }).click();
    if (process.argv[3]) await page.screenshot({ path: path.join(process.argv[3], "planner-rooms.png") });
    await rooms.getByRole("button", { name: /^Büro/ }).click();
    const officeDetails = planner.getByRole("dialog", { name: "Büro" });
    assert.equal(await officeDetails.getByText("Jalousien: Büro", { exact: true }).isVisible(), true);
    await officeDetails.getByLabel("Planerfarbe").fill("#d47e32");
    await officeDetails.getByRole("button", { name: "Farbe speichern", exact: true }).click();
    await officeDetails.waitFor({ state: "hidden" });
    await planner.getByRole("button", { name: "Neu laden", exact: true }).click();
    const strip = officeTile.locator(".room-stripe");
    await strip.waitFor();
    assert.equal(await strip.evaluate((element) => getComputedStyle(element).backgroundColor), "rgb(212, 126, 50)");
    assert.equal((await strip.boundingBox()).height, 12);
    assert.equal((await strip.boundingBox()).width, (await officeTile.locator("img").boundingBox()).width);
    await officeTile.click();
    if (process.argv[3]) await page.screenshot({ path: path.join(process.argv[3], "planner-room-details.png") });
    await officeDetails.getByRole("button", { name: "Im Wochenplan anzeigen" }).click();
    await page.evaluate(() => {
      const plan = window.plan;
      plan.rules.push(
        { ...plan.rules[0], id: "area", name: "Raumfahrt", kind: "area", target: "office", mode: "clock", time: "12:20", position: 100 },
        { ...plan.rules[0], id: "group", name: "Gruppenfahrt", kind: "group", target: plan.groups[0].id },
        { ...plan.rules[0], id: "terrace", name: "Terrassenfahrt", target: "cover.terrace", enabled: false },
        { ...plan.rules[0], id: "late", name: "Späte Fahrt", target: "cover.terrace", mode: "clock", time: "23:40" },
      );
      for (let i = 1; i <= 12; i += 1) {
        plan.groups.push({ id: `group-${i}`, name: `Testgruppe ${i}`, members: ["cover.office"] });
      }
    });
    await planner.getByRole("button", { name: "Alle Jalousien", exact: true }).click();
    await planner.getByRole("button", { name: "Neu laden", exact: true }).click();
    await planner.locator(".slot").getByText("Raum: Büro", { exact: true }).waitFor();
    await planner.locator(".slot").getByText("Gruppe: Morgenrunde", { exact: true }).waitFor();
    await planner.locator('.time-band[data-start-hour="18"]').getByRole("button", { name: /23:40.*Späte Fahrt/ }).waitFor({timeout:2000});
    assert.equal(await planner.locator(".slot").filter({ hasText: "Raum: Büro" })
      .evaluate((element) => getComputedStyle(element).borderInlineStartColor), "rgb(212, 126, 50)");
    await planner.locator(".slot").filter({ hasText: "Raum: Büro" }).click();
    await detail.getByText("Uhrzeit", { exact: true }).waitFor({timeout:2000});
    assert.equal(await detail.getByText("12:20", { exact: true }).isVisible(), true);
    assert.equal(await detail.getByText("Geöffnet", { exact: true }).isVisible(), true);
    if (process.argv[3]) await detail.screenshot({ path: path.join(process.argv[3], "planner-selected-rule.png") });
    await page.setViewportSize({ width: 320, height: 680 });
    await planner.getByRole("button", { name: "Gruppen", exact: true }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await assertDockAtBottom();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForFunction(() => scrollY > 0);
    const footer = await assertDockAtBottom();
    const last = await planner.locator(".planner-content .item").last().boundingBox();
    assert(last && last.y + last.height <= footer.y, "last group must scroll fully above the dock");
    for (const width of [320, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    }
    await planner.getByRole("button", { name: "Räume", exact: true }).click();
    await rooms.getByRole("button", { name: /^Büro/ }).click();
    await officeDetails.getByRole("button", { name: "Farbe entfernen" }).click();
    await officeDetails.waitFor({ state: "hidden" });
    await officeTile.waitFor();
    assert.equal(await strip.count(), 0);
    await officeTile.click();
    await officeDetails.getByRole("button", { name: "Bearbeiten", exact: true }).click({ timeout: 2000 });
    await officeDetails.waitFor({ state: "hidden" });
    assert.equal(new URL(page.url()).pathname, "/");
    await planner.getByRole("heading", { name: "Regeln: Büro" }).waitFor();
    assert.equal(await planner.getByText("Terrassenfahrt", { exact: true }).count(), 0);
    const roomRule = planner.locator(".item").filter({ hasText: "Raumfahrt" });
    await roomRule.getByText(/Geöffnet/).waitFor();
    await roomRule.getByRole("button", { name: "Bearbeiten", exact: true }).click();
    const editRoomRule = planner.getByRole("dialog", { name: "Regel bearbeiten" });
    assert.equal(await editRoomRule.getByLabel("Name", { exact: true }).inputValue(), "Raumfahrt");
    await editRoomRule.getByRole("button", { name: "Weiter", exact: true }).click();
    await editRoomRule.getByRole("button", { name: "Weiter", exact: true }).click();
    assert.equal(await editRoomRule.getByLabel("Position", { exact: true }).inputValue(), "100");
    await editRoomRule.getByLabel("Position", { exact: true }).selectOption({ label: "Geschlossen" });
    assert.equal(await editRoomRule.getByLabel(/Öffnungsgrad/).isVisible(), false);
    await editRoomRule.getByRole("button", { name: "Speichern", exact: true }).click();
    await roomRule.getByText(/Geschlossen/).waitFor();
    assert.equal(await page.evaluate(() => window.plan.rules.find((rule) => rule.id === "area").position), 0);
    await planner.getByRole("button", { name: "Neue Regel", exact: true }).click();
    assert.equal(await planner.getByLabel("Zieltyp").inputValue(), "area");
    assert.equal(await planner.getByLabel("Auswahl", { exact: true }).inputValue(), "office");
    await planner.getByRole("button", { name: "Abbrechen", exact: true }).click();
    await planner.getByRole("button", { name: "Alle Regeln", exact: true }).click();
    await planner.getByRole("heading", { name: "Regeln", exact: true }).waitFor();
    await planner.getByText("Terrassenfahrt", { exact: true }).waitFor();
    await sidebar.getByRole("button", { name: "Räume", exact: true }).click();
    await kitchen.click();
    await kitchenDetails.getByRole("button", { name: "Bearbeiten", exact: true }).click();
    await planner.getByRole("heading", { name: "Regeln: Küche" }).waitFor();
    assert.equal(await planner.locator(".item").count(), 0);
    await planner.getByText("Diesem Home-Assistant-Bereich sind keine für Raumregeln geeigneten Jalousien zugeordnet.", { exact: true }).waitFor();
    await sidebar.getByRole("button", { name: "Wochenplan", exact: true }).click();
    await planner.getByRole("button", { name: "Neue Regel", exact: true }).click();
    await planner.getByLabel("Name", { exact: true }).fill("Abendfahrt 21:30");
    await planner.getByLabel("Auswahl", { exact: true }).selectOption("cover.terrace");
    await planner.getByRole("button", { name: "Weiter", exact: true }).click();
    await planner.getByLabel("Uhrzeit", { exact: true }).fill("21:30");
    await planner.getByRole("button", { name: "Weiter", exact: true }).click();
    await planner.getByLabel("Position", { exact: true }).selectOption({label:"Geschlossen"});
    const revisionBefore = await page.evaluate(() => window.plan.revision);
    await page.evaluate(() => {window.rejectConflict = true;});
    await planner.getByRole("button", { name: "Speichern und aktivieren", exact: true }).click();
    const conflict = newRule.getByRole("status");
    await conflict.waitFor({timeout:2000});
    assert.match(await conflict.textContent(),
      /Zeitplan-Konflikt.*Terrassentür.*21:30.*Wohnzimmer.*50 %.*Abendfahrt.*Geschlossen/);
    assert.equal(await page.evaluate(() => window.plan.revision), revisionBefore);
    await page.evaluate(() => {window.rejectConflict = false;});
    await page.evaluate(() => {window.rejectWrite = true;});
    await planner.getByRole("button", { name: "Speichern und aktivieren", exact: true }).click();
    await conflict.filter({hasText:/Speichern nicht bestätigt/}).waitFor();
    assert.equal(await page.evaluate(() => window.plan.revision), revisionBefore);
    await page.evaluate(() => {window.rejectWrite = false;});
    await planner.getByRole("button", { name: "Speichern und aktivieren", exact: true }).click();
    const activeEvening = planner.locator('.time-band[data-start-hour="18"]')
      .getByRole("button", { name: /21:30.*Abendfahrt 21:30/ });
    await activeEvening.waitFor();
    assert.equal(await page.evaluate(() => window.plan.rules.find((rule) => rule.name === "Abendfahrt 21:30").enabled), true);
    assert.equal(await page.evaluate(() => window.plan.revision), revisionBefore + 1);
    await sidebar.getByRole("button", { name: "Regeln", exact: true }).click();
    const eveningRule = planner.locator(".item").filter({ hasText: "Abendfahrt 21:30" });
    await eveningRule.getByRole("button", { name: "Deaktivieren", exact: true }).click();
    await eveningRule.getByRole("button", { name: "Aktivieren", exact: true }).waitFor();
    await eveningRule.getByRole("button", { name: "Bearbeiten", exact: true }).click();
    await planner.getByRole("button", { name: "Weiter", exact: true }).click();
    await planner.getByRole("button", { name: "Weiter", exact: true }).click();
    await planner.getByRole("button", { name: "Speichern", exact: true }).click();
    await eveningRule.getByRole("button", { name: "Aktivieren", exact: true }).waitFor();
    await sidebar.getByRole("button", { name: "Wochenplan", exact: true }).click();
    const evening = planner.locator('.time-band[data-start-hour="18"]')
      .getByRole("button", { name: /21:30.*Abendfahrt 21:30.*Deaktiviert/ });
    await evening.click();
    await detail.getByText("Deaktiviert", { exact: true }).waitFor();
    await page.evaluate(() => {window.calendarWarnings = true;});
    await planner.getByRole("button", { name: "Neu laden", exact: true }).click();
    await planner.getByRole("button", { name: /Raumfahrt.*Konflikt/ }).click();
    await detail.getByText("Konflikt – Fahrt wird ausgelassen: Büro", {exact:true}).waitFor();
    await planner.getByRole("button", { name: /23:40.*Späte Fahrt.*Position oder Laufzeit fehlt/ }).click();
    await detail.getByText("Position oder Laufzeit fehlt: Terrassentür", {exact:true}).waitFor();
    await planner.getByRole("button", { name: "Neue Regel", exact: true }).click();
    await planner.getByLabel("Name", { exact: true }).fill("Morgenfahrt");
    await planner.getByLabel("Auswahl", { exact: true }).selectOption("cover.terrace");
    await planner.getByRole("button", { name: "Weiter", exact: true }).click();
    await planner.getByLabel("Wiederholung", { exact: true }).selectOption({label:"Einmalig"}, {timeout:2000});
    assert.equal(await planner.getByRole("group", {name:"Wochentage"}).isVisible(), false);
    await planner.getByLabel("Datum", {exact:true}).fill("2026-11-28");
    await planner.getByLabel("Uhrzeit", {exact:true}).fill("09:15");
    await planner.getByRole("button", { name: "Weiter", exact: true }).click();
    await planner.getByRole("button", { name: "Speichern und aktivieren", exact: true }).click();
    await planner.getByRole("button", {name:/09:15.*Morgenfahrt/}).waitFor();
    const single = await page.evaluate(()=>window.plan.rules.find((rule)=>rule.name === "Morgenfahrt"));
    assert.deepEqual([single.once_date, single.days, single.enabled], ["2026-11-28", [], true]);
    await planner.getByRole("button", {name:"Nächste Woche", exact:true}).click();
    assert.equal(await planner.getByRole("button", {name:/09:15.*Morgenfahrt/}).count(), 0);
    await sidebar.getByRole("button", { name: "Regeln", exact: true }).click();
    await planner.locator(".item").filter({hasText:"Morgenfahrt"}).getByText(/Einmalig.*28.11.2026/).waitFor();
    await sidebar.getByRole("button", { name: "Wochenplan", exact: true }).click();
    const lateNext = planner.getByRole("button", { name: /08:10.*Späte Fahrt/ });
    await lateNext.click();
    await detail.getByRole("button", { name: "Löschen", exact: true }).click({timeout:2000});
    const deletion = planner.getByRole("dialog", { name:"Fahrt löschen?" });
    await deletion.getByRole("button", {name:"Abbrechen", exact:true}).waitFor();
    await page.setViewportSize({width:320,height:480});
    assert.equal(await deletion.evaluate((element) => element.scrollWidth <= element.clientWidth), true);
    const singleDelete = deletion.getByRole("button", {name:"Nur diese Fahrt löschen", exact:true});
    const seriesDelete = deletion.getByRole("button", {name:"Ganze Regel löschen", exact:true});
    assert.ok((await singleDelete.boundingBox()).y < (await seriesDelete.boundingBox()).y);
    if (process.argv[3]) await page.screenshot({path:path.join(process.argv[3], "planner-delete-mobile.png")});
    await page.setViewportSize({width:1440,height:900});
    await deletion.getByRole("button", {name:"Abbrechen", exact:true}).press("Escape");
    await deletion.waitFor({state:"hidden"});
    assert.equal(await lateNext.count(), 1);
    await detail.getByRole("button", { name: "Löschen", exact: true }).click();
    await deletion.getByRole("button", {name:"Nur diese Fahrt löschen"}).click();
    await lateNext.waitFor({state:"hidden"});
    assert.deepEqual(await page.evaluate(() => window.plan.rules.find((r) => r.id === "late").excluded_dates), ["2026-12-01"]);
    await planner.getByRole("button", {name:"Diese Woche", exact:true}).click();
    await planner.getByRole("button", {name:/23:40.*Späte Fahrt/}).click();
    await detail.getByRole("button", {name:"Löschen", exact:true}).click();
    await deletion.getByRole("button", {name:"Ganze Regel löschen"}).click();
    await planner.getByRole("button", {name:/23:40.*Späte Fahrt/}).waitFor({state:"hidden"});
    assert.equal(await page.evaluate(() => window.plan.rules.some((r) => r.id === "late")), false);
    await planner.getByRole("button", {name:/09:15.*Morgenfahrt/}).click();
    await detail.getByRole("button", {name:"Löschen", exact:true}).click();
    assert.equal(await deletion.getByRole("button", {name:"Ganze Regel löschen"}).count(), 0);
    assert.match(await deletion.locator("time").getAttribute("datetime"), /^2026-11-28T09:15/);
    assert.ok((await deletion.boundingBox()).width <= 420);
    if (process.argv[3]) await deletion.screenshot({path:path.join(process.argv[3], "planner-delete-desktop.png")});
    await deletion.getByRole("button", {name:"Fahrt löschen", exact:true}).click();
    await planner.getByRole("button", {name:/09:15.*Morgenfahrt/}).waitFor({state:"hidden"});
    assert.equal(await page.evaluate(() => window.plan.rules.some((r) => r.name === "Morgenfahrt")), false);
    await page.goto("https://planner.test/?full-panel");
    const realStudio = page.locator("theme-studio-panel");
    const realTabs = realStudio.getByRole("navigation", { name: "Theme Studio", exact: true });
    const realPlannerTab = realTabs.getByRole("button", { name: "Jalousie-Planer", exact: true });
    await realPlannerTab.waitFor({timeout:4000}).catch((error) => { throw new Error(errors.join("\n") || error.message); });
    const galleryHeading = realStudio.getByRole("heading", {name:"Community-Galerie",exact:true});
    await galleryHeading.waitFor({timeout:2000});
    for (const width of [320, 1440, 1920]) {
      await page.setViewportSize({width,height:900});
      assert.ok(Math.abs((await realTabs.boundingBox()).x - (await galleryHeading.boundingBox()).x) < 24);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    }
    if (process.argv[3]) await page.screenshot({path:path.join(process.argv[3], "studio-reiter-desktop.png")});
    await realPlannerTab.click();
    await realStudio.getByRole("heading", {name:"Jalousie-Planer",level:2}).waitFor({timeout:2000});
    assert.equal(await galleryHeading.isVisible(), false);
    await page.setViewportSize({width:360,height:800});
    if (process.argv[3]) await page.screenshot({path:path.join(process.argv[3], "studio-reiter-mobil.png")});
    const setupPlanner = realStudio.locator("theme-studio-planner");
    await setupPlanner.getByRole("button", {name:"Jalousien",exact:true}).click();
    await setupPlanner.getByText("Eigene Positionssteuerung", {exact:true}).waitFor({timeout:2000});
    await setupPlanner.getByText("Hersteller: ELDAT · Modell: Easywave neo", {exact:true}).waitFor({timeout:2000});
    assert.equal(await setupPlanner.getByText(/^Hersteller:/).count(), 1);
    await setupPlanner.getByRole("button", {name:"Einlernen",exact:true}).click();
    const setup = setupPlanner.getByRole("dialog", {name:"Terrassentür",exact:true});
    assert.equal(await setup.getByText("Hersteller: ELDAT · Modell: Easywave neo", {exact:true}).isVisible(), true);
    await setup.getByRole("button", {name:"Passive Prüfung starten",exact:true}).click();
    await page.waitForFunction(() => typeof window.receiveSetup === "function");
    await page.evaluate(() => window.receiveSetup({state:"stopped",steps:4}));
    await setup.getByLabel("Öffnen (Sekunden)", {exact:true}).fill("12");
    await setup.getByLabel("Schließen (Sekunden)", {exact:true}).fill("13");
    await setup.getByLabel("Bekannte Endlage", {exact:true}).selectOption("0");
    await setup.getByRole("checkbox").check();
    await setup.getByRole("button", {name:"Speichern",exact:true}).click();
    await setupPlanner.getByText("Eingelernt", {exact:true}).waitFor({timeout:2000});
    assert.deepEqual(await page.evaluate(() => window.plan.covers["cover.terrace"].setup), {opening:12,closing:13,central:true});
    assert.deepEqual(errors, []);
    console.log("Planner browser checks passed.");
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
