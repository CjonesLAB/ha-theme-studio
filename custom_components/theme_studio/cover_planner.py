"""Local cover schedules, independent of dashboard sessions."""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Callable, Iterable
from datetime import UTC, date, datetime, time, timedelta
from functools import cache
from itertools import groupby
from typing import Any
from uuid import uuid4
from zoneinfo import ZoneInfo

import voluptuous as vol
from homeassistant.auth.permissions.const import POLICY_CONTROL, POLICY_READ
from homeassistant.components import websocket_api
from homeassistant.components.cover import CoverEntityFeature
from homeassistant.core import CoreState, HomeAssistant
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_utc_time_change
from homeassistant.helpers.storage import Store
from homeassistant.helpers.sun import get_astral_event_date
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .cover_motion import PLANNER_COVER_CLASSES, CoverMotionManager

DATA_PLANNER = "cover_planner"
_LOGGER = logging.getLogger(__name__)
_ID = vol.Match(r"^[a-z0-9_]{1,100}$")
_COVER = vol.Match(r"^cover\.[a-z0-9_]{1,200}$")
_CLOCK = vol.Match(r"^(?:[01][0-9]|2[0-3]):[0-5][0-9]$")
_NAME = vol.All(str, str.strip, vol.Length(min=1, max=80))


def _calendar_date(value: str) -> str:
    try:
        date.fromisoformat(value)
    except ValueError as error:
        raise vol.Invalid("Invalid calendar date") from error
    return value


_DATE = vol.All(vol.Match(r"^[0-9]{4}-[0-9]{2}-[0-9]{2}\Z"), _calendar_date)


def _validate_repeat(rule: dict) -> dict:
    if "once_date" in rule:
        if rule["days"]:
            raise vol.Invalid("A one-time rule may not repeat on weekdays")
        if rule.get("excluded_dates"):
            raise vol.Invalid("A one-time rule cannot have excluded dates")
    elif not rule["days"]:
        raise vol.Invalid("Weekly rule requires weekdays")
    return rule


_RULE = {
    vol.Required("id"): _ID,
    vol.Required("name"): _NAME,
    vol.Required("kind"): vol.In(("entity", "area", "group")),
    vol.Required("target"): vol.Any(_ID, _COVER),
    vol.Required("mode"): vol.In(("clock", "sunrise", "sunset")),
    vol.Required("time"): _CLOCK,
    vol.Required("offset"): vol.All(int, vol.Range(min=-180, max=180)),
    vol.Required("days"): vol.All(
        [vol.All(int, vol.Range(min=0, max=6))], vol.Length(max=7)
    ),
    vol.Optional("once_date"): _DATE,
    vol.Optional("excluded_dates"): vol.All([_DATE], vol.Length(max=512), vol.Unique()),
    vol.Required("position"): vol.All(int, vol.Range(min=0, max=100)),
    vol.Required("enabled"): bool,
}
_GROUP = {
    vol.Required("id"): _ID,
    vol.Required("name"): _NAME,
    vol.Required("members"): vol.All([_COVER], vol.Length(min=1, max=64)),
}
_ROOM_COLORS = vol.All({_ID: vol.Match(r"^#[0-9a-fA-F]{6}\Z")}, vol.Length(max=512))
PLAN_SCHEMA = vol.Schema(
    {
        vol.Required("rules"): vol.All(
            [vol.All(_RULE, _validate_repeat)], vol.Length(max=96)
        ),
        vol.Required("groups"): vol.All([_GROUP], vol.Length(max=32)),
        vol.Optional("room_colors"): _ROOM_COLORS,
    }
)
_MINUTE = timedelta(minutes=1)
_SKIP_SLOTS = vol.Schema({_COVER: vol.All(int, vol.Range(min=0))})


