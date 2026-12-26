// Old profile URLs are stable references, never fetched anonymously here.
const namePattern = "(?:background(?:_light|_dark)?|image_[a-f0-9]{32})";
const extensions = "(?:jpg|png|webp)";
const filenamePattern = new RegExp(`^${namePattern}\\.${extensions}$`);
const referencePattern = new RegExp(
  `^/local/theme_studio/(${namePattern}\\.${extensions})(?:\\?v=[0-9]+)?$`
);
const variablePrefix = "--theme-studio-private-";
const documents = new WeakMap();

export function privateBackgroundsFromCss(css) {
  const pattern = new RegExp(`var\\(${variablePrefix}(${namePattern})-(jpg|png|webp),`, "g");
  return Array.from(String(css || "").matchAll(pattern), ([, name, ext]) => `${name}.${ext}`);
}

export function loadPrivateBackgrounds(hass, document, filenames) {
  if (!hass?.fetchWithAuth || !document?.documentElement) return;
  const root = document.documentElement;
  const objectUrls = document.defaultView?.URL || URL;
  let state = documents.get(document);
  if (!state || state.connection !== hass.connection || state.user !== hass.user?.id) {
    for (const [filename, entry] of state?.images || []) {
      if (entry.url) objectUrls.revokeObjectURL(entry.url);
      root.style.removeProperty(variablePrefix + filename.replace(".", "-"));
    }
    state = { connection: hass.connection, user: hass.user?.id, images: new Map() };
    documents.set(document, state);
  }
  for (const filename of new Set(filenames)) {
    if (!filenamePattern.test(filename)) continue;
    const previous = state.images.get(filename);
    if (previous && (!previous.retryAfter || Date.now() < previous.retryAfter)) continue;
    const entry = {};
    state.images.set(filename, entry);
    void (async () => {
      try {
        const response = await hass.fetchWithAuth(
          `/api/theme_studio/backgrounds/${filename}`
        );
        if (!response.ok) throw new Error("Background unavailable");
        const blob = await response.blob();
        if (!["image/jpeg", "image/png", "image/webp"].includes(blob.type)
            || blob.size > 5 * 1024 * 1024) throw new Error("Invalid background");
        if (documents.get(document) !== state) return;
        entry.url = objectUrls.createObjectURL(blob);
        root.style.setProperty(
          variablePrefix + filename.replace(".", "-"),
          `url("${entry.url}")`
        );
      } catch {
        entry.retryAfter = Date.now() + 30000;
      }
    })();
  }
}

export function backgroundCssImage(reference, hass, document) {
  const filename = referencePattern.exec(reference)?.[1];
  if (!filename) return `url(${JSON.stringify(reference)})`;
  loadPrivateBackgrounds(hass, document, [filename]);
  return `var(${variablePrefix}${filename.replace(".", "-")}, none)`;
}
