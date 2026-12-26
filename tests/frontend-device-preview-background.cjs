const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");

const source = readFileSync(require.resolve(
  "../custom_components/theme_studio/frontend/theme-studio-device-preview.js"
), "utf8").replace("export class", "class");
const Preview = vm.runInNewContext(`${source}\nThemeStudioDevicePreviewMixin`);

function scope(elements = []) {
  const styles = new Map();
  return {
    querySelector(selector) {
      return elements.find((element) => element.localName === selector)
        || styles.get(selector.slice(1));
    },
    querySelectorAll: () => elements,
    append: (style) => styles.set(style.id, style),
  };
}

function host(localName, shadowRoot) {
  return {
    localName,
    shadowRoot,
    style: {
      setProperty(name, value) { this[name] = value; },
      removeProperty(name) { delete this[name]; },
      getPropertyValue(name) { return this[name] || ""; },
    },
  };
}

async function main() {
  const view = host("hui-view-background");
  view.style.setProperty("--view-background", 'url("/local/old.webp")');
  const root = host("hui-root");
  const mainPanel = host("home-assistant-main", scope([root]));
  const assistant = host("home-assistant", scope([mainPanel]));
  const documentRoot = host("html");
  const dashboard = {
    isConnected: true,
    dataset: {},
    contentDocument: {
      documentElement: documentRoot,
      querySelector: () => assistant,
      createElement: () => ({}),
    },
  };
  assistant.ownerDocument = dashboard.contentDocument;

  const preview = new Preview();
  let requests = 0;
  Object.assign(preview, {
    profiles: [],
    settings: { background: 'url("/local/new.webp")' },
    devicePreviewThemeCache: new Map(),
    devicePreviewThemeRevision: 0,
    _cloneSettings: (settings) => ({ ...settings }),
    _protectDevicePreviewDashboard: () => {},
    _scheduleDevicePreviewTheme: () => {},
    _hass: { callWS: async ({ settings }) => {
      requests += 1;
      return { values: { "lovelace-background": settings.background } };
    } },
  });

  // HA may still be mounting its dashboard when the theme request completes.
  await preview._applyDevicePreviewTheme(dashboard);
  root.shadowRoot = scope([view]);
  await preview._applyDevicePreviewTheme(dashboard);

  const style = root.shadowRoot.querySelector("#theme-studio-preview-background");
  assert.ok(style, "the preview must override the native view background inside the shadow root");
  assert.match(style.textContent, /hui-view-background[^{]*\{[^}]*background: var\(--theme-studio-preview-background\) !important/);
  assert.match(style.textContent, /opacity: 1 !important/);
  assert.equal(documentRoot.style["--theme-studio-preview-background"], 'url("/local/new.webp")');
  assert.equal(requests, 1, "late dashboard mounting must not repeat the theme request");

  preview.settings.background = 'url("/theme_studio_files/background-textures/carbon.webp")';
  await preview._applyDevicePreviewTheme(dashboard);
  assert.match(documentRoot.style["--theme-studio-preview-background"], /carbon\.webp/);
  assert.equal(root.shadowRoot.querySelector("#theme-studio-preview-background"), style);
  assert.equal(view.style["--view-background"], 'url("/local/old.webp")');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