def occurrences(
    rule: dict,
    start: datetime,
    days: int,
    zone: ZoneInfo,
    sun: Callable[[str, date], datetime | None],
) -> list[datetime]:
    """Return UTC minute slots in the requested interval, inclusive at start."""
    end = start + timedelta(days=days)
    first = start.astimezone(zone).date()
    once = rule.get("once_date")
    excluded = set(rule.get("excluded_dates", ()))
    if once:
        selected = date.fromisoformat(once)
        # A solar offset may place the movement one local day before or after its date.
        if not -1 <= (selected - first).days <= days + 1:
            return []
        dates = (selected,)
    else:
        dates = (first + timedelta(days=delta) for delta in range(-1, days + 2))
    results = set()
    for day in dates:
        if not once and day.weekday() not in rule["days"]:
            continue
        if rule["mode"] == "clock":
            local = datetime.combine(day, time.fromisoformat(rule["time"]), zone)
            instant = local.astimezone(UTC)
            # Do not silently move a nonexistent wall-clock time forward.
            if instant.astimezone(zone).replace(tzinfo=None) != local.replace(
                tzinfo=None
            ):
                continue
        else:
            event = sun(rule["mode"], day)
            if event is None:
                continue
            event = event.astimezone(UTC) + timedelta(minutes=rule["offset"])
            instant = event.replace(second=0, microsecond=0)
            if instant < event:
                instant += _MINUTE
        if start <= instant < end:
            # The calendar shows the actual local departure date, including solar offsets.
            if excluded and instant.astimezone(zone).date().isoformat() in excluded:
                continue
            results.add(instant)
    return sorted(results)


def minute_commands(
    targets: Iterable[tuple[Iterable[str], int]],
) -> dict[str, int]:
    """Deduplicate equal requests and skip conflicting destinations."""
    positions: dict[str, set[int]] = {}
    for entities, position in targets:
        for entity in entities:
            positions.setdefault(entity, set()).add(position)
    return {
        entity: next(iter(values))
        for entity, values in positions.items()
        if len(values) == 1
    }


class PlannerConflict(ValueError):
    """A proposed plan would add opposing targets for a cover."""

    def __init__(self, details: dict) -> None:
        super().__init__("Conflicting scheduled cover positions")
        self.details = details


