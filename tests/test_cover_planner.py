"""Cover planner calendar and conflict behavior."""

from datetime import UTC, datetime, time
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock
from zoneinfo import ZoneInfo

import pytest

from custom_components.theme_studio.cover_planner import (
    PLAN_SCHEMA,
    CoverPlanner,
    minute_commands,
    occurrences,
)


def test_cover_lists_the_linked_devices_manufacturer_and_model(monkeypatch):
    from custom_components.theme_studio import cover_planner

    states = [
        SimpleNamespace(entity_id="cover.terrace", name="Terrace", attributes={}),
        SimpleNamespace(entity_id="cover.virtual", name="Virtual", attributes={}),
    ]
    entry = SimpleNamespace(
        disabled=False, platform="demo", device_id="relay", area_id=None
    )
    relay = SimpleNamespace(
        manufacturer="ELDAT", model="Easywave neo", area_id="terrace"
    )
    monkeypatch.setattr(cover_planner, "Store", Mock())
    monkeypatch.setattr(
        cover_planner.er,
        "async_get",
        lambda _: SimpleNamespace(async_get={"cover.terrace": entry}.get),
    )
    monkeypatch.setattr(
        cover_planner.dr,
        "async_get",
        lambda _: SimpleNamespace(async_get={"relay": relay}.get),
    )
    hass = SimpleNamespace(states=SimpleNamespace(
        async_all=Mock(return_value=states),
        get={state.entity_id: state for state in states}.get,
    ))
    motion = SimpleNamespace(
        planner_reference=Mock(return_value=(None, False)),
        cover_setup_details=Mock(return_value=None),
    )
    planner = CoverPlanner(hass, motion)
    covers = planner.covers()

    assert (
        covers["cover.terrace"]["manufacturer"],
        covers["cover.terrace"]["model"],
    ) == ("ELDAT", "Easywave neo")
    assert (
        covers["cover.virtual"]["manufacturer"],
        covers["cover.virtual"]["model"],
    ) == (None, None)
    hass.states.async_all.reset_mock()
    assert planner.covers("cover.terrace") == {"cover.terrace": covers["cover.terrace"]}
    assert planner.covers("cover.missing") == {}
    hass.states.async_all.assert_not_called()


def verified_store():
    data = None

    def save(value):
        nonlocal data
        data = value

    return SimpleNamespace(
        async_save=AsyncMock(side_effect=save),
        async_load=AsyncMock(side_effect=lambda: data),
    )


async def test_restart_loads_persisted_schedule_and_dispatches_once(monkeypatch):
    from custom_components.theme_studio import cover_planner

    slot = datetime(2026, 11, 23, 6, 30, tzinfo=UTC)
    rule = {
        "id": "morning",
        "name": "Morning",
        "kind": "area",
        "target": "office",
        "mode": "clock",
        "time": "07:30",
        "offset": 0,
        "days": [0],
        "excluded_dates": ["2026-11-30"],
        "position": 70,
        "enabled": True,
    }
    data = {"rules": [rule], "groups": []}
    store = SimpleNamespace(async_load=AsyncMock(return_value=data))
    monkeypatch.setattr(cover_planner, "Store", Mock(return_value=store))
    monkeypatch.setattr(
        cover_planner, "async_track_utc_time_change", Mock(return_value=Mock())
    )
    monkeypatch.setattr(cover_planner.dt_util, "utcnow", lambda: slot)
    planner = CoverPlanner(
        SimpleNamespace(config=SimpleNamespace(time_zone="Europe/Berlin")), None
    )
    planner.covers = lambda entity=None: {
        "cover.office": {"area": "office", "classified": True},
        "cover.manual_only": {"area": "office", "classified": False},
    }
    planner._dispatch = AsyncMock()
    await planner.async_setup()
    await planner.async_tick(slot)
    await planner.async_tick(slot)
    await planner.async_tick(slot.replace(day=30))
    planner._dispatch.assert_awaited_once_with("cover.office", 70)


