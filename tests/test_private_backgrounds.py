from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest
from aiohttp import TCPConnector, ThreadedResolver, web
from aiohttp.test_utils import TestClient, TestServer
from homeassistant.components.http import KEY_AUTHENTICATED
from homeassistant.helpers import network

from custom_components.theme_studio import websocket
from custom_components.theme_studio.private_backgrounds import (
    PrivateBackgroundView,
    css_background_image,
    move_managed_backgrounds,
    upload_filenames,
)


def test_moves_two_managed_images_but_leaves_other_files(tmp_path):
    legacy = tmp_path / "www" / "theme_studio"
    private = tmp_path / "theme_studio" / "backgrounds"
    legacy.mkdir(parents=True)
    names = [f"image_{digit * 32}.jpg" for digit in "123"]
    for name in [*names, "family.jpg"]:
        (legacy / name).write_bytes(name.encode())

    assert move_managed_backgrounds(legacy, private, names[:2]) == []
    for name in names[:2]:
        assert (private / name).read_bytes() == name.encode()
        assert not (legacy / name).exists()
    assert (legacy / names[2]).exists()
    assert (legacy / "family.jpg").exists()
    assert move_managed_backgrounds(legacy, private, names[:2]) == []


def test_conflicting_private_copy_is_not_overwritten(tmp_path):
    legacy, private = tmp_path / "legacy", tmp_path / "private"
    legacy.mkdir()
    private.mkdir()
    name = "background.jpg"
    (legacy / name).write_bytes(b"old")
    (private / name).write_bytes(b"already here")

    assert move_managed_backgrounds(legacy, private, [name]) == [name]
    assert (legacy / name).read_bytes() == b"old"
    assert (private / name).read_bytes() == b"already here"


def test_saved_public_reference_no_longer_generates_a_public_request():
    assert css_background_image("/local/theme_studio/background.jpg?v=42") == (
        "var(--theme-studio-private-background-jpg, none)"
    )
    assert css_background_image("/theme_studio_files/textures/wood-01.webp") == (
        'url("/theme_studio_files/textures/wood-01.webp")'
    )


def test_discovered_files_do_not_count_as_theme_studio_uploads():
    identifier = "a" * 32
    own = f"image_{identifier}.jpg"
    assert upload_filenames([
        {"id": identifier, "filename": own},
        {"id": identifier, "filename": f'image_{"b" * 32}.jpg'},
        {"id": identifier, "filename": "background.jpg"},
    ]) == [own]


@pytest.mark.asyncio
async def test_image_route_denies_anonymous_access_but_allows_signed_in_user(monkeypatch, tmp_path):
    protected = tmp_path / "theme_studio" / "backgrounds"
    protected.mkdir(parents=True)
    identifier = "a" * 32
    name = f"image_{identifier}.jpg"
    payload = b"private test image"
    (protected / name).write_bytes(payload)
    (protected / "background.jpg").write_bytes(b"not in library")
    store = SimpleNamespace(async_load=AsyncMock(return_value={
        "backgrounds": [{"id": identifier, "name": "Test", "filename": name}],
    }))
    monkeypatch.setattr(websocket, "get_background_store", lambda _: store)
    monkeypatch.setattr(network, "get_url", lambda *args, **kwargs: "http://localhost")

    async def executor(func, *args):
        return func(*args)

    hass = SimpleNamespace(
        config=SimpleNamespace(path=lambda *parts: str(tmp_path.joinpath(*parts))),
        data={}, is_stopping=False, async_add_executor_job=executor,
    )

    @web.middleware
    async def simulate_ha_authentication(request, handler):
        request[KEY_AUTHENTICATED] = request.headers.get("Authorization") == "Bearer test-user"
        return await handler(request)

    app = web.Application(middlewares=[simulate_ha_authentication])
    PrivateBackgroundView(hass).register(hass, app, app.router)
    async with TestClient(TestServer(app), connector=TCPConnector(resolver=ThreadedResolver())) as client:
        url = "/api/theme_studio/backgrounds/" + name
        assert (await client.get(url)).status == 401
        headers = {"Authorization": "Bearer test-user"}
        response = await client.get(url, headers=headers)
        assert response.status == 200
        assert response.headers["Cache-Control"] == "private, no-store"
        assert await response.read() == payload
        assert (await client.get("/api/theme_studio/backgrounds/background.jpg", headers=headers)).status == 404
