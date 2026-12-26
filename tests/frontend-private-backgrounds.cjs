const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");

const source = readFileSync(join(__dirname,
  "../custom_components/theme_studio/frontend/theme-studio-private-backgrounds.js"
), "utf8").replace(/^export /gm, "");
const functions = "\n;({ backgroundCssImage, privateBackgroundsFromCss, loadPrivateBackgrounds })";
const name = `image_${"a".repeat(32)}.jpg`;

async function main() {
  const styles = new Map();
  const document = { documentElement: { style: {
    setProperty: (key, value) => styles.set(key, value),
    removeProperty: (key) => styles.delete(key),
  } } };
  const requests = [];
  const revoked = [];
  const hass = {
    connection: {},
    user: { id: "viewer", is_admin: false },
    fetchWithAuth: async (path) => {
      requests.push(path);
      return { ok: true, blob: async () => ({ type: "image/jpeg", size: 10 }) };
    },
  };
  const { backgroundCssImage, privateBackgroundsFromCss, loadPrivateBackgrounds } =
    vm.runInNewContext(source + functions, { URL: {
      createObjectURL: () => "blob:http://test/photo",
      revokeObjectURL: (url) => revoked.push(url),
    } });
  const css = backgroundCssImage(`/local/theme_studio/${name}?v=42`, hass, document);
  assert.deepEqual(Array.from(privateBackgroundsFromCss(css)), [name]);
  loadPrivateBackgrounds(hass, document, [name, "../passwd"]);
  await new Promise(setImmediate);
  assert.deepEqual(requests, [`/api/theme_studio/backgrounds/${name}`]);
  assert.equal(styles.get(`--theme-studio-private-${name.replace(".", "-")}`),
    'url("blob:http://test/photo")');
  loadPrivateBackgrounds({ ...hass, user: { id: "another-user" } }, document, []);
  assert.deepEqual(revoked, ["blob:http://test/photo"]);
  assert.equal(styles.size, 0);

  if (process.argv.includes("--browser")) {
    const { chromium } = require("playwright");
    const browser = await chromium.launch({ executablePath: process.env.THEME_STUDIO_TEST_BROWSER });
    try {
      const page = await browser.newPage();
      await page.setContent('<div id="view"></div>');
      await page.addScriptTag({ content: source });
      await page.evaluate((filename) => {
        const hass = {
          connection: {},
          user: { id: "viewer", is_admin: false },
          async fetchWithAuth(path) {
            if (path !== `/api/theme_studio/backgrounds/${filename}`) {
              throw new Error("Unexpected request");
            }
            const image = Uint8Array.from(atob(
              "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aVxUAAAAASUVORK5CYII="
            ), c => c.charCodeAt(0));
            return new Response(new Blob([image], { type: "image/png" }));
          },
        };
        const host = document.querySelector("#view");
        const shadow = host.attachShadow({ mode: "open" });
        shadow.innerHTML = '<div id="painted"></div>';
        host.style.setProperty("--lovelace-background",
          `${backgroundCssImage("/local/theme_studio/" + filename, hass, document)} center / cover no-repeat fixed`);
        shadow.querySelector("#painted").style.background = "var(--lovelace-background)";
      }, name);
      await page.waitForFunction(() => getComputedStyle(
        document.querySelector("#view").shadowRoot.querySelector("#painted")
      ).backgroundImage.includes("blob:"));
    } finally {
      await browser.close();
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