def test_fixed_schedule_uses_local_weekday_and_runs_only_once_on_fall_back():
    zone = ZoneInfo("Europe/Berlin")
    rule = {"days": [6], "mode": "clock", "time": "02:30"}
    start = datetime(2026, 10, 25, tzinfo=UTC)
    actual = occurrences(rule, start, 1, zone, lambda *_: None)
    assert actual == [datetime(2026, 10, 25, 0, 30, tzinfo=UTC)]


def test_excluding_one_local_date_keeps_the_following_week():
    zone = ZoneInfo("Europe/Berlin")
    rule = {
        "days": [4],
        "mode": "clock",
        "time": "00:10",
        "excluded_dates": ["2026-11-27"],
    }
    start = datetime(2026, 11, 26, tzinfo=UTC)
    assert occurrences(rule, start, 15, zone, lambda *_: None) == [
        datetime(2026, 12, 3, 23, 10, tzinfo=UTC),
        datetime(2026, 12, 10, 23, 10, tzinfo=UTC),
    ]


def test_solar_offset_can_cross_midnight_without_changing_rule_weekday():
    rule = {"days": [0], "mode": "sunrise", "offset": -120}
    start = datetime(2026, 11, 22, tzinfo=UTC)
    result = occurrences(
        rule,
        start,
        2,
        UTC,
        lambda _, day: datetime.combine(day, time(1, 0, 5), UTC),
    )
    assert result == [datetime(2026, 11, 22, 23, 1, tzinfo=UTC)]


def test_one_time_rule_has_no_second_occurrence_even_on_the_same_weekday():
    zone = ZoneInfo("Europe/Berlin")
    start = datetime(2026, 11, 27, 12, tzinfo=UTC)
    rule = {"once_date": "2026-11-27", "days": [], "mode": "clock", "time": "21:30"}
    assert occurrences(rule, start, 15, zone, lambda *_: None) == [
        datetime(2026, 11, 27, 20, 30, tzinfo=UTC)
    ]
    assert (
        occurrences(rule, datetime(2026, 11, 28, tzinfo=UTC), 15, zone, lambda *_: None)
        == []
    )


def test_once_date_is_the_solar_date_even_when_offset_crosses_midnight():
    rule = {"once_date": "2026-11-23", "days": [], "mode": "sunrise", "offset": -120}
    start = datetime(2026, 11, 22, tzinfo=UTC)
    assert occurrences(
        rule,
        start,
        15,
        UTC,
        lambda _, day: datetime.combine(day, time(1, 0, 5), UTC),
    ) == [datetime(2026, 11, 22, 23, 1, tzinfo=UTC)]


def test_once_rule_requires_real_date_and_no_repeating_weekdays():
    import voluptuous as vol

    rule = {
        "id": "once",
        "name": "Once",
        "kind": "entity",
        "target": "cover.door",
        "mode": "clock",
        "time": "21:30",
        "offset": 0,
        "days": [],
        "position": 0,
        "enabled": True,
    }
    plan = {"groups": [], "rules": [{**rule, "once_date": "2026-11-27"}]}
    assert PLAN_SCHEMA(plan) == plan
    for fields in (
        {"once_date": "2026-11-31"},
        {"once_date": "2026-11-27", "days": [4]},
        {"once_date": "2026-11-27", "excluded_dates": ["2026-11-27"]},
        {"days": [4], "excluded_dates": ["2026-11-31"]},
        {},
    ):
        with pytest.raises(vol.Invalid):
            PLAN_SCHEMA({"groups": [], "rules": [{**rule, **fields}]})


def test_overlapping_targets_dispatch_once_and_conflicting_positions_are_skipped():
    assert minute_commands(
        [
            (["cover.one", "cover.two"], 50),
            (["cover.one"], 50),
            (["cover.two"], 0),
        ]
    ) == {"cover.one": 50}


