"""Release contracts for local branding and complete HACS validation."""

import json
import re
import struct
from pathlib import Path

import pytest
import yaml

ROOT = Path(__file__).parents[1]
RELEASE_VERSION = "0.12.2-beta.1"
DOCUMENTED_RELEASE_VERSION = "0.12.2-beta.1"


@pytest.mark.parametrize("filename,size", [("icon.png", 256), ("icon@2x.png", 512)])
def test_brand_icons_have_expected_png_dimensions(filename: str, size: int) -> None:
    """Keep both standard and high-resolution icons in the integration package."""
    data = (ROOT / "custom_components/theme_studio/brand" / filename).read_bytes()
    assert data[:8] == b"\x89PNG\r\n\x1a\n"
    assert data[12:16] == b"IHDR"
    assert struct.unpack(">II", data[16:24]) == (size, size)


def test_hacs_validation_has_no_ignored_checks() -> None:
    """Catalog submissions require HACS validation without skipped checks."""
    workflow = yaml.safe_load(
        (ROOT / ".github/workflows/validate.yml").read_text(encoding="utf-8")
    )
    steps = workflow["jobs"]["validate-hacs"]["steps"]
    validations = [step for step in steps if step.get("uses", "").startswith("hacs/action@")]
    assert validations
    for step in validations:
        assert step["with"]["category"] == "integration"
        assert not step["with"].get("ignore")


def test_release_version_and_frontend_cache_are_consistent() -> None:
    """Keep release metadata, documentation, and frontend imports aligned."""

    integration = ROOT / "custom_components/theme_studio"
    manifest = json.loads((integration / "manifest.json").read_text(encoding="utf-8"))
    constants = (integration / "const.py").read_text(encoding="utf-8")
    setup = (integration / "__init__.py").read_text(encoding="utf-8")
    panel = (integration / "frontend/theme-studio-panel.js").read_text(encoding="utf-8")
    effects = (integration / "frontend/theme-studio-effects.js").read_text(encoding="utf-8")
    clock_card = (integration / "frontend/theme-studio-clock-card.js").read_text(
        encoding="utf-8"
    )
    device_cards = (integration / "frontend/theme-studio-device-cards.js").read_text(
        encoding="utf-8"
    )
    locales = (integration / "frontend/theme-studio-locales.js").read_text(
        encoding="utf-8"
    )
    card_base = (integration / "frontend/theme-studio-card-base.js").read_text(
        encoding="utf-8"
    )

    assert manifest["version"] == RELEASE_VERSION
    assert re.search(rf'^VERSION = "{re.escape(RELEASE_VERSION)}"$', constants, re.MULTILINE)
    assert re.search(
        rf'^FRONTEND_REVISION = "{re.escape(RELEASE_VERSION)}(?:-[a-z0-9.-]+)?"$',
        constants, re.MULTILINE,
    )
    assert f'theme-studio-locales.js?v={RELEASE_VERSION}' in panel
    assert f'theme-studio-textures.js?v={RELEASE_VERSION}' in panel
    assert f'theme-studio-css-library.js?v={RELEASE_VERSION}' in panel
    assert f'theme-studio-device-preview.js?v={RELEASE_VERSION}' in panel
    assert f'THEME_STUDIO_EFFECTS_VERSION = "{RELEASE_VERSION}"' in effects
    assert f'theme-studio-textures.js?v={RELEASE_VERSION}' in effects
    assert f'THEME_STUDIO_CLOCK_CARD_VERSION = "{RELEASE_VERSION}"' in clock_card
    assert f'THEME_STUDIO_DEVICE_CARDS_VERSION = "{RELEASE_VERSION}"' in device_cards
    assert f'./locales/de.js?v={RELEASE_VERSION}' in locales
    assert f'./locales/en.js?v={RELEASE_VERSION}' in locales
    assert f'./locales/fr.js?v={RELEASE_VERSION}' in locales
    assert f'./locales/es.js?v={RELEASE_VERSION}' in locales
    assert f'theme-studio-locales.js?v={RELEASE_VERSION}' in card_base
    assert "EFFECTS_MODULE_URL = (" in setup
    assert "CLOCK_CARD_MODULE_URL = (" in setup
    assert "DEVICE_CARDS_MODULE_URL = (" in setup
    assert "def _register_effects_module(hass: HomeAssistant)" in setup
    assert "frontend.remove_extra_js_url(hass, url)" in setup
    assert "frontend.add_extra_js_url(hass, EFFECTS_MODULE_URL)" in setup
    assert "frontend.add_extra_js_url(hass, CLOCK_CARD_MODULE_URL)" in setup
    assert "frontend.add_extra_js_url(hass, DEVICE_CARDS_MODULE_URL)" in setup
    assert "DATA_EFFECTS_MODULE_REGISTERED" in setup
    assert "await async_refresh_theme_registry(hass)" in setup
    assert "require_admin=True" in setup

    readmes = (
        (ROOT / "README.md", "Experimental"),
        (ROOT / "docs/README.de.md", "Experimentell"),
        (ROOT / "docs/README.fr.md", "Fonction expérimentale"),
        (ROOT / "docs/README.es.md", "Función experimental"),
    )
    for readme, warning_label in readmes:
        content = readme.read_text(encoding="utf-8")
        assert DOCUMENTED_RELEASE_VERSION in content
        assert warning_label in content
        assert "    extra_module_url:" not in content
        assert "v012/theme-studio-overview-v0121.png" in content
        assert "v011/device-cards-overview-v0110.png" in content
        assert "v011/cover-card-v0111.png" in content
        assert "v011/cover-card-editor-v0111.png" in content
        assert "v011/cover-card-details-v0111.png" in content
        assert "v011/light-card-white-channel-details-v0110.png" in content
        assert "v011/light-card-details-v0110.png" in content


def test_minimum_home_assistant_version_is_covered_by_ci() -> None:
    """The oldest supported Home Assistant release must remain in the test matrix."""

    hacs = json.loads((ROOT / "hacs.json").read_text(encoding="utf-8"))
    workflow_source = (ROOT / ".github/workflows/tests.yml").read_text(
        encoding="utf-8"
    )

    assert f'- "{hacs["homeassistant"]}"' in workflow_source
