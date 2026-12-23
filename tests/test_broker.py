"""The embedded MQTT server, exercised through real sockets with an independent client."""

from __future__ import annotations

import asyncio
import socket

import pytest

from custom_components.catmat import broker as broker_module
from custom_components.catmat.broker import CatMatBroker, DeviceLink, topic_matches

from .fake_mqtt import MqttClient

CMD = "catmat/aabbccddeeff/command"
STATUS = "catmat/aabbccddeeff/status"


@pytest.fixture(autouse=True)
def _sockets(socket_enabled) -> None:
    """These tests use real loopback sockets."""


class Recorder:
    def __init__(self) -> None:
        self.events: list[tuple] = []

    def link(self, **kwargs) -> DeviceLink:
        return DeviceLink(
            "catmat_aabbccddeeff",
            "s3cret",
            CMD,
            on_connected=lambda: self.events.append(("connected",)),
            on_ready=lambda: self.events.append(("ready",)),
            on_disconnected=lambda: self.events.append(("disconnected",)),
            on_message=lambda topic, payload: self.events.append(("message", topic, payload)),
            **kwargs,
        )


@pytest.fixture
async def server():
    broker = CatMatBroker(host="127.0.0.1", port=0)
    await broker.async_start()
    rec = Recorder()
    link = rec.link()
    broker.register(link)
    yield broker, link, rec
    await broker.async_close()


async def _client(broker: CatMatBroker, *, password: str | None = "s3cret", **kwargs) -> tuple[MqttClient, tuple]:
    client = MqttClient()
    result = await client.connect(
        broker.port, kwargs.pop("client_id", "c1"), kwargs.pop("username", "catmat_aabbccddeeff"), password, **kwargs
    )
    return client, result


async def _until(predicate, timeout: float = 2.0) -> None:
    deadline = asyncio.get_running_loop().time() + timeout
    while not predicate():
        assert asyncio.get_running_loop().time() < deadline, "condition not reached"
        await asyncio.sleep(0.005)


def test_topic_filter_matching() -> None:
    assert topic_matches("a/b", "a/b")
    assert topic_matches("a/+/c", "a/x/c")
    assert topic_matches("a/#", "a/b/c")
    assert topic_matches("#", "a")
    assert not topic_matches("a/+", "a/b/c")
    assert not topic_matches("a/b", "a/b/c")
    assert not topic_matches("a/b/c", "a/b")


async def test_connect_accepts_valid_login(server) -> None:
    broker, link, rec = server
    client, (present, rc) = await _client(broker)
    assert (present, rc) == (0, 0)
    await _until(lambda: link.connected)
    assert rec.events == [("connected",)]
    client.close()
    await _until(lambda: not link.connected)
    assert rec.events[-1] == ("disconnected",)


async def test_accepted_socket_enables_tcp_nodelay(server) -> None:
    broker, link, _rec = server
    client, _ = await _client(broker)
    await _until(lambda: link.connected)
    sock = link.session.writer.get_extra_info("socket")
    assert sock is not None
    assert sock.getsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY) != 0
    client.close()


@pytest.mark.parametrize(
    ("username", "password"),
    [
        ("catmat_aabbccddeeff", "wrong"),
        ("catmat_aabbccddeeff", None),
        ("someone_else", "s3cret"),
        (None, None),
    ],
)
async def test_connect_rejects_bad_logins_with_code_5(server, username, password) -> None:
    broker, link, rec = server
    client = MqttClient()
    _present, rc = await client.connect(broker.port, "c1", username, password)
    assert rc == 5
    assert await client.at_eof()
    assert not link.connected
    assert rec.events == []


async def test_connect_rejects_unknown_protocol_level(server) -> None:
    broker, _link, _rec = server
    client = MqttClient()
    _present, rc = await client.connect(broker.port, "c1", "catmat_aabbccddeeff", "s3cret", protocol=("MQTT", 5))
    assert rc == 1


async def test_mqtt_3_1_is_accepted(server) -> None:
    broker, link, _rec = server
    _client_obj, (_p, rc) = await _client(broker, protocol=("MQIsdp", 3))
    assert rc == 0
    assert link.connected


async def test_empty_client_id_needs_clean_session(server) -> None:
    broker, _link, _rec = server
    _c, (_p, rc) = await _client(broker, client_id="", clean=True)
    assert rc == 0
    other = MqttClient()
    _p, rc = await other.connect(broker.port, "", "catmat_aabbccddeeff", "s3cret", clean=False)
    assert rc == 2


async def test_subscribe_grants_at_most_qos1_and_reports_ready(server) -> None:
    broker, link, rec = server
    client, _ = await _client(broker)
    assert not link.ready
    assert await client.subscribe(CMD, qos=2) == b"\x01"
    await _until(lambda: link.ready)
    assert rec.events == [("connected",), ("ready",)]
    assert await client.subscribe(CMD, qos=0, packet_id=9) == b"\x00"
    assert rec.events.count(("ready",)) == 1  # already ready: no second event
    client.close()


