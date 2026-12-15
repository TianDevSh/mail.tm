export type RateLimiterOptions = {
  minIntervalMs?: number;
  maxConcurrent?: number;
};

type QueueTask<T> = {
  run: () => Promise<T>;
  resolve: (value: T) => void;
  reject: (err: unknown) => void;
};

/**
 * Global rate limiter shared by REST requests, Mercure SSE reconnects, and fallback polling.
 * Configured with conservative headroom well under Mail.tm's 8 QPS per-IP limit.
 */
export class RequestRateLimiter {
  private readonly minIntervalMs: number;
  private readonly maxConcurrent: number;
  private activeCount = 0;
  private lastStartAt = 0;
  private blockedUntil = 0;
  private queue: QueueTask<unknown>[] = [];
  private timer: ReturnType<typeof setTimeout> | null = null;
  private inflightDedup = new Map<string, Promise<unknown>>();

  constructor(options: RateLimiterOptions = {}) {
    this.minIntervalMs = options.minIntervalMs ?? 240; // ~4.1 QPS max steady rate
    this.maxConcurrent = options.maxConcurrent ?? 2;
  }

  public notifyRateLimited(delayMs: number): void {
    const jitter = Math.floor(Math.random() * 400);
    const until = Date.now() + Math.max(1000, delayMs) + jitter;
    if (until > this.blockedUntil) {
      this.blockedUntil = until;
    }
  }

  public getBlockedRemainingMs(): number {
    return Math.max(0, this.blockedUntil - Date.now());
  }

  public schedule<T>(fn: () => Promise<T>, dedupKey?: string): Promise<T> {
    if (dedupKey && this.inflightDedup.has(dedupKey)) {
      return this.inflightDedup.get(dedupKey) as Promise<T>;
    }

    const promise = new Promise<T>((resolve, reject) => {
      this.queue.push({
        run: fn,
        resolve: resolve as (val: unknown) => void,
        reject,
      });
      this.drain();
    });

    if (dedupKey) {
      this.inflightDedup.set(dedupKey, promise);
      promise.finally(() => {
        if (this.inflightDedup.get(dedupKey) === promise) {
          this.inflightDedup.delete(dedupKey);
        }
      });
    }

    return promise;
  }

  private drain(): void {
    if (this.timer) {
      return;
    }

    while (this.queue.length > 0 && this.activeCount < this.maxConcurrent) {
      const now = Date.now();
      const waitForBlock = Math.max(0, this.blockedUntil - now);
      const waitForSpacing = Math.max(0, this.lastStartAt + this.minIntervalMs - now);
      const waitMs = Math.max(waitForBlock, waitForSpacing);

      if (waitMs > 0) {
        this.timer = setTimeout(() => {
          this.timer = null;
          this.drain();
        }, waitMs);
        return;
      }

      const task = this.queue.shift();
      if (!task) return;

      this.activeCount += 1;
      this.lastStartAt = Date.now();

      Promise.resolve()
        .then(() => task.run())
        .then(
          (res) => {
            this.activeCount -= 1;
            task.resolve(res);
            this.drain();
          },
          (err) => {
            this.activeCount -= 1;
            task.reject(err);
            this.drain();
          }
        );
    }
  }
}

export const globalRateLimiter = new RequestRateLimiter({
  minIntervalMs: 240,
  maxConcurrent: 2,
});
