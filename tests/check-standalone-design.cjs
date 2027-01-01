// Exercise the real CSS selection and user/connection cache without a live HA account.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const source = fs.readFileSync(path.join(__dirname,
  "../custom_components/theme_studio/frontend/theme-studio-effects.js"), "utf8");
const Effects = new Function("privateBackgroundsFromCss",
  source.slice(source.indexOf("const EFFECT_LAYER_ID"),
    source.indexOf("function startThemeStudioEffects")) + ";return ThemeStudioEffects;")(() => []);
global.window = {location:{pathname:"/lovelace/auto"},atob};
const fx = Object.create(Effects.prototype);
const idle = Object.create(Effects.prototype);
let editorScans = 0;
Object.assign(idle, {
  nativeCardDesignEditors: new Map(),
  _isHomeAssistantDashboardEditMode: () => false,
  _syncNativeCardDesignEditors: () => { editorScans++; },
  _syncLiquidGlassCards() {},
  _syncNativeClockCards() {},
  cardEffects: [],
  stateSnapshot: new Map(),
});
for (let tick = 0; tick < 50; tick++) idle._checkCardStates();
console.log("Full idle editor scans per 50 checking cycles:", editorScans);
assert.equal(editorScans, 0);
idle._isHomeAssistantDashboardEditMode = () => true;
idle._checkCardStates();
assert.equal(editorScans, 1, "Discover an editor during dashboard edit mode");
idle._isHomeAssistantDashboardEditMode = () => false;
idle.nativeCardDesignEditors.set({}, {});
idle._checkCardStates();
assert.equal(editorScans, 2, "Clean up a tracked editor even when edit mode ends");
const layer = 'background-image: linear-gradient(black, transparent), linear-gradient(color-mix(in srgb, var(--ha-card-background) 28%, transparent), transparent), url("/local/sample.webp") !important;';
const local = 'ha-card[data-theme-studio-card-key="0123456789abcdef"] { --theme-studio-local-card-design: 1 !important; ' + layer + ' }';
const fallback = local.replace("var(--ha-card-background)", "var(--ha-card-background, var(--card-background-color))");
assert.equal(fx._withLocalTextureFallback(local), fallback);
assert.equal(fx._withLocalTextureFallback(fallback), fallback);
assert.equal(fx._withLocalTextureFallback(layer), layer);
const custom = local.replace("var(--ha-card-background)", "#24333d");
assert.equal(fx._withLocalTextureFallback(custom), custom);
const protectedImage = local.replace('url("/local/sample.webp")',
  "var(--theme-studio-private-background-jpg, none)");
assert.equal(fx._withLocalTextureFallback(protectedImage),
  protectedImage.replace("var(--ha-card-background)",
    "var(--ha-card-background, var(--card-background-color))"));
const plainColor = 'ha-card[data-theme-studio-card-key="0123456789abcdef"] {' +
  ' --theme-studio-local-card-design: 1 !important;' +
  ' background: color-mix(in srgb, var(--ha-card-background) 72%, transparent) !important; }';
assert.match(fx._withLocalTextureFallback(plainColor),
  /var\(--ha-card-background, var\(--card-background-color\)\) 72%/);
const css = 'ha-card[data-theme-studio-card-key="0123456789abcdef"] { --theme-studio-local-card-design: 1 !important; --theme-studio-local-card-style: tech-frame !important; }';
let calls=0;
const hass={user:{id:"a"},connection:{},callWS:async message=>{
  assert.equal(message.type,"theme_studio/card_designs");
  calls++;
  return {css:hass.user.id==="a"?css:""};
}};
const vars={};
Object.assign(fx,{_getHass:()=>hass,reduceMotionQuery:{matches:false},
  _readCssVariable:name=>vars[name]||"",stateSnapshot:new Map(),
  _readThemeSettings:()=>fx._readThemeSettingsFromComputedStyles(),
  cardEffects:[],pulseEntities:[],energyEntities:[],climateEntities:[],alertEntities:[]});
for(const name of ["syncDashboardToolbarButton","clearEnergyCards","clearClimateCards",
  "clearAlertCards","clearLiquidGlassCards","clearTechFrameCards","clearGlobalCardTextures",
  "clearExpertCss","applyEffect","syncConfigSurface","syncLiquidGlassCards","syncNativeClockCards"])
  fx["_"+name]=()=>{};
(async()=>{
  fx._readThemeSettings();
  await Promise.resolve();
  assert.equal(fx.dashboardToolbarThemeActive,false);
  assert.equal(fx.expertCssEnabled,true);
  assert.equal(fx.localCardDesignStyles.get("card-key:0123456789abcdef"),"tech-frame");
  fx._readThemeSettings();
  assert.equal(calls,1);
  vars["--theme-studio-card-shape"]="standard";
  vars["--theme-studio-expert-css-enabled"]="1";
  vars["--theme-studio-expert-css-b64"]=btoa(css);
  fx._readThemeSettings();
  assert.equal(fx.dashboardToolbarThemeActive,true);
  assert.equal(fx.expertCss,css);
  for(const name in vars)delete vars[name];
  fx._readThemeSettings();
  await Promise.resolve();
  assert.equal(fx.expertCss,css);
  hass.user={id:"b"};
  fx._readThemeSettings();
  await Promise.resolve();
  assert.equal(fx.expertCssEnabled,false);
  assert.equal(fx.localCardDesignStyles.size,0);
  console.log("PASS default / global theme / default / user change");
})().catch(error=>{console.error(error);process.exitCode=1;});
