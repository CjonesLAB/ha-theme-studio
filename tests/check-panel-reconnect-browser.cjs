// Run with Playwright available in NODE_PATH and a Chromium executable.
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { chromium } = require("playwright");

const root = "custom_components/theme_studio";
const readSource = (file) => process.env.THEME_STUDIO_TEST_ZIP
  ? execFileSync("tar", ["-xOf", process.env.THEME_STUDIO_TEST_ZIP, root + "/" + file])
  : readFileSync(join(__dirname, "..", root, file));
const { version } = JSON.parse(readSource("manifest.json").toString("utf8"));

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.THEME_STUDIO_TEST_BROWSER });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("https://theme-studio.test/**", route => {
      const { pathname } = new URL(route.request().url());
      if (pathname === "/") {
        return route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Panel test</title>" });
      }
      if (pathname === "/theme-studio-planner.js") {
        return route.fulfill({ contentType: "text/javascript", body: "export function mountPlannerTabs() {}" });
      }
      if (pathname.endsWith(".js")) {
        return route.fulfill({ contentType: "text/javascript", body: readSource("frontend" + pathname) });
      }
      return route.fulfill({ status: 204 });
    });
    await page.goto("https://theme-studio.test/");
    await page.evaluate(async version => {
      await import("/theme-studio-panel.js");
      const panel = document.createElement("theme-studio-panel");
      const connection = new EventTarget();
      connection.connected = true;
      const calls = [];
      let failed = new Set(["all"]);
      let rows = [{ id: "evening", name: "Abend", settings: { ...panel.settings, mode: "dark" } }];
      const setFailed = (types) => { failed = new Set(types); };
      const reconnect = () => {
        connection.connected = true;
        connection.dispatchEvent(new Event("ready"));
      };
      window.fixture = {
        calls, setFailed, reconnect, panel,
        setRows: (value) => { rows = value; },
        disconnect: () => {
          connection.connected = false;
          connection.dispatchEvent(new Event("disconnected"));
        },
      };
      document.body.append(panel);
      panel.hass = {
        user: { id: "admin", is_admin: true },
        language: "de",
        connection,
        themes: { darkMode: true },
        config: { version: "2026.12.0" },
        states: {},
        callWS: async ({ type }) => {
          calls.push(type);
          if (failed.has("all") || failed.has(type)) throw { code: "connection_lost" };
          switch (type) {
            case "theme_studio/get_info": return { version };
            case "theme_studio/get_settings":
              return { ...panel.settings, mode: "dark", theme_studio_active: true, active_profile_id: "evening" };
            case "theme_studio/get_profiles": return { profiles: rows, maximum: 64 };
            case "theme_studio/get_backgrounds": return { backgrounds: [] };
            case "theme_studio/get_gallery_designs": return { designs: [] };
            default: throw Error("Unexpected request: " + type);
          }
        },
      };
    }, version);

    await page.waitForFunction(() => fixture.calls.includes("theme_studio/get_profiles"));
    await page.evaluate(() => {
      fixture.setFailed([]);
      fixture.reconnect();
    });
    const names = () => page.locator("#profile-select option").allTextContents();
    await page.locator("#profile-select option[value=evening]").waitFor({ state: "attached", timeout: 5000 });
    assert.equal(await page.locator("#version-badge").textContent(), "Version " + version);
    assert.match((await names()).join(" "), /Abend/);

    await page.locator("#profile-name").fill("Nicht gespeicherter Name");
    const before = await page.evaluate(() => fixture.calls.length);
    await page.evaluate(() => {
      fixture.disconnect();
      fixture.setFailed(["theme_studio/get_profiles", "theme_studio/get_info"]);
      fixture.reconnect();
    });
    await page.waitForFunction(n => fixture.calls.slice(n).includes("theme_studio/get_profiles"), before);
    assert.equal(await page.locator("#version-badge").textContent(), "Version " + version);
    assert.match((await names()).join(" "), /Abend/);
    await page.evaluate(() => {
      fixture.setRows([{ id: "evening", name: "Abend bestätigt",
        settings: { ...fixture.panel.settings, mode: "dark" } }]);
      fixture.setFailed([]);
    });
    await page.waitForFunction(() => fixture.panel.shadowRoot
      .querySelector("#profile-select option[value=evening]").textContent.includes("bestätigt"), null, { timeout: 7000 });
    assert.equal(await page.locator("#profile-name").inputValue(), "Nicht gespeicherter Name");
    const calls = await page.evaluate(() => fixture.calls);
    assert.ok(calls.every(type => type.startsWith("theme_studio/get_")), "recovery must never write data");
    assert.deepEqual(errors, []);
    console.log("Profile panel recovers after reconnect and retries without losing the list or editor draft.");
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