async def test_a_subscription_is_confirmed_after_a_pause(server) -> None:
    """Nothing may be published to the mat before it knows that it is subscribed."""
    broker, link, rec = server
    broker.suback_delay = 0.2
    client, _ = await _client(broker)
    start = asyncio.get_running_loop().time()
    subscription = asyncio.create_task(client.subscribe(CMD))
    await asyncio.sleep(0.1)
    assert not link.ready and rec.events == [("connected",)]
    assert await subscription == b"\x01"
    assert asyncio.get_running_loop().time() - start >= 0.2
    await _until(lambda: link.ready)
    assert rec.events == [("connected",), ("ready",)]
    client.close()


async def test_a_connection_that_was_replaced_during_the_pause_does_not_subscribe(server) -> None:
    broker, link, _rec = server
    broker.suback_delay = 0.2
    old, _ = await _client(broker)
    subscription = asyncio.create_task(old.subscribe(CMD))
    await asyncio.sleep(0.05)
    new, _ = await _client(broker)
    await asyncio.sleep(0.3)
    assert link.connected and not link.ready
    subscription.cancel()
    new.close()


async def test_invalid_subscription_filter_is_refused(server) -> None:
    broker, link, _rec = server
    client, _ = await _client(broker)
    assert await client.subscribe("a/#/b") == b"\x80"
    assert await client.subscribe("") == b"\x80"
    assert not link.ready


async def test_unsubscribe_ends_readiness(server) -> None:
    broker, link, _rec = server
    client, _ = await _client(broker)
    await client.subscribe(CMD)
    assert link.ready
    await client.unsubscribe(CMD)
    assert not link.ready
    assert broker.publish(link, b"x") is False


async def test_server_publish_reaches_subscribed_mat_with_qos1_and_packet_ids(server) -> None:
    broker, link, _rec = server
    client, _ = await _client(broker)
    assert broker.publish(link, b"\x55\xaa\x07\x00\x00\xcc") is False  # not subscribed yet: nothing sent
    await client.subscribe(CMD)
    assert broker.publish(link, b"\x55\xaa\x07\x00\x00\xcc") is True
    assert broker.publish(link, b"\x55\xaa\x01\x01\x00\xcc") is True
    first = await client.next_publish()
    second = await client.next_publish()
    assert first[:3] == (CMD, b"\x55\xaa\x07\x00\x00\xcc", 1)
    assert second[:3] == (CMD, b"\x55\xaa\x01\x01\x00\xcc", 1)
    assert first[3] != second[3] and 0 < first[3] < 65536
    # the acknowledgements were sent by the client; the broker must keep going afterwards
    await client.ping()
    assert broker.publish(link, b"z")


async def test_wildcard_subscription_covers_the_command_topic(server) -> None:
    broker, link, _rec = server
    client, _ = await _client(broker)
    await client.subscribe("catmat/+/command")
    assert link.ready
    assert broker.publish(link, b"hello")
    assert (await client.next_publish())[:2] == (CMD, b"hello")


@pytest.mark.parametrize("qos", [0, 1, 2])
async def test_client_publish_is_delivered_once_and_acknowledged(server, qos) -> None:
    broker, _link, rec = server
    client, _ = await _client(broker)
    client.publish(STATUS, b"\xaa\x55\x01", qos=qos, packet_id=42)
    if qos == 1:
        assert await client.read_packet() == (4, 0, b"\x00\x2a")
    if qos == 2:
        assert await client.read_packet() == (5, 0, b"\x00\x2a")  # PUBREC
        client.publish(STATUS, b"\xaa\x55\x01", qos=2, packet_id=42, dup=True)  # retransmit: no second delivery
        assert await client.read_packet() == (5, 0, b"\x00\x2a")
        client.send(b"\x62\x02\x00\x2a")  # PUBREL
        assert await client.read_packet() == (7, 0, b"\x00\x2a")  # PUBCOMP
    await client.ping()
    messages = [e for e in rec.events if e[0] == "message"]
    assert messages == [("message", STATUS, b"\xaa\x55\x01")]


async def test_pingreq_pingresp_and_clean_disconnect(server) -> None:
    broker, link, rec = server
    client, _ = await _client(broker)
    await client.ping()
    client.send(b"\xe0\x00")  # DISCONNECT
    await _until(lambda: not link.connected)
    assert rec.events[-1] == ("disconnected",)
    assert await client.at_eof()


async def test_keepalive_timeout_closes_the_session_after_1_5x(server) -> None:
    broker, link, rec = server
    client, _ = await _client(broker, keepalive=1)
    loop = asyncio.get_running_loop()
    start = loop.time()
    assert await client.at_eof(timeout=3)
    elapsed = loop.time() - start
    assert 1.3 <= elapsed <= 2.3, elapsed  # 1.5 x the 1 s keep-alive
    await _until(lambda: not link.connected)
    assert rec.events[-1] == ("disconnected",)


