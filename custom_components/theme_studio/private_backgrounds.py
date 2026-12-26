"""Private storage for Theme Studio's managed background images."""

from __future__ import annotations

import json
import re
import shutil
from pathlib import Path
from tempfile import NamedTemporaryFile

from aiohttp import web
from homeassistant.components.http import HomeAssistantView

BACKGROUND_FILENAME = r"(?:background(?:_light|_dark)?|image_[a-f0-9]{32})\.(?:jpg|png|webp)"
PRIVATE_API = "/api/theme_studio/backgrounds"
PRIVATE_DIRECTORY = ("theme_studio", "backgrounds")
MAX_BYTES = 5 * 1024 * 1024
_REFERENCE = re.compile(rf"/local/theme_studio/({BACKGROUND_FILENAME})(?:\?v=[0-9]+)?")
_MIME = {".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}


def background_filename(reference: str) -> str:
    match = _REFERENCE.fullmatch(reference)
    return match[1] if match else ""


def css_background_image(reference: str) -> str:
    """Keep old profile references stable without requesting their public URLs."""
    if filename := background_filename(reference):
        return f"var(--theme-studio-private-{filename.replace('.', '-')}, none)"
    return f"url({json.dumps(reference)})"


def safe_directory(directory: Path) -> bool:
    return directory.resolve() == directory.absolute()


def managed_file(directory: Path, filename: str) -> Path | None:
    if not re.fullmatch(BACKGROUND_FILENAME, filename) or not safe_directory(directory):
        return None
    path = directory / filename
    if path.is_symlink() or not path.is_file() or path.stat().st_size > MAX_BYTES:
        return None
    return path


def upload_filenames(backgrounds: list[dict]) -> list[str]:
    """Distinguish files created by the uploader from files only discovered on disk."""
    return [
        item["filename"]
        for item in backgrounds
        if Path(item["filename"]).stem == f'image_{item["id"]}'
    ]


def move_managed_backgrounds(
    legacy: Path, private: Path, filenames: list[str]
) -> list[str]:
    """Copy, verify and remove only known images; leave anything else in place."""
    if not filenames:
        return []
    if not safe_directory(legacy) or not safe_directory(private):
        return filenames
    failures = []
    for filename in filenames:
        if not re.fullmatch(BACKGROUND_FILENAME, filename):
            continue
        try:
            source = managed_file(legacy, filename)
            if source is None:
                if (legacy / filename).exists() or (legacy / filename).is_symlink():
                    failures.append(filename)
                continue
            private.mkdir(parents=True, exist_ok=True)
            target = private / filename
            if target.is_symlink():
                failures.append(filename)
                continue
            if not target.exists():
                with NamedTemporaryFile(dir=private, delete=False) as temporary:
                    staged = Path(temporary.name)
                    try:
                        with source.open("rb") as stream:
                            shutil.copyfileobj(stream, temporary)
                    except BaseException:
                        temporary.close()
                        staged.unlink(missing_ok=True)
                        raise
                try:
                    if staged.read_bytes() != source.read_bytes():
                        failures.append(filename)
                        continue
                    staged.replace(target)
                finally:
                    staged.unlink(missing_ok=True)
            if managed_file(private, filename) is None or target.read_bytes() != source.read_bytes():
                failures.append(filename)
                continue
            source.unlink()
        except OSError:
            failures.append(filename)
    return failures


class PrivateBackgroundView(HomeAssistantView):
    """Serve managed images to signed-in Home Assistant users."""

    url = PRIVATE_API + "/{filename}"
    name = "api:theme_studio:private_background"
    requires_auth = True

    def __init__(self, hass):
        self.hass = hass

    async def get(self, request: web.Request, filename: str) -> web.Response:
        from .websocket import get_background_store, normalize_saved_backgrounds

        backgrounds = normalize_saved_backgrounds(
            await get_background_store(self.hass).async_load()
        )
        if not any(item["filename"] == filename for item in backgrounds):
            raise web.HTTPNotFound
        directory = Path(self.hass.config.path(*PRIVATE_DIRECTORY))
        legacy = Path(self.hass.config.path("www", "theme_studio"))
        failures = self.hass.data.get("theme_studio", {}).get("background_migration_failures", [])

        def read_image() -> bytes | None:
            path = managed_file(legacy, filename) if filename in failures else None
            path = path or managed_file(directory, filename) or managed_file(legacy, filename)
            return path.read_bytes() if path else None

        try:
            data = await self.hass.async_add_executor_job(read_image)
        except OSError:
            data = None
        if data is None:
            raise web.HTTPNotFound
        return web.Response(
            body=data,
            content_type=_MIME[Path(filename).suffix],
            headers={"Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff"},
        )
