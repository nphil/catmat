"""Every user-visible key the code can produce has a string, and the two string files agree."""

from __future__ import annotations

import json
from pathlib import Path
import re

from homeassistant.helpers import entity_registry as er

PACKAGE = Path(__file__).parents[1] / "custom_components" / "catmat"
STRINGS = json.loads((PACKAGE / "strings.json").read_text())


def test_translations_file_is_a_copy_of_strings() -> None:
    assert (PACKAGE / "translations" / "en.json").read_bytes() == (PACKAGE / "strings.json").read_bytes()


async def test_every_entity_has_a_name_and_an_icon(hass, entry) -> None:
    icons = json.loads((PACKAGE / "icons.json").read_text())["entity"]
    for reg in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id):
        assert "name" in STRINGS["entity"][reg.domain][reg.translation_key], reg.entity_id
        assert "default" in icons[reg.domain][reg.translation_key], reg.entity_id


def _entity_keys() -> set[str]:
    return {key for platform in STRINGS["entity"].values() for key in platform}


def test_every_option_is_translated() -> None:
    from custom_components.catmat.const import DISPLAY_UNIT_OPTIONS, QUICK_LOOK_OPTIONS, SCHEDULE_REPEAT_OPTIONS, Connection

    assert set(STRINGS["entity"]["sensor"]["connection"]["state"]) == set(Connection)
    select = STRINGS["entity"]["select"]
    assert set(select["schedule_repeat"]["state"]) == set(SCHEDULE_REPEAT_OPTIONS)
    assert set(select["display_unit"]["state"]) == set(DISPLAY_UNIT_OPTIONS)
    assert set(select["quick_look"]["state"]) == set(QUICK_LOOK_OPTIONS)


def test_every_error_and_exception_key_in_the_code_has_text() -> None:
    errors = set(STRINGS["config"]["error"])
    provisioning = (PACKAGE / "provisioning.py").read_text()
    codes = set(re.findall(r'ProvisioningError\(\s*"(\w+)"', provisioning)) | set(re.findall(r'(?:fail_code|timeout_code)="(\w+)"', provisioning))
    flow = (PACKAGE / "config_flow.py").read_text()
    codes |= set(re.findall(r'errors\[\w+\] = "(\w+)"', flow)) | {"unknown"}
    assert codes - errors == set(), codes - errors

    code = "".join(p.read_text() for p in PACKAGE.glob("*.py"))
    keys = set(re.findall(r'translation_key="(\w+)"', code))
    keys |= {"not_confirmed", "controls_not_ready"}  # chosen at run time, in `CatMatDevice._async_change`
    issues = {"not_subscribed", "commands_not_armed"}
    assert set(STRINGS["exceptions"]) == {key for key in keys if key not in _entity_keys()} - issues
    assert set(STRINGS["issues"]) == issues
    for reason in ("already_configured", "no_devices_found", "reconfigure_successful"):
        assert reason in STRINGS["config"]["abort"]
