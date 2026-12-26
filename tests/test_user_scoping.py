"""Tests for per-user Theme Studio settings and generated themes."""

from __future__ import annotations

import asyncio
from copy import deepcopy
from inspect import unwrap
from types import SimpleNamespace
from typing import Any
from unittest.mock import AsyncMock

import pytest
from homeassistant.exceptions import Unauthorized

from custom_components.theme_studio import websocket


class MemoryStore:
    """Asynchronous in-memory Home Assistant storage replacement."""

    def __init__(self, value: dict[str, Any] | None = None) -> None:
        self.value = deepcopy(value)

    async def async_load(self) -> dict[str, Any] | None:
        """Return a stored copy."""

        return deepcopy(self.value)

    async def async_save(self, value: dict[str, Any]) -> None:
        """Persist a copy."""

        self.value = deepcopy(value)


class ResultConnection:
    """Capture one WebSocket result for a Home Assistant administrator."""

    def __init__(self, user_id: str, *, is_admin: bool = True) -> None:
        self.user = SimpleNamespace(id=user_id, is_admin=is_admin)
        self.result: dict[str, Any] | None = None
        self.error: tuple[Any, ...] | None = None

    def send_result(self, _message_id: int, result: dict[str, Any]) -> None:
        """Capture a successful response."""

        self.result = result

    def send_error(self, *error: Any) -> None:
        """Capture an error response."""

        self.error = error


def _state(color: str, *, active: bool = True) -> dict[str, Any]:
    settings = websocket.default_settings()
    settings["dark"]["primaryColor"] = color
    return {
        "settings": settings,
        "profiles": [],
        "active_profile_id": "",
        "theme_studio_active": active,
        "recovery": None,
    }


def test_private_theme_names_are_stable_and_do_not_expose_user_ids() -> None:
    """Generated theme names use a stable pseudonymous identifier."""

    first = websocket.theme_name_for_user("private-user-id")
    second = websocket.theme_name_for_user("private-user-id")
    other = websocket.theme_name_for_user("another-user-id")

    assert first == second
    assert first != other
    assert first.startswith("Theme Studio · ")
    assert "private-user-id" not in first


def test_theme_registry_keeps_active_users_separate() -> None:
    """Each active user receives an independent theme definition."""

    legacy = websocket.default_settings()
    registry = websocket.build_theme_registry(
        legacy,
        {
            "user-a": _state("#112233"),
            "user-b": _state("#abcdef"),
            "user-c": _state("#ff0000", active=False),
        },
    )

    assert "Theme Studio:" in registry
    assert f'{websocket.theme_name_for_user("user-a")}:' in registry
    assert f'{websocket.theme_name_for_user("user-b")}:' in registry
    assert f'{websocket.theme_name_for_user("user-c")}:' not in registry
    assert "user-a" not in registry
    assert "user-b" not in registry
    assert "user-c" not in registry
    assert 'primary-color: "#112233"' in registry
    assert 'primary-color: "#abcdef"' in registry


async def test_admin_save_does_not_change_another_admin(
    monkeypatch: Any,
) -> None:
    """An administrator can apply a design without overwriting another admin."""

    user_store = MemoryStore(
        {"users": {"user-a": _state("#111111"), "user-b": _state("#222222")}}
    )
    connection = ResultConnection("user-a")
    applied = websocket.default_settings()
    applied["dark"]["primaryColor"] = "#abcdef"
    generator = AsyncMock(
        return_value=websocket.theme_name_for_user("user-a")
    )

    monkeypatch.setattr(websocket, "get_user_store", lambda _hass: user_store)
    monkeypatch.setattr(websocket, "get_storage_lock", lambda _hass: asyncio.Lock())
    monkeypatch.setattr(websocket, "async_generate_and_apply_theme", generator)

    await unwrap(websocket.websocket_save_settings)(
        object(),
        connection,  # type: ignore[arg-type]
        {
            "id": 1,
            "settings": applied,
            "previous_theme_studio_active": True,
        },
    )

    assert connection.error is None
    assert connection.result is not None
    assert connection.result["theme"] == websocket.theme_name_for_user("user-a")
    assert user_store.value is not None
    users = user_store.value["users"]
    assert users["user-a"]["settings"]["dark"]["primaryColor"] == "#abcdef"
    assert users["user-b"]["settings"]["dark"]["primaryColor"] == "#222222"


@pytest.mark.parametrize(
    "handler",
    [
        websocket.websocket_save_settings,
        websocket.websocket_restore_default_theme,
        websocket.websocket_restore_last_design,
        websocket.websocket_set_clock_type,
    ],
)
def test_theme_writing_commands_reject_non_admin(handler: Any) -> None:
    """Reject non-admin users before any theme-writing command can run."""

    connection = ResultConnection("regular-user", is_admin=False)

    with pytest.raises(Unauthorized):
        handler(object(), connection, {"id": 1})


