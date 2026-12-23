"""What Home Assistant remembers for the mat, because the mat forgets it in a power cut."""

from __future__ import annotations

from dataclasses import asdict, dataclass, fields
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import DOMAIN
from .protocol import Schedule

_SAVE_DELAY = 5


@dataclass
class Memory:
    schedule: Schedule | None = None
    fahrenheit: bool | None = None
    target: int | None = None  # the target outside Fast heat and Sleep
    fast: bool = False  # Fast heat was on, and the target has not come back from it yet
    restoring: bool = False  # schedule and unit are still to be put back
    look_minutes: int = 0  # between two looks at the temperature while off; 0: never
    looking: bool = False  # switched on for a look, and not known to be off again
    usual_target: int | None = None  # the user's own settings, to put back after a warm-up; None: nothing to put back
    usual_hours: int | None = None
    warm_since: str | None = None  # ISO time the warm-up began
    last_seen: str | None = None  # ISO times; this one is written when Home Assistant stops
    power_cut: str | None = None
    power_back: str | None = None
    restored: bool | None = None  # None: there was nothing to put back
    radio: str | None = None  # version of the mat's Wi-Fi module, read once
    wifi_retry: bool = False  # the module was told to rejoin Wi-Fi quickly


class MemoryStore:
    """`Memory` on disk, one file per mat."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        self._store: Store[dict[str, Any]] = Store(hass, 1, f"{DOMAIN}.{entry_id}")
        self.data = Memory()
        self._saved = asdict(self.data)

    async def async_load(self) -> None:
        if stored := await self._store.async_load():
            known = {field.name for field in fields(Memory)}
            self.data = Memory(**{key: value for key, value in stored.items() if key in known})
            if self.data.schedule is not None:
                self.data.schedule = tuple(self.data.schedule)  # JSON knows only lists
        self._saved = asdict(self.data)

    def save(self) -> None:
        """Write soon, if anything changed since the last call."""
        if (now := asdict(self.data)) != self._saved:
            self._saved = now
            self._store.async_delay_save(lambda: asdict(self.data), _SAVE_DELAY)

    async def async_flush(self) -> None:
        """Write now."""
        self._saved = asdict(self.data)
        await self._store.async_save(self._saved)

    async def async_remove(self) -> None:
        await self._store.async_remove()
