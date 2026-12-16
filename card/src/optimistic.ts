/** Local answers shown until the mat's status echo arrives (docs/contract.md: at most 3 s).
 *
 * `edit` puts a value on screen at once while the user is still choosing (no timeout yet); `send` marks it as sent, which starts the 3 s
 * clock. A sent value disappears as soon as Home Assistant reports the same value, or when the time is up, so the screen never keeps a
 * guess longer than the contract allows and the mat's own state is always the truth. */
export const ECHO_MS = 3000;

interface Entry<V> {
  value: V;
  sent: boolean;
  expires: number;
}

export class Optimistic<K extends string, V extends string | number | boolean> {
  private readonly entries = new Map<K, Entry<V>>();

  private readonly now: () => number;
  private readonly ttl: number;

  constructor(now: () => number = () => performance.now(), ttl = ECHO_MS) {
    this.now = now;
    this.ttl = ttl;
  }

  edit(key: K, value: V): void {
    this.entries.set(key, { value, sent: false, expires: Infinity });
  }

  send(key: K, value: V): void {
    this.entries.set(key, { value, sent: true, expires: this.now() + this.ttl });
  }

  /** The value to show: the local one while it is waiting, else what Home Assistant reports. */
  resolve(key: K, actual: V | null): V | null {
    const entry = this.entries.get(key);
    if (!entry) return actual;
    if (entry.sent && (entry.value === actual || this.now() >= entry.expires)) {
      this.entries.delete(key);
      return actual;
    }
    return entry.value;
  }

  drop(key: K): void {
    this.entries.delete(key);
  }

  /** True while something was sent and is waiting for the mat. */
  get waiting(): boolean {
    return [...this.entries.values()].some((entry) => entry.sent);
  }

  /** Milliseconds until the first sent value expires (to schedule one redraw), or undefined. */
  nextExpiry(): number | undefined {
    let soonest: number | undefined;
    for (const entry of this.entries.values()) if (entry.sent && (soonest === undefined || entry.expires < soonest)) soonest = entry.expires;
    return soonest === undefined ? undefined : Math.max(0, soonest - this.now());
  }

  get size(): number {
    return this.entries.size;
  }
}