async def test_clock_type_is_saved_in_active_design(
    monkeypatch: Any,
) -> None:
    """Changing the clock face updates only the active saved design."""

    active_id = "a" * 32
    other_id = "b" * 32
    active_settings = websocket.default_settings()
    other_settings = websocket.default_settings()
    profiles = [
        {
            "id": active_id,
            "name": "Analog",
            "created_at": "2026-10-18T10:00:00+00:00",
            "updated_at": "2026-10-18T10:00:00+00:00",
            "settings": active_settings,
        },
        {
            "id": other_id,
            "name": "Unverändert",
            "created_at": "2026-10-18T10:00:00+00:00",
            "updated_at": "2026-10-18T10:00:00+00:00",
            "settings": other_settings,
        },
    ]
    state = {
        "settings": active_settings,
        "profiles": profiles,
        "active_profile_id": active_id,
        "theme_studio_active": True,
        "recovery": None,
    }
    user_store = MemoryStore({"users": {"user-a": state}})
    connection = ResultConnection("user-a")
    generator = AsyncMock(
        return_value=websocket.theme_name_for_user("user-a")
    )

    monkeypatch.setattr(websocket, "get_user_store", lambda _hass: user_store)
    monkeypatch.setattr(websocket, "get_storage_lock", lambda _hass: asyncio.Lock())
    monkeypatch.setattr(websocket, "async_generate_and_apply_theme", generator)

    await unwrap(websocket.websocket_set_clock_type)(
        object(),
        connection,  # type: ignore[arg-type]
        {"id": 1, "clock_type": "digital"},
    )

    assert connection.error is None
    assert connection.result is not None
    assert connection.result["clock_type"] == "digital"
    assert user_store.value is not None
    saved = user_store.value["users"]["user-a"]
    assert saved["settings"]["light"]["clockType"] == "digital"
    assert saved["settings"]["dark"]["clockType"] == "digital"
    saved_profiles = {item["id"]: item for item in saved["profiles"]}
    assert saved_profiles[active_id]["settings"]["dark"]["clockType"] == "digital"
    assert saved_profiles[other_id]["settings"]["dark"]["clockType"] == ""
    generator.assert_awaited_once()


async def test_first_user_access_migrates_legacy_data(
    monkeypatch: Any,
) -> None:
    """Existing 0.6.4 settings become the first private user state."""

    legacy = websocket.default_settings()
    legacy["dark"]["primaryColor"] = "#123456"
    user_store = MemoryStore()
    settings_store = MemoryStore(legacy)
    profile_store = MemoryStore({"profiles": []})
    recovery_store = MemoryStore()

    monkeypatch.setattr(websocket, "get_user_store", lambda _hass: user_store)
    monkeypatch.setattr(websocket, "get_store", lambda _hass: settings_store)
    monkeypatch.setattr(websocket, "get_profile_store", lambda _hass: profile_store)
    monkeypatch.setattr(websocket, "get_recovery_store", lambda _hass: recovery_store)

    state, migrated = await websocket.async_load_user_state(object(), "user-a")

    assert migrated is True
    assert state["settings"]["dark"]["primaryColor"] == "#123456"
    assert user_store.value is not None
    assert "user-a" in user_store.value["users"]


def test_background_metadata_rejects_non_admin() -> None:
    """The global background library is visible only to administrators."""

    connection = ResultConnection("regular-user", is_admin=False)

    with pytest.raises(Unauthorized):
        websocket.websocket_get_backgrounds(
            object(),
            connection,
            {"id": 1, "type": "theme_studio/get_backgrounds"},
        )


async def test_forced_gallery_refresh_rejects_non_admin() -> None:
    """Only administrators can bypass the normal gallery cache."""

    connection = ResultConnection("regular-user", is_admin=False)

    with pytest.raises(Unauthorized):
        await unwrap(websocket.websocket_get_gallery_designs)(
            object(),
            connection,  # type: ignore[arg-type]
            {
                "id": 1,
                "type": "theme_studio/get_gallery_designs",
                "refresh": True,
            },
        )


async def test_standalone_card_design(monkeypatch: pytest.MonkeyPatch) -> None:
    """Save, reload, apply a global profile and reset without touching another user."""
    store = MemoryStore({"users": {
        "a": _state("#111111", active=False),
        "b": _state("#222222", active=False),
    }})
    generator = AsyncMock(return_value="Theme Studio")
    monkeypatch.setattr(websocket, "get_user_store", lambda _hass: store)
    monkeypatch.setattr(websocket, "async_generate_and_apply_theme", generator)
    conn = ResultConnection("a")
    design = {
        "id": "abcdef012345", "target": "0123456789abcdef", "enabled": True,
        "style": "tech-frame", "backgroundType": "waves", "backgroundColor": "",
        "backgroundImage": "", "backgroundOpacity": 72, "backgroundDarkening": 20,
        "textColor": "", "iconColor": "",
    }
    msg = {"id": 1, "settings": websocket.default_settings(), "card_design": design,
           "theme_in_use": False}
    save = unwrap(websocket.websocket_save_settings)
    load = unwrap(websocket.websocket_card_designs)
    await save(object(), conn, msg)
    assert conn.error is None
    assert store.value["users"]["a"]["theme_studio_active"] is False
    assert store.value["users"]["a"]["settings"]["dark"]["primaryColor"] == "#111111"
    generator.assert_not_awaited()
    await load(object(), conn, {"id": 2})
    assert design["target"] in conn.result["css"]
    assert "tech-frame" in conn.result["css"]
    other = ResultConnection("b")
    await load(object(), other, {"id": 3})
    assert other.result == {"css": ""}
    await save(object(), conn, {"id": 4, "settings": websocket.default_settings(),
                                "preserve_card_designs": True})
    assert conn.result["settings"]["effects"]["cardDesigns"] == [design]
    generator.assert_awaited_once()
    design["enabled"] = False
    await save(object(), conn, msg)
    await load(object(), conn, {"id": 5})
    assert conn.result == {"css": ""}
    generator.assert_awaited_once()
