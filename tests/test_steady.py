"""The shown temperature and heating state, fed with readings the way the mat reports them (every 6 s)."""

from __future__ import annotations

import pytest

from custom_components.catmat.protocol import parse_status
from custom_components.catmat.steady import Steady

from .fake_mqtt import FakeMat

TARGET = 38


class Run:
    def __init__(self) -> None:
        self.steady = Steady()
        self.mat = FakeMat()
        self.now = 1000.0
        self.shown: list[int | None] = []
        self.warming: list[bool] = []

    def feed(self, *readings: int, running: bool = True, target: int = TARGET) -> Run:
        for reading in readings:
            self.mat.running, self.mat.measured, self.mat.target = running, reading, target
            self.now += 6.03
            self.steady.update(parse_status(self.mat.frame()), self.now)
            self.shown.append(self.steady.temperature)
            self.warming.append(self.steady.warming)
        return self


@pytest.fixture
def run() -> Run:
    return Run()


def test_warming_up_shows_every_reading(run: Run) -> None:
    run.feed(25, 26, 28, 31, 34, 36, 37, 38)
    assert run.shown == [25, 26, 28, 31, 34, 36, 37, 38]
    assert run.warming == [True] * 7 + [False]


def test_the_thermostats_saw_tooth_stays_invisible(run: Run) -> None:
    run.feed(36, 37, 38)
    for _ in range(50):
        run.feed(37, 37, 37, 37, 37, 37, 37, 38, 38, 38, 38, 39, 39, 38)
    assert set(run.shown[2:]) == {38}
    assert set(run.warming[2:]) == {False}


def test_a_lasting_difference_of_one_degree_is_shown(run: Run) -> None:
    run.feed(38, *[37] * 12)
    assert run.shown[-1] == 37
    assert run.warming[-1] is False  # still holding, not warming up again


def test_a_real_drop_is_shown_at_once_and_counts_as_warming_up(run: Run) -> None:
    run.feed(38, 36, 37)
    assert run.shown == [38, 36, 37]
    assert run.warming == [False, True, True]


def test_a_new_target_decides_again(run: Run) -> None:
    run.feed(38)
    run.feed(38, target=42)
    assert run.warming[-1] is True
    run.feed(38, target=30)
    assert run.warming[-1] is False


def test_nothing_is_measured_while_off(run: Run) -> None:
    run.feed(45, running=True)
    run.feed(45, 45, running=False)
    assert run.shown == [45, None, None]
    assert run.warming == [False, False, False]


def test_a_new_run_does_not_show_the_reading_of_the_last_one(run: Run) -> None:
    run.feed(45, running=False)
    run.feed(45, 24, 25)
    assert run.shown == [None, None, 24, 25]
    assert run.warming[1:] == [True, True, True]


def test_a_reading_that_really_did_not_change_counts_after_a_few_seconds(run: Run) -> None:
    run.feed(37, running=False)
    run.feed(37, 37, 37)
    assert run.shown == [None, None, None, 37]
