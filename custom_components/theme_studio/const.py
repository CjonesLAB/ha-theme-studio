"""Constants for Theme Studio."""

DOMAIN = "theme_studio"
NAME = "Theme Studio"
VERSION = "0.12.2-beta.1"
FRONTEND_REVISION = "0.12.2-beta.1"

GALLERY_BASE_URL = "https://ha-theme-studio.com"
# Use canonical routes: the gallery client intentionally does not follow redirects.
GALLERY_LIST_URL = f"{GALLERY_BASE_URL}/api/designs/"
GALLERY_DOWNLOAD_URL = f"{GALLERY_BASE_URL}/download/"
