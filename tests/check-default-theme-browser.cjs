// Run with Playwright available in NODE_PATH and a Chromium executable.
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { chromium } = require("playwright");

const sourcePath = "custom_components/theme_studio/frontend/theme-studio-effects.js";
const source = process.env.THEME_STUDIO_TEST_ZIP
  ? require("node:child_process").execFileSync("tar", ["-xOf", process.env.THEME_STUDIO_TEST_ZIP, sourcePath], {encoding: "utf8"})
  : readFileSync(join(__dirname, "..", sourcePath), "utf8");
const runtime = source.slice(0, source.indexOf("function startThemeStudioEffects"))
  .replace(/^import .*;\s*$/gm, "");
const fixture = `
  <style>
    :root { --card-background-color: white; }
    ha-card { background-color: var(--ha-card-background, var(--card-background-color)); }
  </style>
  <home-assistant>
    <ha-card id="ordinary">Ordinary card</ha-card>
    <ha-card id="custom" data-theme-studio-card-key="0123456789abcdef">Personal design</ha-card>
  </home-assistant>
`;

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.THEME_STUDIO_TEST_BROWSER });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("https://theme-studio.test/**", (route) => route.fulfill({
      contentType: "text/html", body: fixture,
    }));
    await page.goto("https://theme-studio.test/config/profile");
    await page.addScriptTag({ content: `
      const privateBackgroundsFromCss = () => [];
      ${runtime}
      const root = document.querySelector("home-assistant");
      window.designRequests = 0;
      root.hass = {
        user: {id: "test-user"},
        connection: {},
        callWS: async ({ type }) => {
          if (type !== "theme_studio/card_designs") throw Error(type);
          window.designRequests++;
          return { css: 'ha-card[data-theme-studio-card-key="0123456789abcdef"] { --ha-card-background: #19565f !important; }' };
        },
      };
      const fx = new ThemeStudioEffects();
      window.effects = fx;
      fx._stopStartupSync();
      fx._stopPolling();
      // Cards already have their stable identification in this fixture.
      fx._markExpertCard = (card) => {
        if (card.id === "custom") {
          card.setAttribute("data-theme-studio-card-key", "0123456789abcdef");
        }
        return [card];
      };
      window.sync = () => fx._readThemeSettings();
      window.saveOnNativeDashboard = async (withImage = false) => {
        root.hass.themes = { theme: "default" };
        // HA's selected theme is authoritative during a handover, even if an old CSS marker lingers.
        root.style.setProperty("--theme-studio-card-shape", "standard");
        root.hass.callWS = async ({type}) => {
          if (type !== "theme_studio/save_settings") throw Error(type);
          return {
            settings: {},
            css: withImage
              ? 'ha-card[data-theme-studio-card-key="0123456789abcdef"] { --theme-studio-local-card-design: 1 !important; background-image: linear-gradient(color-mix(in srgb, var(--ha-card-background) 28%, transparent), transparent), var(--theme-studio-private-background-jpg, none) !important; }'
              : 'ha-card[data-theme-studio-card-key="0123456789abcdef"] { --ha-card-background: #a35347 !important; }',
          };
        };
        fx._showNativeCardDesignSaveSuccess = () => {};
        fx._scheduleNativeCardDesignEditorClose = () => {};
        await fx._saveNativeCardDesignState({ settings: {}, draft: { target: "0123456789abcdef" } });
        fx._stopStartupSync();
      };
      window.switchAppearance = (useStudio) => {
        root.hass.themes = {theme: useStudio ? "Theme Studio · test-user" : "default"};
        for (const name of ["--ha-card-background", "--card-background-color"]) {
          root.style.setProperty(name, useStudio ? "#110f15" : "white");
        }
        if (useStudio) {
          root.style.setProperty("--theme-studio-card-shape", "standard");
          root.style.setProperty("--theme-studio-overlay-background", "#182326");
        } else {
          root.style.removeProperty("--theme-studio-card-shape");
          root.style.removeProperty("--theme-studio-overlay-background");
        }
        window.sync();
      };
    ` });
    const color = (selector) => page.locator(selector).evaluate(
      (element) => getComputedStyle(element).backgroundColor
    );
    assert.equal(await color("#ordinary"), "rgb(255, 255, 255)",
      "A fresh load of /config with the native theme must not tint all cards");
    await page.evaluate(() => window.switchAppearance(true));
    assert.equal(await color("#ordinary"), "rgb(24, 35, 38)",
      "Theme Studio's active design can still style its configuration surface");
    assert.equal(await page.locator("home-assistant").evaluate(
      (root) => root.style.getPropertyValue("--ha-card-background")
    ), "#110f15", "The config surface must not overwrite Home Assistant's own inline theme");
    await page.evaluate(() => window.switchAppearance(false));
    assert.equal(await color("#ordinary"), "rgb(255, 255, 255)",
      "Switching themes while on /config must not reapply the previous color");
    await page.evaluate(() => {
      history.replaceState(null, "", "/lovelace/0");
      window.sync();
    });
    assert.equal(await color("#ordinary"), "rgb(255, 255, 255)",
      "Leaving /config must not restore a saved copy of the old global color");
    assert.equal(await color("#custom"), "rgb(25, 86, 95)",
      "The individually styled dashboard card must keep its own color");
    assert.equal(await page.evaluate(() => window.designRequests), 1);
    await page.evaluate(() => window.saveOnNativeDashboard());
    assert.equal(await color("#custom"), "rgb(163, 83, 71)",
      "Save and apply must show the new personal style immediately on the native dashboard");
    assert.equal(await color("#ordinary"), "rgb(255, 255, 255)",
      "Applying an individual style must not affect other cards");
    await page.evaluate(async () => {
      document.querySelector("home-assistant").style.removeProperty("--ha-card-background");
      document.documentElement.style.setProperty("--theme-studio-private-background-jpg", 'url("/test-image.jpg")');
      await window.saveOnNativeDashboard(true);
    });
    assert.match(await page.locator("#custom").evaluate(
      (element) => getComputedStyle(element).backgroundImage
    ), /test-image\.jpg/, "An individual protected background works with only card-background-color");
    const sectionColors = async (edit, paint = "") => {
      await page.evaluate(async ({edit, paint}) => {
        const fx = window.effects;
        const host = document.querySelector("home-assistant");
        const board = host.shadowRoot || host.attachShadow({mode: "open"});
        const wrap = (name, children) => edit ? "<" + name + ">" + children + "</" + name + ">" : children;
        host.replaceChildren();
        board.innerHTML = '<style>ha-card { background-color: var(--ha-card-background, var(--card-background-color)); }</style>' +
          '<div class="section">' + wrap("hui-section-edit-mode",
          '<div class="section-container"><hui-section><hui-grid-section><ha-sortable><div class="container">' +
          '<div class="card">' + wrap("hui-card-edit-mode",
            '<hui-card><theme-studio-power-card><ha-card id="dryer">Trockner</ha-card></theme-studio-power-card></hui-card>') + '</div>' +
          '<div class="card">' + wrap("hui-card-edit-mode",
            '<hui-card><theme-studio-power-card><ha-card id="washer">Waschmaschine</ha-card></theme-studio-power-card></hui-card>') + '</div>' +
          '</div></ha-sortable></hui-grid-section></hui-section></div>') + '</div>';
        fx._markExpertCard = Object.getPrototypeOf(fx)._markExpertCard;
        if (paint) {
          const target = paint === "orange"
            ? fx._dashboardCardKey(board.querySelector("#dryer"))
            // Legacy ID computed by 0.12.1 from the edit-mode wrappers.
            : (() => {
              const identity = "/lovelace/0|div:0/hui-section-edit-mode:0/div:0/hui-section:0/" +
                "hui-grid-section:0/ha-sortable:0/div:0/div:0/hui-card-edit-mode:0/hui-card:0/" +
                "theme-studio-power-card:0/ha-card:0";
              let hash = 0xcbf29ce484222325n;
              for (const char of identity) {
                hash = BigInt.asUintN(64, (hash ^ BigInt(char.charCodeAt(0))) * 0x100000001b3n);
              }
              return hash.toString(16).padStart(16, "0");
            })();
          host.hass.callWS = async () => ({ settings: {},
            css: 'ha-card[data-theme-studio-card-key="' + target + '"] {' +
              ' --theme-studio-local-card-design: 1 !important;' +
              ' --theme-studio-local-card-style: tech-frame !important;' +
              ' --ha-card-background: ' + paint + ' !important;' +
              ' background-image: repeating-linear-gradient(45deg, transparent, #222 10px) !important; }' });
          await fx._saveNativeCardDesignState({ settings: {}, draft: { target } });
          fx._stopStartupSync();
        }
        fx._syncLiquidGlassCards(true);
      }, {edit, paint});
      return [await color("#dryer"), await color("#washer")];
    };
    assert.deepEqual(await sectionColors(true, "orange"), ["rgb(255, 165, 0)", "rgb(255, 255, 255)"]);
    assert.deepEqual(await sectionColors(false), ["rgb(255, 165, 0)", "rgb(255, 255, 255)"],
      "A card design saved in edit mode must survive the normal dashboard render");
    const material = await page.locator("#dryer").evaluate((card) => ({
      image: getComputedStyle(card).backgroundImage,
      outline: Boolean(card.querySelector("svg[data-theme-studio-tech-frame-outline]")),
    }));
    assert.match(material.image, /repeating-linear-gradient/);
    assert.ok(material.outline, "The local Tech Frame must survive the switch to normal view");
    assert.deepEqual(await sectionColors(false, "tomato"), ["rgb(255, 99, 71)", "rgb(255, 255, 255)"],
      "An old design saved using the edit-only ID must still apply to the correct card");
    assert.deepEqual(await sectionColors(true), ["rgb(255, 99, 71)", "rgb(255, 255, 255)"]);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