async def test_pings_keep_a_keepalive_session_alive(server, monkeypatch) -> None:
    broker, link, _rec = server
    monkeypatch.setattr(broker_module, "KEEPALIVE_GRACE", 0.4)  # 0.4 s window instead of 1.5 s
    client, _ = await _client(broker, keepalive=1)
    for _ in range(5):
        await asyncio.sleep(0.15)
        await client.ping()
    assert link.connected


async def test_keepalive_zero_never_times_out(server, monkeypatch) -> None:
    broker, link, _rec = server
    monkeypatch.setattr(broker_module, "KEEPALIVE_GRACE", 0.2)
    _client_obj, _ = await _client(broker, keepalive=0)
    await asyncio.sleep(0.5)
    assert link.connected


async def test_connect_must_arrive_promptly(server, monkeypatch) -> None:
    broker, _link, _rec = server
    monkeypatch.setattr(broker_module, "CONNECT_TIMEOUT", 0.2)
    silent = MqttClient()
    await silent.open(broker.port)
    assert await silent.at_eof(timeout=1.5)


async def test_duplicate_client_takes_over(server) -> None:
    broker, link, rec = server
    first, _ = await _client(broker, client_id="old")
    second, _ = await _client(broker, client_id="new")
    assert await first.at_eof()
    assert link.connected
    assert rec.events == [("connected",), ("disconnected",), ("connected",)]
    await second.ping()  # the newcomer is healthy
    first.close()
    await asyncio.sleep(0.05)
    assert link.connected  # the old connection ending must not take the new one offline


async def test_clean_session_forgets_subscriptions_persistent_keeps_them(server) -> None:
    broker, link, rec = server
    first, _ = await _client(broker, clean=False)
    await first.subscribe(CMD)
    first.close()
    await _until(lambda: not link.connected)
    _second, (present, rc) = await _client(broker, clean=False)
    assert (present, rc) == (1, 0)
    await _until(lambda: link.ready)
    assert rec.events.count(("ready",)) == 2  # ready again at connect, without a new SUBSCRIBE
    assert broker.publish(link, b"x")
    third, (present, _rc) = await _client(broker, clean=True)
    assert present == 0
    assert not link.ready


async def test_oversize_and_malformed_packets_close_the_connection(server) -> None:
    broker, link, _rec = server
    client, _ = await _client(broker)
    client.send(b"\x30\xff\xff\xff\x7f")  # remaining length of ~268 MB
    assert await client.at_eof()
    await _until(lambda: not link.connected)

    bad, _ = await _client(broker)
    bad.send(b"\x30\x80\x80\x80\x80\x01")  # five length bytes
    assert await bad.at_eof()

    wildcard, _ = await _client(broker)
    wildcard.send(b"\x30\x06\x00\x04a/#b")  # wildcard in a topic name
    assert await wildcard.at_eof()

    second_connect, _ = await _client(broker)
    second_connect.send(b"\x10\x00")
    assert await second_connect.at_eof()


async def test_replacing_a_link_keeps_the_live_connection(server) -> None:
    broker, old_link, _rec = server
    client, _ = await _client(broker)
    await client.subscribe(CMD)
    rec2 = Recorder()
    new_link = rec2.link()
    broker.register(new_link)
    assert new_link.connected and new_link.ready and not old_link.connected
    assert rec2.events == [("connected",), ("ready",)]
    assert broker.publish(new_link, b"hi")
    assert (await client.next_publish())[:2] == (CMD, b"hi")
    client.send(b"\x30\x0b\x00\x04a/bbhello")
    await client.ping()
    assert ("message", "a/bb", b"hello") in rec2.events


async def test_unregister_drops_the_connection_without_callbacks(server) -> None:
    broker, link, rec = server
    client, _ = await _client(broker)
    broker.unregister(link)
    assert await client.at_eof()
    assert rec.events == [("connected",)]
    other, (_p, rc) = await _client(broker)  # login is gone
    assert rc == 5


async def test_a_dropped_mat_is_told_apart_from_an_unregistered_one(server) -> None:
    broker, link, rec = server
    client, _ = await _client(broker)
    await client.subscribe(CMD)
    broker.drop(link)
    assert await client.at_eof()
    assert rec.events == [("connected",), ("ready",), ("disconnected",)]
    broker.drop(link)  # nothing left to close
    assert len(rec.events) == 3
    again, result = await _client(broker)
    assert result == (0, 0)  # it may come back
    again.close()


async def test_close_drops_everything_and_is_idempotent(server) -> None:
    broker, link, _rec = server
    client, _ = await _client(broker)
    await broker.async_close()
    await broker.async_close()
    assert await client.at_eof()
    assert not broker.running and broker.sessions == 0


async def test_callback_errors_do_not_kill_the_session(server) -> None:
    broker, link, _rec = server

    def boom(*_a) -> None:
        raise RuntimeError("callback bug")

    link.on_message = boom
    client, _ = await _client(broker)
    client.publish(STATUS, b"x", qos=1, packet_id=3)
    assert (await client.read_packet())[0] == 4
