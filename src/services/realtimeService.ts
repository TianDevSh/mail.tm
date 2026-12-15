import type { RealtimeStatus } from '../types/mailtm';
import { globalRateLimiter } from './rateLimiter';

export const MERCURE_HUB_URL = '/api/mercure';

export type SseEventFrame = {
  id?: string;
  event?: string;
  data: string;
};

/**
 * Pure incremental SSE frame parser for text/event-stream chunks.
 */
export function parseSseBuffer(buffer: string): {
  events: SseEventFrame[];
  remainder: string;
} {
  const normalized = buffer.replace(/\r\n/g, '\n');
  const blocks = normalized.split('\n\n');
  const remainder = blocks.pop() ?? '';
  const events: SseEventFrame[] = [];

  for (const block of blocks) {
    if (!block.trim()) continue;
    let id: string | undefined;
    let event: string | undefined;
    const dataLines: string[] = [];

    for (const line of block.split('\n')) {
      if (line.startsWith(':')) continue; // SSE comment / keepalive
      const colonIdx = line.indexOf(':');
      const field = colonIdx === -1 ? line : line.slice(0, colonIdx);
      const rawValue = colonIdx === -1 ? '' : line.slice(colonIdx + 1);
      const value = rawValue.startsWith(' ') ? rawValue.slice(1) : rawValue;

      if (field === 'id') id = value;
      else if (field === 'event') event = value;
      else if (field === 'data') dataLines.push(value);
    }

    if (dataLines.length > 0) {
      events.push({ id, event, data: dataLines.join('\n') });
    }
  }

  return { events, remainder };
}

export type RealtimeControllerOptions = {
  accountId: string;
  token: string;
  onAccountEvent: () => void;
  onStatusChange: (status: RealtimeStatus) => void;
  onUnauthorized: () => void;
};

/**
 * Connects to Mail.tm Mercure hub via fetch() ReadableStream so Authorization Bearer header
 * is sent securely (never in URL query string), with exponential backoff + visibility-aware polling fallback.
 */
export class MercureRealtimeController {
  private readonly opts: RealtimeControllerOptions;
  private abortController: AbortController | null = null;
  private stopped = false;
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(opts: RealtimeControllerOptions) {
    this.opts = opts;
  }

  public start(): void {
    this.stopped = false;
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }
    void this.connectSse();
  }

  public stop(): void {
    this.stopped = true;
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
    this.clearTimers();
    this.abortController?.abort();
    this.abortController = null;
    this.opts.onStatusChange('disconnected');
  }

  private clearTimers(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
  }

  private handleVisibilityChange = (): void => {
    if (this.stopped) return;
    if (document.visibilityState === 'visible' && this.pollTimer) {
      this.triggerDebouncedRefresh();
    }
  };

  private triggerDebouncedRefresh(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null;
      if (!this.stopped) {
        this.opts.onAccountEvent();
      }
    }, 450);
  }

  private startFallbackPolling(): void {
    if (this.pollTimer || this.stopped) return;
    this.opts.onStatusChange('polling');

    // Conservative 12s polling, only executes when tab is visible and respects global rate limiter.
    this.pollTimer = setInterval(() => {
      if (this.stopped) return;
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
        return;
      }
      if (globalRateLimiter.getBlockedRemainingMs() > 0) {
        return;
      }
      this.opts.onAccountEvent();
    }, 12_000);
  }

  private stopFallbackPolling(): void {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  private scheduleReconnect(): void {
    if (this.stopped) return;
    this.reconnectAttempts += 1;
    const baseDelay = Math.min(30_000, 1200 * Math.pow(2, Math.min(5, this.reconnectAttempts - 1)));
    const jitter = Math.floor(Math.random() * 600);
    const delay = Math.max(baseDelay + jitter, globalRateLimiter.getBlockedRemainingMs());

    if (this.reconnectAttempts >= 2) {
      this.startFallbackPolling();
    } else {
      this.opts.onStatusChange('reconnecting');
    }

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (!this.stopped) {
        void this.connectSse();
      }
    }, delay);
  }

  private async connectSse(): Promise<void> {
    if (this.stopped) return;

    this.abortController?.abort();
    const controller = new AbortController();
    this.abortController = controller;

    if (this.reconnectAttempts === 0) {
      this.opts.onStatusChange('connecting');
    }

    const topic = `/accounts/${this.opts.accountId}`;
    const url = `${MERCURE_HUB_URL}?topic=${encodeURIComponent(topic)}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'text/event-stream',
          Authorization: `Bearer ${this.opts.token}`,
        },
        signal: controller.signal,
      });

      if (response.status === 401) {
        this.opts.onUnauthorized();
        this.stop();
        return;
      }

      if (response.status === 429) {
        globalRateLimiter.notifyRateLimited(4000);
        this.scheduleReconnect();
        return;
      }

      if (!response.ok || !response.body) {
        this.scheduleReconnect();
        return;
      }

      this.reconnectAttempts = 0;
      this.stopFallbackPolling();
      this.opts.onStatusChange('connected');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (!this.stopped) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parsed = parseSseBuffer(buffer);
        buffer = parsed.remainder;

        if (parsed.events.length > 0) {
          // Account update event triggers debounced GET /messages + GET /me refresh
          this.triggerDebouncedRefresh();
        }
      }

      if (!this.stopped && !controller.signal.aborted) {
        this.scheduleReconnect();
      }
    } catch {
      if (!this.stopped && !controller.signal.aborted) {
        this.scheduleReconnect();
      }
    }
  }
}
