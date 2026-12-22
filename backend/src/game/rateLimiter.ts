interface Bucket {
  tokens: number;
  lastRefill: number;
}

export class SocketRateLimiter {
  private buckets = new Map<string, Bucket>();

  /**
   * Checks if an action is allowed under a token bucket.
   * @param key Unique key (e.g. `${socketId}:${event}`)
   * @param capacity Max burst tokens
   * @param refillPerSec Tokens added per second
   */
  public allow(key: string, capacity: number, refillPerSec: number): boolean {
    const now = Date.now();
    let bucket = this.buckets.get(key);
    if (!bucket) {
      bucket = { tokens: capacity, lastRefill: now };
      this.buckets.set(key, bucket);
    }

    const elapsedSec = (now - bucket.lastRefill) / 1000;
    bucket.tokens = Math.min(capacity, bucket.tokens + elapsedSec * refillPerSec);
    bucket.lastRefill = now;

    if (bucket.tokens >= 1) {
      bucket.tokens -= 1;
      return true;
    }
    return false;
  }

  public clearSocket(socketId: string): void {
    const prefix = `${socketId}:`;
    for (const key of this.buckets.keys()) {
      if (key.startsWith(prefix)) {
        this.buckets.delete(key);
      }
    }
  }
}