class CoverPlanner:
    """Persist configurations and dispatch at most one action per cover and slot."""

    def __init__(self, hass: HomeAssistant, motion: CoverMotionManager) -> None:
        self.hass = hass
        self.motion = motion
        self.store = Store(hass, 1, f"{DOMAIN}.cover_planner", atomic_writes=True)
        self._skip_store = Store(
            hass, 1, f"{DOMAIN}.cover_planner_skips", atomic_writes=True
        )
        self._skip_slots: dict[str, int] = {}
        self.plan: dict = {"rules": [], "groups": []}
        self.revision = uuid4().int & ((1 << 48) - 1)
        self._lock = asyncio.Lock()
        self._last_slot: datetime | None = None
        self._cancel: Callable[[], None] | None = None
        self._running: set[str] = set()

    async def async_setup(self) -> None:
        """Load saved rules and attach the UTC minute callback."""
        stored = await self.store.async_load()
        if stored is not None:
            self.plan = PLAN_SCHEMA(stored)
        skips = await self._skip_store.async_load()
        if skips is not None:
            self._skip_slots = _SKIP_SLOTS(skips.get("slots", {}))
        # https://contributors.home-assistant.io/core/integrations/events/
        self._cancel = async_track_utc_time_change(self.hass, self.async_tick, second=0)

    def close(self) -> None:
        """Disable future scheduled calls."""
        if self._cancel is not None:
            self._cancel()
            self._cancel = None

    def covers(self, entity: str | None = None) -> dict[str, dict]:
        """Return schedulable covers with entity-level area overrides."""
        entities = er.async_get(self.hass)
        devices = dr.async_get(self.hass)
        result = {}
        states = (
            self.hass.states.async_all("cover")
            if entity is None
            else (self.hass.states.get(entity),)
        )
        for state in states:
            if state is None:
                continue
            if state.attributes.get("device_class") not in PLANNER_COVER_CLASSES:
                continue
            item = entities.async_get(state.entity_id)
            if item is not None and (item.disabled or item.platform == "group"):
                continue
            device = (
                devices.async_get(item.device_id) if item and item.device_id else None
            )
            position = state.attributes.get("current_position")
            native_position = isinstance(position, (int, float))
            features = int(state.attributes.get("supported_features", 0) or 0)
            can_set_position = bool(features & CoverEntityFeature.SET_POSITION)
            required = (
                CoverEntityFeature.OPEN
                | CoverEntityFeature.CLOSE
                | CoverEntityFeature.STOP
            )
            needs_reference = False
            if not native_position:
                position, has_reference = self.motion.planner_reference(state.entity_id)
                needs_reference = not can_set_position and (
                    position is None or not has_reference
                )
            result[state.entity_id] = {
                "name": state.name,
                "classified": state.attributes.get("device_class") is not None,
                "area": (item.area_id if item else None)
                or (device.area_id if device else None),
                "manufacturer": device.manufacturer if device else None,
                "model": device.model if device else None,
                "known_position": position,
                "needs_reference": needs_reference,
                "native_position": can_set_position,
                "position_feedback": native_position,
                "supports_setup": (features & required) == required,
                "setup": self.motion.cover_setup_details(state.entity_id),
            }
        return result

    def targets(
        self, rule: dict, covers: dict, groups: list[dict] | None = None
    ) -> set[str]:
        """Resolve rules by entity, area, or local group."""
        target = rule["target"]
        if rule["kind"] == "entity":
            return {target} & covers.keys()
        if rule["kind"] == "area":
            return {
                entity
                for entity, row in covers.items()
                if row["area"] == target and row["classified"]
            }
        return {
            entity
            for group in (self.plan["groups"] if groups is None else groups)
            if group["id"] == target
            for entity in group["members"]
            if entity in covers
        }

    def _schedule(
        self,
        start: datetime,
        days: int,
        covers: dict,
        *,
        enabled: bool = True,
        plan: dict | None = None,
    ):
        zone = dt_util.get_time_zone(self.hass.config.time_zone) or UTC
        if plan is None:
            plan = self.plan

        @cache
        def sun(mode: str, day: date) -> datetime | None:
            return get_astral_event_date(self.hass, mode, day)

        for rule in plan["rules"]:
            if rule["enabled"] != enabled or not (
                targets := self.targets(rule, covers, plan["groups"])
            ):
                continue
            for at in occurrences(rule, start, days, zone, sun):
                yield at, rule, targets

    def _conflicting_slots(self, plan: dict, covers: dict, start: datetime):
        scheduled = sorted(
            self._schedule(start, 15, covers, plan=plan), key=lambda item: item[0]
        )
        for at, events in groupby(scheduled, key=lambda item: item[0]):
            rows = list(events)
            if len({rule["position"] for _, rule, _ in rows}) < 2:
                continue
            by_cover: dict[str, list[dict]] = {}
            for _, rule, targets in rows:
                for entity in targets:
                    by_cover.setdefault(entity, []).append(rule)
            for entity, rules in sorted(by_cover.items()):
                if len({rule["position"] for rule in rules}) > 1:
                    yield (at, entity), rules

    def _check_new_conflicts(self, plan: dict, covers: dict) -> None:
        start = dt_util.utcnow().replace(second=0, microsecond=0)
        if all(plan[key] == self.plan[key] for key in ("rules", "groups")):
            return
        old = None
        for (at, entity), rules in self._conflicting_slots(plan, covers, start):
            if old is None:
                old = {
                    slot: {(rule["id"], rule["position"]) for rule in rows}
                    for slot, rows in self._conflicting_slots(self.plan, covers, start)
                }
            previous = old.get((at, entity), set())
            ordered = sorted(rules, key=lambda rule: rule["id"])
            first = next(
                (
                    rule
                    for rule in ordered
                    if (rule["id"], rule["position"]) not in previous
                ),
                None,
            )
            if first is None:
                continue
            zone = dt_util.get_time_zone(self.hass.config.time_zone) or UTC
            second = next(
                rule for rule in ordered if rule["position"] != first["position"]
            )
            raise PlannerConflict(
                {
                    "at": at.astimezone(zone).isoformat(),
                    "cover": covers[entity]["name"],
                    "rules": [
                        {key: rule[key] for key in ("name", "position")}
                        for rule in (first, second)
                    ],
                }
            )

    def preview(
        self, covers: dict, entity: str | None = None, *, calendar: bool = False
    ) -> list[dict]:
        """Preview this and next week; dashboard cards only need the next trip."""
        zone = dt_util.get_time_zone(self.hass.config.time_zone) or UTC
        days = 8 if entity else 15
        scheduled = sorted(
            (
                item
                for item in self._schedule(dt_util.utcnow(), days, covers)
                if entity is None or entity in item[2]
            ),
            key=lambda item: item[0],
        )
        preview = []
        for at, events in groupby(scheduled, key=lambda item: item[0]):
            rows = list(events)
            commands = minute_commands(
                (targets, rule["position"]) for _, rule, targets in rows
            )
            for _, rule, targets in rows:
                conflicts = (
                    {target for target in targets if target not in commands}
                    if calendar
                    else set()
                )
                eligible = {
                    target
                    for target in targets
                    if commands.get(target) == rule["position"]
                    and self._skip_slots.get(target) != int(at.timestamp())
                }
                visible = eligible | conflicts
                if visible and (entity is None or entity in visible):
                    preview.append(
                        {
                            "at": at.astimezone(zone).isoformat(),
                            "id": rule["id"],
                            "name": rule["name"],
                            "position": rule["position"],
                            "mode": rule["mode"],
                            **({"eligible": sorted(visible)} if entity is None else {}),
                            **(
                                {
                                    "conflicts": sorted(conflicts),
                                    "needs_reference": sorted(
                                        target
                                        for target in eligible
                                        if covers[target].get("needs_reference")
                                    ),
                                }
                                if calendar
                                else {}
                            ),
                        }
                    )
        return preview

    def inactive_preview(self, covers: dict) -> list[dict]:
        """Show disabled rules in the planner without making them executable."""
        zone = dt_util.get_time_zone(self.hass.config.time_zone) or UTC
        return [
            {
                "at": at.astimezone(zone).isoformat(),
                "id": rule["id"],
                "name": rule["name"],
                "position": rule["position"],
                "mode": rule["mode"],
                "eligible": sorted(targets),
                "inactive": True,
            }
            for at, rule, targets in self._schedule(
                dt_util.utcnow(), 15, covers, enabled=False
            )
        ]

    def entity_summary(self, entity: str) -> dict:
        """Expose the next executable trip and any skipped slot for one cover."""
        # All rules still compete for this cover, but unrelated covers do not
        # need registry lookups or occurrence generation for a card summary.
        covers = self.covers(entity)
        preview = [
            {key: entry[key] for key in ("at", "position")}
            for entry in self.preview(covers, entity)
        ]
        predicted = covers.get(entity, {}).get("known_position")
        closing = None
        for entry in preview:
            target = entry["position"]
            if target < (100 if predicted is None else predicted):
                closing = entry
                break
            predicted = target
        skipped = self._skip_slots.get(entity, 0)
        return {
            "next": preview[0] if preview else None,
            "next_closing": closing,
            "skipped": datetime.fromtimestamp(skipped, UTC).isoformat()
            if skipped > dt_util.utcnow().timestamp()
            else None,
        }

    async def set_skip(
        self, entity: str, at: str, *, skip: bool, closing_only: bool = False
    ) -> dict:
        """Change only the next confirmed slot. Do not dispatch or edit rules."""
        async with self._lock:
            now = dt_util.utcnow().timestamp()
            slots = {
                key: value for key, value in self._skip_slots.items() if value > now
            }
            summary = self.entity_summary(entity)
            if skip:
                if summary["skipped"] is not None:
                    if datetime.fromisoformat(at) == datetime.fromisoformat(
                        summary["skipped"]
                    ):
                        return summary
                    raise vol.Invalid("A skip is already set")
                candidate = summary["next_closing" if closing_only else "next"]
                if candidate is None or candidate["at"] != at:
                    raise vol.Invalid("The next slot changed")
                slots[entity] = int(datetime.fromisoformat(at).timestamp())
            elif summary["skipped"] != at:
                raise vol.Invalid("The skipped slot changed")
            else:
                slots.pop(entity, None)
            await self._save_verified(self._skip_store, {"slots": slots})
            self._skip_slots = slots
            return self.entity_summary(entity)

    async def save(self, plan: dict, revision: int) -> None:
        """Validate and persist an admin's entire edited plan atomically."""
        async with self._lock:
            if revision != self.revision:
                raise vol.Invalid("Plan changed")
            covers = self.covers()
            groups = {group["id"] for group in plan["groups"]}
            rules = {rule["id"] for rule in plan["rules"]}
            if len(groups) != len(plan["groups"]) or len(rules) != len(plan["rules"]):
                raise vol.Invalid("Duplicate IDs")
            areas = {row.id for row in ar.async_get(self.hass).async_list_areas()}
            previous_groups = {g["id"]: set(g["members"]) for g in self.plan["groups"]}
            previous_rules = {
                r["id"]: (r["kind"], r["target"]) for r in self.plan["rules"]
            }
            for group in plan["groups"]:
                if (
                    set(group["members"])
                    - covers.keys()
                    - previous_groups.get(group["id"], set())
                ):
                    raise vol.Invalid("Invalid group member")
            options = {"entity": covers, "area": areas, "group": groups}
            for rule in plan["rules"]:
                kind, target = rule["kind"], rule["target"]
                if target not in options[kind] and (
                    kind == "group" or previous_rules.get(rule["id"]) != (kind, target)
                ):
                    raise vol.Invalid("Invalid rule target")
            self._check_new_conflicts(plan, covers)
            # Saves from older clients must preserve the planner's room colors.
            colors = plan.get("room_colors", self.plan.get("room_colors"))
            if colors is not None:
                plan = {
                    **plan,
                    "room_colors": {
                        area_id: color.lower()
                        for area_id, color in _ROOM_COLORS(colors).items()
                        if area_id in areas
                    },
                }
            await self._save_verified(self.store, plan)
            self.plan = plan
            self.revision += 1

    async def _save_verified(self, store: Store, data: dict) -> None:
        # Store logs some write errors without raising and defers writes during shutdown.
        if getattr(self.hass, "state", None) is CoreState.stopping:
            raise OSError("Home Assistant is stopping")
        await store.async_save(data)
        if (
            getattr(self.hass, "state", None) is CoreState.stopping
            or await store.async_load() != data
        ):
            raise OSError("Could not confirm planner storage")

    async def async_tick(self, now: datetime) -> None:
        """Dispatch only the current slot; never replay missed motor commands."""
        slot = now.astimezone(UTC).replace(second=0, microsecond=0)
        async with self._lock:
            if dt_util.utcnow() >= slot + _MINUTE:
                return
            if self._last_slot is not None and slot <= self._last_slot:
                return
            self._last_slot = slot
            if not self.plan["rules"] or self._cancel is None:
                return
            commands = minute_commands(
                (targets, rule["position"])
                for at, rule, targets in self._schedule(slot, 1, self.covers())
                if at == slot
            )
            timestamp = int(slot.timestamp())
            for entity in list(commands):
                if self._skip_slots.get(entity) == timestamp:
                    del commands[entity]
        await asyncio.gather(
            *(self._dispatch(entity, pos) for entity, pos in commands.items())
        )

    async def _dispatch(self, entity: str, position: int) -> None:
        state = self.hass.states.get(entity)
        if (
            self._cancel is None
            or entity in self._running
            or state is None
            or state.state in {"unavailable", "unknown", "opening", "closing"}
            or state.attributes.get("device_class") not in PLANNER_COVER_CLASSES
        ):
            return
        self._running.add(entity)
        try:
            features = state.attributes.get("supported_features", 0)
            if features & CoverEntityFeature.SET_POSITION:
                # https://contributors.home-assistant.io/core/entities/cover/
                if state.attributes.get("current_position") != position:
                    await self.hass.services.async_call(
                        "cover",
                        "set_cover_position",
                        {"entity_id": entity, "position": position},
                        blocking=True,
                    )
            elif not isinstance(state.attributes.get("current_position"), (int, float)):
                await self.motion.async_start_planned(entity, position)
            elif position in (0, 100):
                opening = position == 100
                feature = (
                    CoverEntityFeature.OPEN if opening else CoverEntityFeature.CLOSE
                )
                if (
                    features & feature
                    and state.attributes["current_position"] != position
                ):
                    await self.hass.services.async_call(
                        "cover",
                        "open_cover" if opening else "close_cover",
                        {"entity_id": entity},
                        blocking=True,
                    )
        except Exception:  # noqa: BLE001 - One faulty cover must not interrupt the group.
            _LOGGER.exception("Scheduled cover action failed: %s", entity)
        finally:
            self._running.discard(entity)