@pytest.fixture
def evening_plan(monkeypatch):
    from custom_components.theme_studio import cover_planner

    monkeypatch.setattr(cover_planner, "Store", Mock())
    monkeypatch.setattr(
        cover_planner.dt_util, "utcnow", lambda: datetime(2026, 11, 27, 12, tzinfo=UTC)
    )
    monkeypatch.setattr(
        cover_planner.ar,
        "async_get",
        Mock(
            return_value=SimpleNamespace(
                async_list_areas=lambda: [SimpleNamespace(id="patio")]
            )
        ),
    )
    planner = CoverPlanner(
        SimpleNamespace(config=SimpleNamespace(time_zone="Europe/Berlin")), None
    )
    covers = {
        "cover.door": {
            "name": "Terrassentür",
            "area": "patio",
            "classified": True,
            "known_position": 0,
            "needs_reference": True,
        }
    }
    planner.covers = lambda entity=None: covers
    rule = {
        "kind": "entity",
        "target": "cover.door",
        "mode": "clock",
        "offset": 0,
        "days": [4],
        "enabled": True,
    }
    planner.plan = {
        "groups": [],
        "rules": [
            {**rule, "id": "open", "name": "Öffnen", "time": "13:15", "position": 100},
            {
                **rule,
                "id": "close",
                "name": "Schließen",
                "time": "21:30",
                "position": 0,
            },
        ],
    }
    return planner, covers


async def test_skip_closing_preserves_the_earlier_opening(evening_plan):
    planner, _ = evening_plan
    summary = planner.entity_summary("cover.door")
    assert summary["next"]["position"] == 100
    closing = summary["next_closing"]
    assert closing == {"at": "2026-11-27T21:30:00+01:00", "position": 0}
    saved = {}

    async def write(data):
        saved.update(data)

    planner._skip_store = SimpleNamespace(
        async_save=write, async_load=AsyncMock(side_effect=lambda: saved)
    )
    result = await planner.set_skip(
        "cover.door", closing["at"], skip=True, closing_only=True
    )
    assert result["next"]["position"] == 100
    assert result["skipped"] == "2026-11-27T20:30:00+00:00"


async def test_failed_plan_write_does_not_replace_the_live_plan(evening_plan):
    planner, _ = evening_plan
    original = planner.plan
    revision = planner.revision
    planner.store = SimpleNamespace(
        async_save=AsyncMock(), async_load=AsyncMock(return_value=original)
    )
    with pytest.raises(OSError):
        await planner.save({**original, "rules": []}, revision)
    assert planner.plan is original
    assert planner.revision == revision


async def test_scheduler_does_not_repeat_a_one_time_rule(evening_plan, monkeypatch):
    from custom_components.theme_studio import cover_planner

    planner, _ = evening_plan
    planner.plan["rules"] = [
        {**planner.plan["rules"][1], "once_date": "2026-11-27", "days": []}
    ]
    slot = datetime(2026, 11, 27, 20, 30, tzinfo=UTC)
    monkeypatch.setattr(cover_planner.dt_util, "utcnow", lambda: slot)
    planner._cancel = Mock()
    planner._dispatch = AsyncMock()
    await planner.async_tick(slot)
    await planner.async_tick(slot)
    slot = datetime(2026, 12, 4, 20, 30, tzinfo=UTC)
    await planner.async_tick(slot)
    planner._dispatch.assert_awaited_once_with("cover.door", 0)


def test_calendar_lists_conflicts_and_missing_reference_without_resolving_a_conflict(
    evening_plan,
):
    planner, covers = evening_plan
    planner.plan["rules"].append(
        {
            **planner.plan["rules"][1],
            "id": "room",
            "name": "Raumfahrt",
            "kind": "area",
            "target": "patio",
            "position": 50,
        }
    )
    calendar = [
        entry
        for entry in planner.preview(covers, calendar=True)
        if entry["at"].startswith("2026-11-27")
    ]
    assert [(e["id"], e["conflicts"], e["needs_reference"]) for e in calendar] == [
        ("open", [], ["cover.door"]),
        ("close", ["cover.door"], []),
        ("room", ["cover.door"], []),
    ]
    assert planner.entity_summary("cover.door")["next"]["position"] == 100


