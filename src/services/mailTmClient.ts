import {
  MailTmApiError,
  type AppErrorCode,
  type HydraView,
  type MailTmAccount,
  type MailTmDomain,
  type MailTmMessageDetail,
  type MailTmMessageSummary,
  type MailTmSource,
  type PaginatedResult,
} from '../types/mailtm';
import { redactSensitiveText } from '../utils/formatters';
import { globalRateLimiter, type RequestRateLimiter } from './rateLimiter';

export const MAIL_TM_API_BASE = '/api/mailtm';

export function mapHttpStatusToErrorCode(status: number): AppErrorCode {
  switch (status) {
    case 400:
      return 'BAD_REQUEST';
    case 401:
      return 'UNAUTHORIZED';
    case 404:
      return 'NOT_FOUND';
    case 405:
      return 'METHOD_NOT_ALLOWED';
    case 418:
      return 'TEAPOT';
    case 422:
      return 'UNPROCESSABLE';
    case 429:
      return 'RATE_LIMITED';
    default:
      return 'UNKNOWN';
  }
}

export function extractSafeUpstreamErrorMessage(payload: unknown): string | undefined {
  if (!payload || typeof payload !== 'object') return undefined;
  const obj = payload as Record<string, unknown>;
  const candidates = [obj['hydra:description'], obj.detail, obj.message];
  for (const raw of candidates) {
    if (typeof raw === 'string' && raw.trim().length > 0) {
      return redactSensitiveText(raw.trim()).slice(0, 180);
    }
  }
  return undefined;
}

export function parseHydraCollection<T>(raw: unknown, page = 1): PaginatedResult<T> {
  if (!raw || typeof raw !== 'object') {
    return { items: [], totalItems: 0, view: {}, page };
  }
  const obj = raw as Record<string, unknown>;
  const member = Array.isArray(obj['hydra:member'])
    ? (obj['hydra:member'] as T[])
    : Array.isArray(obj.member)
      ? (obj.member as T[])
      : [];
  const totalItems =
    typeof obj['hydra:totalItems'] === 'number'
      ? obj['hydra:totalItems']
      : typeof obj.totalItems === 'number'
        ? obj.totalItems
        : member.length;
  const view =
    obj['hydra:view'] && typeof obj['hydra:view'] === 'object'
      ? (obj['hydra:view'] as HydraView)
      : obj.view && typeof obj.view === 'object'
        ? (obj.view as HydraView)
        : {};

  return { items: member, totalItems, view, page };
}

export type ClientRequestOptions = {
  method?: string;
  body?: unknown;
  token?: string;
  dedupKey?: string;
  retryOnTransient?: boolean;
  maxRetries?: number;
  signal?: AbortSignal;
};

export class MailTmClient {
  private readonly baseUrl: string;
  private readonly limiter: RequestRateLimiter;
  private domainsCache: { expiresAt: number; data: PaginatedResult<MailTmDomain> } | null = null;

  constructor(baseUrl = MAIL_TM_API_BASE, limiter = globalRateLimiter) {
    this.baseUrl = baseUrl;
    this.limiter = limiter;
  }

  public clearDomainsCache(): void {
    this.domainsCache = null;
  }

  private async executeFetch<T>(path: string, opts: ClientRequestOptions = {}): Promise<T> {
    const method = (opts.method ?? 'GET').toUpperCase();
    const retryOnTransient = opts.retryOnTransient ?? method === 'GET';
    const maxRetries = opts.maxRetries ?? 2;

    let attempt = 0;

    while (true) {
      try {
        return await this.limiter.schedule(async () => {
          const headers = new Headers();
          headers.set('Accept', 'application/ld+json, application/json');
          if (opts.body !== undefined) {
            headers.set('Content-Type', 'application/json');
          }
          if (opts.token) {
            headers.set('Authorization', `Bearer ${opts.token}`);
          }

          const response = await fetch(`${this.baseUrl}${path}`, {
            method,
            headers,
            body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
            signal: opts.signal,
          });

          if (response.status === 204) {
            return null as T;
          }

          const contentType = response.headers.get('content-type') ?? '';
          const isJson =
            contentType.includes('application/json') ||
            contentType.includes('application/ld+json');

          const parsedBody = isJson ? await response.json().catch(() => null) : null;

          if (!response.ok) {
            if (response.status === 429) {
              const retryAfterHeader = response.headers.get('retry-after');
              const retrySeconds = retryAfterHeader ? Number(retryAfterHeader) : NaN;
              const backoffMs = Number.isFinite(retrySeconds) && retrySeconds > 0
                ? retrySeconds * 1000
                : Math.min(12000, 1500 * Math.pow(2, attempt));
              this.limiter.notifyRateLimited(backoffMs);
            }

            const code = mapHttpStatusToErrorCode(response.status);
            const safeDetail = extractSafeUpstreamErrorMessage(parsedBody);
            throw new MailTmApiError(
              response.status,
              code,
              safeDetail ?? `HTTP ${response.status}`,
              safeDetail
            );
          }

          return parsedBody as T;
        }, opts.dedupKey);
      } catch (err) {
        if (opts.signal?.aborted) {
          throw err;
        }
        const isApiErr = err instanceof MailTmApiError;
        const canRetry =
          retryOnTransient &&
          attempt < maxRetries &&
          (!isApiErr || err.status === 429 || err.status >= 500);

        if (canRetry) {
          attempt += 1;
          const delay = Math.min(8000, 900 * Math.pow(2, attempt)) + Math.floor(Math.random() * 300);
          await new Promise((r) => setTimeout(r, delay));
          continue;
        }

        if (isApiErr) {
          throw err;
        }

        throw new MailTmApiError(0, 'NETWORK_ERROR', 'Network request failed');
      }
    }
  }

