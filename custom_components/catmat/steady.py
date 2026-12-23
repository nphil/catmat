"""The measured temperature and "warming up or holding", without the flicker of the mat's own thermostat.

At its target the mat switches its element every 20 to 40 s and the reading saws up and down by one degree. Shown as it
comes, that was 2000 state changes a day and a status that flipped between heating and idle all night.
"""

from __future__ import annotations

from .const import FIRST_READING_WITHIN, STEADY_AFTER
from .protocol import MatStatus


class Steady:
    def __init__(self) -> None:
        self.temperature: int | None = None
        self.warming = False
        self._was_running: bool | None = None
        self._frozen: int | None = None  # the last run's reading, which a new run still shows at first
        self._frozen_until = 0.0
        self._other: int | None = None  # a reading one degree beside the shown one, and since when
        self._other_since = 0.0

    def update(self, status: MatStatus, now: float) -> None:
        if status.running and self._was_running is False:
            self._frozen, self._frozen_until = status.measured_c, now + FIRST_READING_WITHIN
        self._was_running = status.running
        if status.measured_c != self._frozen or now >= self._frozen_until:
            self._frozen = None
        reading = status.reading_c if self._frozen is None else None
        if reading is None:
            self.temperature = self._other = None
            self.warming = status.running
            return

        target = status.target_c
        if reading >= target:
            self.warming = False
        elif reading <= target - 2 or self.temperature is None:
            self.warming = True

        shown = self.temperature
        if shown is None or self.warming or reading == target or abs(reading - shown) >= 2:
            self.temperature, self._other = reading, None
        elif reading == shown:
            self._other = None
        elif reading != self._other:
            self._other, self._other_since = reading, now
        elif now - self._other_since >= STEADY_AFTER:
            self.temperature, self._other = reading, None