# https://contributors.home-assistant.io/frontend/extending/websocket-api/
@websocket_api.websocket_command(
    {
        vol.Required("type"): "theme_studio/planner/get",
        vol.Optional("entity"): _COVER,
    }
)
@websocket_api.async_response
async def _ws_get(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    entity = msg.get("entity")
    user = connection.user
    if user is None or (
        not user.is_admin
        and (not entity or not user.permissions.check_entity(entity, POLICY_READ))
    ):
        connection.send_error(msg["id"], "unauthorized", "Planner access denied")
        return
    planner = hass.data[DOMAIN].get(DATA_PLANNER)
    if planner is None:
        connection.send_error(msg["id"], "not_ready", "Planner not loaded")
        return
    if entity:
        # Entity-scoped card data includes neither group nor rule names.
        connection.send_result(
            msg["id"],
            {
                **planner.entity_summary(entity),
                "can_skip": user.permissions.check_entity(entity, POLICY_CONTROL),
            },
        )
        return
    covers = planner.covers()
    areas = ar.async_get(hass).async_list_areas()
    calendar = planner.preview(covers, calendar=True)
    preview = []
    for entry in calendar:
        eligible = sorted(set(entry["eligible"]) - set(entry["conflicts"]))
        if eligible:
            preview.append(
                {
                    **{
                        key: entry[key]
                        for key in ("at", "id", "name", "position", "mode")
                    },
                    "eligible": eligible,
                }
            )
    connection.send_result(
        msg["id"],
        {
            **planner.plan,
            "revision": planner.revision,
            "covers": covers,
            "areas": {area.id: area.name for area in areas},
            "area_media": {
                area.id: {"picture": area.picture, "icon": area.icon} for area in areas
            },
            "preview": preview,
            "calendar_preview": calendar,
            "inactive_preview": planner.inactive_preview(covers),
            "time_zone": hass.config.time_zone,
        },
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "theme_studio/planner/save",
        vol.Required("plan"): PLAN_SCHEMA,
        vol.Required("revision"): int,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_save(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    planner = hass.data[DOMAIN].get(DATA_PLANNER)
    if planner is None:
        connection.send_error(msg["id"], "not_ready", "Planner not loaded")
        return
    try:
        await planner.save(msg["plan"], msg["revision"])
    except PlannerConflict as error:
        # https://contributors.home-assistant.io/core/internals/websocket-api/#results-and-errors
        connection.send_message(
            {
                "id": msg["id"],
                "type": "result",
                "success": False,
                "error": {
                    "code": "planner_conflict",
                    "message": str(error),
                    "conflict": error.details,
                },
            }
        )
        return
    except vol.Invalid:
        connection.send_error(
            msg["id"], "invalid_plan", "Invalid or changed planner configuration"
        )
        return
    except OSError:
        connection.send_error(
            msg["id"], "save_failed", "Could not confirm planner storage"
        )
        return
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "theme_studio/planner/skip",
        vol.Required("entity"): _COVER,
        vol.Required("at"): vol.All(str, vol.Length(min=1, max=40)),
        vol.Required("skip"): bool,
        vol.Optional("closing_only", default=False): bool,
    }
)
@websocket_api.async_response
async def _ws_skip(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    entity = msg["entity"]
    if connection.user is None or not connection.user.permissions.check_entity(
        entity, POLICY_CONTROL
    ):
        connection.send_error(msg["id"], "unauthorized", "Planner access denied")
        return
    planner = hass.data[DOMAIN].get(DATA_PLANNER)
    if planner is None:
        connection.send_error(msg["id"], "not_ready", "Planner not loaded")
        return
    try:
        summary = await planner.set_skip(
            entity, msg["at"], skip=msg["skip"], closing_only=msg["closing_only"]
        )
    except (ValueError, vol.Invalid):
        connection.send_error(msg["id"], "slot_changed", "The planner slot changed")
        return
    except OSError:
        connection.send_error(
            msg["id"], "save_failed", "Could not save the planner skip"
        )
        return
    connection.send_result(msg["id"], {**summary, "can_skip": True})


def register_planner_commands(hass: HomeAssistant) -> None:
    """Register the admin editor and entity-scoped dashboard read endpoint."""
    websocket_api.async_register_command(hass, _ws_get)
    websocket_api.async_register_command(hass, _ws_save)
    websocket_api.async_register_command(hass, _ws_skip)