async def test_save_rejects_new_overlap_between_room_and_individual_rule(monkeypatch):
    from custom_components.theme_studio import cover_planner

    store = verified_store()
    monkeypatch.setattr(cover_planner, "Store", Mock(return_value=store))
    monkeypatch.setattr(
        cover_planner.ar,
        "async_get",
        Mock(
            return_value=SimpleNamespace(
                async_list_areas=lambda: [SimpleNamespace(id="patio")]
            )
        ),
    )
    monkeypatch.setattr(
        cover_planner.dt_util, "utcnow", lambda: datetime(2026, 11, 27, 12, tzinfo=UTC)
    )
    planner = CoverPlanner(
        SimpleNamespace(config=SimpleNamespace(time_zone="Europe/Berlin")), None
    )
    planner.covers = lambda entity=None: {
        "cover.door": {"name": "Terrassentür", "area": "patio", "classified": True},
        "cover.window": {"name": "Fenster", "area": None, "classified": True},
    }
    room = {
        "id": "room",
        "name": "Wohnzimmer",
        "kind": "area",
        "target": "patio",
        "mode": "clock",
        "time": "21:30",
        "offset": 0,
        "days": [4],
        "position": 50,
        "enabled": True,
    }
    door = {
        **room,
        "id": "door",
        "name": "Abendfahrt",
        "kind": "entity",
        "target": "cover.door",
        "position": 0,
        "enabled": False,
    }
    await planner.save({"rules": [room, door], "groups": []}, planner.revision)
    previous_revision = planner.revision
    with pytest.raises(cover_planner.PlannerConflict) as caught:
        await planner.save(
            {"rules": [room, {**door, "enabled": True}], "groups": []},
            previous_revision,
        )
    assert caught.value.details == {
        "at": "2026-11-27T21:30:00+01:00",
        "cover": "Terrassentür",
        "rules": [
            {"name": "Abendfahrt", "position": 0},
            {"name": "Wohnzimmer", "position": 50},
        ],
    }
    assert planner.revision == previous_revision
    store.async_save.assert_awaited_once()
    await planner.save(
        {"rules": [room, {**door, "enabled": True, "position": 50}], "groups": []},
        previous_revision,
    )
    assert planner.plan["rules"][1]["enabled"] is True

    group = {"id": "windows", "name": "Fenstergruppe", "members": ["cover.window"]}
    grouped = {
        **door,
        "id": "group",
        "kind": "group",
        "target": "windows",
        "enabled": True,
    }
    plan = {"rules": [*planner.plan["rules"], grouped], "groups": [group]}
    await planner.save(plan, planner.revision)
    with pytest.raises(cover_planner.PlannerConflict) as group_error:
        await planner.save(
            {**plan, "groups": [{**group, "members": ["cover.window", "cover.door"]}]},
            planner.revision,
        )
    assert group_error.value.details["cover"] == "Terrassentür"
    assert planner.plan["groups"][0]["members"] == ["cover.window"]


def test_group_cannot_include_non_cover_entity():
    import voluptuous as vol

    with pytest.raises(vol.Invalid):
        PLAN_SCHEMA(
            {
                "rules": [],
                "groups": [
                    {"id": "group1", "name": "Example", "members": ["light.one"]}
                ],
            }
        )


async def test_inactive_evening_rule_is_visible_but_never_dispatched(monkeypatch):
    from custom_components.theme_studio import cover_planner

    slot = datetime(2026, 11, 27, 20, 30, tzinfo=UTC)
    monkeypatch.setattr(cover_planner.dt_util, "utcnow", lambda: slot)
    monkeypatch.setattr(cover_planner, "Store", Mock())
    planner = CoverPlanner(
        SimpleNamespace(config=SimpleNamespace(time_zone="Europe/Berlin")), None
    )
    planner._cancel = Mock()
    planner._dispatch = AsyncMock()
    covers = {"cover.patio": {"area": "patio", "classified": True}}
    planner.covers = lambda entity=None: covers
    planner.plan["rules"] = [
        {
            "id": "evening",
            "name": "Evening",
            "kind": "entity",
            "target": "cover.patio",
            "mode": "clock",
            "time": "21:30",
            "offset": 0,
            "days": [4],
            "position": 0,
            "enabled": False,
        }
    ]
    entries = planner.inactive_preview(covers)
    assert entries[0]["at"] == "2026-11-27T21:30:00+01:00"
    assert entries[0]["inactive"] is True
    assert planner.entity_summary("cover.patio")["next"] is None
    await planner.async_tick(slot)
    planner._dispatch.assert_not_called()