  public async listDomains(page = 1, forceRefresh = false): Promise<PaginatedResult<MailTmDomain>> {
    if (!forceRefresh && page === 1 && this.domainsCache && Date.now() < this.domainsCache.expiresAt) {
      return this.domainsCache.data;
    }
    const raw = await this.executeFetch<unknown>(`/domains?page=${page}`, {
      method: 'GET',
      dedupKey: `GET:/domains?page=${page}`,
      retryOnTransient: false,
    });
    const parsed = parseHydraCollection<MailTmDomain>(raw, page);
    if (page === 1) {
      this.domainsCache = {
        data: parsed,
        expiresAt: Date.now() + 60_000,
      };
    }
    return parsed;
  }

  public async getDomain(id: string): Promise<MailTmDomain> {
    return this.executeFetch<MailTmDomain>(`/domains/${encodeURIComponent(id)}`, {
      method: 'GET',
      dedupKey: `GET:/domains/${id}`,
    });
  }

  public async createAccount(address: string, password: string): Promise<MailTmAccount> {
    // Never blindly retry POST /accounts on network timeout to avoid duplicate account conflicts.
    return this.executeFetch<MailTmAccount>('/accounts', {
      method: 'POST',
      body: { address, password },
      retryOnTransient: false,
    });
  }

  public async createToken(address: string, password: string): Promise<{ id: string; token: string }> {
    return this.executeFetch<{ id: string; token: string }>('/token', {
      method: 'POST',
      body: { address, password },
      retryOnTransient: false,
    });
  }

  public async getMe(token: string): Promise<MailTmAccount> {
    return this.executeFetch<MailTmAccount>('/me', {
      method: 'GET',
      token,
      dedupKey: `GET:/me:${token.slice(-8)}`,
    });
  }

  public async getAccount(token: string, id: string): Promise<MailTmAccount> {
    return this.executeFetch<MailTmAccount>(`/accounts/${encodeURIComponent(id)}`, {
      method: 'GET',
      token,
    });
  }

  public async deleteAccount(token: string, id: string): Promise<void> {
    await this.executeFetch<null>(`/accounts/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      token,
      retryOnTransient: false,
    });
  }

  public async listMessages(token: string, page = 1): Promise<PaginatedResult<MailTmMessageSummary>> {
    const raw = await this.executeFetch<unknown>(`/messages?page=${page}`, {
      method: 'GET',
      token,
      dedupKey: `GET:/messages?page=${page}:${token.slice(-8)}`,
    });
    return parseHydraCollection<MailTmMessageSummary>(raw, page);
  }

  public async getMessage(token: string, messageId: string): Promise<MailTmMessageDetail> {
    return this.executeFetch<MailTmMessageDetail>(`/messages/${encodeURIComponent(messageId)}`, {
      method: 'GET',
      token,
      dedupKey: `GET:/messages/${messageId}`,
    });
  }

  public async markMessageRead(token: string, messageId: string): Promise<{ seen: boolean }> {
    // Per Mail.tm docs: PATCH /messages/{id} requires no body.
    return this.executeFetch<{ seen: boolean }>(`/messages/${encodeURIComponent(messageId)}`, {
      method: 'PATCH',
      token,
      retryOnTransient: true,
      maxRetries: 1,
    });
  }

  public async deleteMessage(token: string, messageId: string): Promise<void> {
    await this.executeFetch<null>(`/messages/${encodeURIComponent(messageId)}`, {
      method: 'DELETE',
      token,
      retryOnTransient: false,
    });
  }

  public async getSource(token: string, sourceId: string): Promise<MailTmSource> {
    return this.executeFetch<MailTmSource>(`/sources/${encodeURIComponent(sourceId)}`, {
      method: 'GET',
      token,
      dedupKey: `GET:/sources/${sourceId}`,
    });
  }

  public async downloadAttachmentBinary(
    token: string,
    messageId: string,
    attachmentId: string,
    fallbackContentType = 'application/octet-stream'
  ): Promise<{ blob: Blob; contentType: string }> {
    return this.limiter.schedule(async () => {
      const response = await fetch(
        `${this.baseUrl}/messages/${encodeURIComponent(messageId)}/attachment/${encodeURIComponent(attachmentId)}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        if (response.status === 429) {
          this.limiter.notifyRateLimited(2500);
        }
        throw new MailTmApiError(
          response.status,
          mapHttpStatusToErrorCode(response.status),
          `Attachment download failed (${response.status})`
        );
      }

      const buffer = await response.arrayBuffer();
      const contentType = response.headers.get('content-type') || fallbackContentType;
      return {
        blob: new Blob([buffer], { type: contentType }),
        contentType,
      };
    });
  }

  public async downloadMessageBinary(
    token: string,
    messageId: string
  ): Promise<{ blob: Blob; contentType: string; filename: string }> {
    return this.limiter.schedule(async () => {
      const response = await fetch(
        `${this.baseUrl}/messages/${encodeURIComponent(messageId)}/download`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        if (response.status === 429) {
          this.limiter.notifyRateLimited(2500);
        }
        throw new MailTmApiError(
          response.status,
          mapHttpStatusToErrorCode(response.status),
          `Message download failed (${response.status})`
        );
      }

      const buffer = await response.arrayBuffer();
      const contentType = response.headers.get('content-type') || 'message/rfc822';
      const disposition = response.headers.get('content-disposition') ?? '';
      const filenameMatch = disposition.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i);
      const filename = filenameMatch ? decodeURIComponent(filenameMatch[1]) : `pesan-${messageId}.eml`;
      return {
        blob: new Blob([buffer], { type: contentType }),
        contentType,
        filename,
      };
    });
  }
}

export const mailTmClient = new MailTmClient();
