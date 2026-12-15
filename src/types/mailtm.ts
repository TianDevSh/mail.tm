export type Language = 'id' | 'en';

export type MailTmDomain = {
  id: string;
  domain: string;
  isActive: boolean;
  isPrivate: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type MailTmAccount = {
  id: string;
  address: string;
  quota: number;
  used: number;
  isDisabled: boolean;
  isDeleted: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type MailTmRecipient = {
  name?: string;
  address: string;
};

export type MailTmMessageSummary = {
  id: string;
  accountId: string;
  msgid?: string;
  from: MailTmRecipient;
  to: MailTmRecipient[];
  subject?: string;
  intro?: string;
  seen: boolean;
  isDeleted?: boolean;
  hasAttachments: boolean;
  size?: number;
  downloadUrl?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type MailTmAttachment = {
  id: string;
  filename: string;
  contentType?: string;
  disposition?: string;
  transferEncoding?: string;
  related?: boolean;
  size?: number;
  downloadUrl?: string;
};

export type MailTmMessageDetail = MailTmMessageSummary & {
  cc?: string[];
  bcc?: string[];
  flagged?: boolean;
  verifications?: string[];
  retention?: boolean;
  retentionDate?: string;
  text?: string;
  html?: string[];
  attachments?: MailTmAttachment[];
};

export type MailTmSource = {
  id: string;
  downloadUrl?: string;
  data: string;
};

export type HydraView = {
  '@id'?: string;
  'hydra:first'?: string;
  'hydra:last'?: string;
  'hydra:previous'?: string;
  'hydra:next'?: string;
};

export type PaginatedResult<T> = {
  items: T[];
  totalItems: number;
  view: HydraView;
  page: number;
};

export type RealtimeStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'polling';

export type MailboxSession = {
  accountId: string;
  address: string;
  token: string;
  createdAt?: string;
  isDemo?: boolean;
};

export type AppErrorCode =
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'NOT_FOUND'
  | 'METHOD_NOT_ALLOWED'
  | 'TEAPOT'
  | 'UNPROCESSABLE'
  | 'RATE_LIMITED'
  | 'NETWORK_ERROR'
  | 'UNKNOWN';

export class MailTmApiError extends Error {
  status: number;
  code: AppErrorCode;
  safeDetail?: string;

  constructor(status: number, code: AppErrorCode, message: string, safeDetail?: string) {
    super(message);
    this.name = 'MailTmApiError';
    this.status = status;
    this.code = code;
    this.safeDetail = safeDetail;
  }
}

export type AppPreferences = {
  language: Language;
  loadRemoteImagesByDefault: boolean;
  browserNotifications: boolean;
};