def test_room_colors_only_accept_hex_values():
    import voluptuous as vol

    valid = {"rules": [], "groups": [], "room_colors": {"office": "#d47e32"}}
    assert PLAN_SCHEMA(valid) == valid
    for color in ("blue", "url(/local/blue)", "#d47e32\n"):
        with pytest.raises(vol.Invalid):
            PLAN_SCHEMA({**valid, "room_colors": {"office": color}})


async def test_room_colors_survive_old_clients_but_can_be_removed(monkeypatch):
    from custom_components.theme_studio import cover_planner

    store = verified_store()
    monkeypatch.setattr(cover_planner, "Store", Mock(return_value=store))
    monkeypatch.setattr(
        cover_planner.ar,
        "async_get",
        Mock(
            return_value=SimpleNamespace(
                async_list_areas=lambda: [SimpleNamespace(id="office")]
            )
        ),
    )
    planner = CoverPlanner(SimpleNamespace(), None)
    planner.covers = lambda entity=None: {}
    base = {"rules": [], "groups": []}
    await planner.save(
        {**base, "room_colors": {"office": "#D47E32", "deleted": "#112233"}},
        planner.revision,
    )
    await planner.save(base, planner.revision)
    assert planner.plan["room_colors"] == {"office": "#d47e32"}
    store.async_save.assert_awaited_with(planner.plan)
    await planner.save({**base, "room_colors": {}}, planner.revision)
    assert planner.plan["room_colors"] == {}


async def test_skip_survives_restart_and_only_suppresses_the_selected_cover_and_slot(
    monkeypatch,
):
    from custom_components.theme_studio import cover_planner

    now = datetime(2026, 11, 23, 6, 29, tzinfo=UTC)
    slot = now.replace(minute=30)
    data = {
        "groups": [],
        "rules": [
            {
                "id": "patio",
                "name": "Patio",
                "kind": "area",
                "target": "patio",
                "mode": "clock",
                "time": "07:30",
                "offset": 0,
                "days": [0, 1],
                "position": 0,
                "enabled": True,
            }
        ],
    }
    stores = {}

    def load_store(_hass, _version, key, **_options):
        values = stores.setdefault(key, {})

        async def load():
            return values.get("data")

        async def save(value):
            values["data"] = value.copy()

        return SimpleNamespace(async_load=load, async_save=save)

    monkeypatch.setattr(cover_planner, "Store", load_store)
    monkeypatch.setattr(
        cover_planner, "async_track_utc_time_change", Mock(return_value=Mock())
    )
    monkeypatch.setattr(cover_planner.dt_util, "utcnow", lambda: now)
    hass = SimpleNamespace(config=SimpleNamespace(time_zone="Europe/Berlin"))

    async def start():
        planner = CoverPlanner(hass, None)
        planner.covers = lambda entity=None: {
            entity: {"area": "patio", "classified": True}
            for entity in ("cover.door", "cover.window")
        }
        planner._dispatch = AsyncMock()
        await planner.async_setup()
        return planner

    planner = await start()
    await planner.store.async_save(data)
    planner.plan = data
    candidate = planner.entity_summary("cover.door")["next"]
    await planner.set_skip("cover.door", candidate["at"], skip=True)
    skipped = planner.entity_summary("cover.door")["skipped"]
    assert datetime.fromisoformat(skipped) == slot
    assert (await planner.set_skip("cover.door", skipped, skip=False))[
        "skipped"
    ] is None
    await planner.set_skip("cover.door", candidate["at"], skip=True)
    planner.close()

    planner = await start()
    now = slot
    await planner.async_tick(slot)
    planner._dispatch.assert_awaited_once_with("cover.window", 0)
    planner._dispatch.reset_mock()
    now += cover_planner.timedelta(days=1)
    await planner.async_tick(now)
    assert {call.args for call in planner._dispatch.await_args_list} == {
        ("cover.door", 0),
        ("cover.window", 0),
    }
