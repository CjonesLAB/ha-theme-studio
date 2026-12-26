const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

const source = readFileSync(join(
  __dirname, "../custom_components/theme_studio/frontend/theme-studio-panel.js"
), "utf8");
const rule = (selector) => source.split(`${selector} {`, 2)[1]?.split("}", 1)[0] || "";
const fill = rule(".preview.tech-frame .preview-card::before");
const texture = rule(".preview.tech-frame :is(.preview-card)::after");

assert.match(fill, /background-color: var\(--preview-card\);/);
assert.doesNotMatch(fill, /^\s*opacity:/m,
  "the alpha of --preview-card already accounts for card opacity");
assert.doesNotMatch(fill, /background-image:/,
  "the texture must not share the card color's layer");
assert.match(rule(".preview-card::after"), /opacity: var\(--preview-card-texture-opacity, 1\);/);
assert.doesNotMatch(texture, /content:\s*none/);
assert.match(fill, /clip-path: var\(--preview-tech-shape\);/);
assert.match(texture, /clip-path: var\(--preview-tech-shape\);/);

if (process.argv.includes("--browser")) {
  const { chromium } = require("playwright");
  const css = source.slice(
    source.indexOf("        .preview-card {"),
    source.indexOf("        .preview-tech-frame-outline {")
  );
  (async () => {
    const browser = await chromium.launch({
      executablePath: process.env.THEME_STUDIO_TEST_BROWSER,
    });
    try {
      const page = await browser.newPage();
      await page.setContent(`
        <style>${css}</style>
        <div class="preview tech-frame" style="
          --preview-tech-cut:14px;
          --preview-card:rgba(37,54,66,0.7);
          --preview-card-texture-opacity:0.7;
          --preview-card-image:linear-gradient(red, red)">
          <div class="preview-card">Test</div>
        </div>
      `);
      const rendered = await page.locator(".preview-card").evaluate((card) => {
        const fill = getComputedStyle(card, "::before");
        const texture = getComputedStyle(card, "::after");
        return {
          fill: [fill.backgroundColor, fill.opacity, fill.clipPath],
          texture: [texture.backgroundImage, texture.opacity, texture.clipPath],
        };
      });
      assert.deepEqual(rendered.fill.slice(0, 2), ["rgba(37, 54, 66, 0.7)", "1"]);
      assert.match(rendered.texture[0], /rgb\(255, 0, 0\)/);
      assert.equal(rendered.texture[1], "0.7");
      assert.match(rendered.fill[2], /^polygon\(/);
      assert.equal(rendered.texture[2], rendered.fill[2]);
    } finally {
      await browser.close();
    }
  })().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
