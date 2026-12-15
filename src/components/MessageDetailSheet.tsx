import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Link2,
  Paperclip,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type { TranslationKeys } from '../i18n/translations';
import type {
  Language,
  MailTmAttachment,
  MailTmMessageDetail,
  MailTmSource,
} from '../types/mailtm';
import { formatBytes, formatTimestamp } from '../utils/formatters';
import { sanitizeEmailHtml } from '../utils/sanitizeEmailHtml';
import { BottomSheet } from './BottomSheet';

type ViewMode = 'html' | 'text' | 'source';

type MessageDetailSheetProps = {
  open: boolean;
  onClose: () => void;
  message: MailTmMessageDetail | null;
  loading: boolean;
  errorMessage: string | null;
  markReadFailed: boolean;
  onRetryMarkRead: (messageId: string) => void;
  onDeleteMessage: (messageId: string) => Promise<void>;
  onDownloadMessage: (messageId: string) => Promise<void>;
  onDownloadAttachment: (messageId: string, attachment: MailTmAttachment) => Promise<void>;
  onFetchSource: (sourceId: string) => Promise<MailTmSource>;
  defaultAllowRemoteImages: boolean;
  t: TranslationKeys;
  lang: Language;
};

export function MessageDetailSheet({
  open,
  onClose,
  message,
  loading,
  errorMessage,
  markReadFailed,
  onRetryMarkRead,
  onDeleteMessage,
  onDownloadMessage,
  onDownloadAttachment,
  onFetchSource,
  defaultAllowRemoteImages,
  t,
  lang,
}: MessageDetailSheetProps) {
  const hasHtml = Boolean(message?.html && message.html.length > 0 && message.html.join('').trim().length > 0);
  const [viewMode, setViewMode] = useState<ViewMode>(hasHtml ? 'html' : 'text');
  const [allowRemoteImages, setAllowRemoteImages] = useState(defaultAllowRemoteImages);
  const [sourceData, setSourceData] = useState<MailTmSource | null>(null);
  const [sourceLoading, setSourceLoading] = useState(false);
  const [sourceError, setSourceError] = useState<string | null>(null);
  const [copiedSource, setCopiedSource] = useState(false);
  const [downloadingMsg, setDownloadingMsg] = useState(false);
  const [downloadingAttId, setDownloadingAttId] = useState<string | null>(null);
  const [attError, setAttError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [pendingExternalUrl, setPendingExternalUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !message) return;
    setViewMode(
      message.html && message.html.length > 0 && message.html.join('').trim().length > 0
        ? 'html'
        : 'text'
    );
    setAllowRemoteImages(defaultAllowRemoteImages);
    setSourceData(null);
    setSourceError(null);
    setAttError(null);
    setPendingExternalUrl(null);
  }, [open, message?.id, defaultAllowRemoteImages]);

  const sanitized = useMemo(() => {
    if (!message) {
      return { srcDoc: '', hasRemoteImages: false, extractedLinks: [] as string[] };
    }
    return sanitizeEmailHtml(message.html, {
      allowRemoteImages,
      plainText: message.text,
    });
  }, [message, allowRemoteImages]);

  const handleOpenSource = async () => {
    setViewMode('source');
    if (!message || sourceData || sourceLoading) return;
    setSourceLoading(true);
    setSourceError(null);
    try {
      const src = await onFetchSource(message.id);
      setSourceData(src);
    } catch {
      setSourceError(t.errorGeneric);
    } finally {
      setSourceLoading(false);
    }
  };

  const handleCopySource = async () => {
    if (!sourceData?.data) return;
    try {
      await navigator.clipboard.writeText(sourceData.data);
      setCopiedSource(true);
      window.setTimeout(() => setCopiedSource(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadMsg = async () => {
    if (!message || downloadingMsg) return;
    setDownloadingMsg(true);
    setAttError(null);
    try {
      await onDownloadMessage(message.id);
    } catch {
      setAttError(t.errorGeneric);
    } finally {
      setDownloadingMsg(false);
    }
  };

  const handleDownloadAtt = async (att: MailTmAttachment) => {
    if (!message || downloadingAttId) return;
    setDownloadingAttId(att.id);
    setAttError(null);
    try {
      await onDownloadAttachment(message.id, att);
    } catch {
      setAttError(t.attachmentDownloadFailed);
    } finally {
      setDownloadingAttId(null);
    }
  };

  const handleDelete = async () => {
    if (!message || deleting) return;
    setDeleting(true);
    try {
      await onDeleteMessage(message.id);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  const senderText = message
    ? message.from?.name
      ? `${message.from.name} <${message.from.address}>`
      : message.from?.address ?? '—'
    : '—';

  const recipientsText = message?.to?.map((r) => r.address).join(', ') || '—';

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      ariaLabel={message?.subject || t.detailKicker}
      closeLabel={t.close}
      maxWidthClass="lg:max-w-3xl"
    >
      {loading && !message && (
        <div className="py-12 space-y-4 animate-pulse" aria-busy="true">
          <div className="h-4 w-28 bg-white/10 rounded" />
          <div className="h-8 w-3/4 bg-white/10 rounded" />
          <div className="h-48 w-full bg-white/[0.06] rounded-[20px]" />
        </div>
      )}

      {errorMessage && !message && (
        <div className="py-10 text-center space-y-3">
          <p className="text-sm text-[#ed7474]">{errorMessage}</p>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 rounded-full bg-white/10 text-sm text-[#f5f5f7]"
          >
            {t.close}
          </button>
        </div>
      )}

      {message && (
        <div className="space-y-4">
          {/* Header Section (matching video bottom-sheet hierarchy) */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#92929b]">
              <span>{t.detailKicker}</span>
              <div className="flex items-center gap-2">
                <span className={message.seen ? 'text-[#55c99a]' : 'text-[#e4b66a]'}>
                  {message.seen ? t.labelRead : t.labelUnread}
                </span>
                {markReadFailed && (
                  <button
                    type="button"
                    onClick={() => onRetryMarkRead(message.id)}
                    className="inline-flex items-center gap-1 text-[#ed7474] underline"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>{t.retry}</span>
                  </button>
                )}
              </div>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#f5f5f7] mt-1.5 leading-snug">
              {message.subject?.trim() || '(Tanpa subjek)'}
            </h2>

            {/* Unboxed Metadata with typographic separators */}
            <div className="mt-2.5 space-y-1 text-xs text-[#92929b]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-[#d7d7dc] font-medium">
                  {t.fromLabel}: {senderText}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {formatTimestamp(message.createdAt, lang)}
                </span>
                {message.size !== undefined && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatBytes(message.size)}</span>
                  </>
                )}
              </div>
              <div>
                {t.toLabel}: <span className="text-[#d7d7dc]">{recipientsText}</span>
              </div>
              {message.cc && message.cc.length > 0 && (
                <div>
                  {t.ccLabel}: <span className="text-[#d7d7dc]">{message.cc.join(', ')}</span>
                </div>
              )}
              {message.retention && message.retentionDate && (
                <div>
                  {t.retentionLabel}:{' '}
                  <span className="text-[#d7d7dc] tabular-nums">
                    {formatTimestamp(message.retentionDate, lang)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {markReadFailed && (
            <div
              role="status"
              className="p-3 rounded-xl bg-[#e4b66a]/10 border border-[#e4b66a]/25 text-xs text-[#e4b66a] flex items-center justify-between gap-3"
            >
              <span>{t.markReadFailed}</span>
              <button
                type="button"
                onClick={() => onRetryMarkRead(message.id)}
                className="font-semibold underline shrink-0"
              >
                {t.retry}
              </button>
            </div>
          )}

          {/* Mode Switcher + Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center p-1 rounded-full bg-[#1b1b1f] border border-white/[0.07]">
              {hasHtml && (
                <button
                  type="button"
                  onClick={() => setViewMode('html')}
                  className={`min-h-[34px] px-3 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                    viewMode === 'html'
                      ? 'bg-[#f5f5f7] text-[#080809]'
                      : 'text-[#92929b] hover:text-[#f5f5f7]'
                  }`}
                >
                  {t.tabHtml}
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewMode('text')}
                className={`min-h-[34px] px-3 rounded-full text-xs font-medium transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                  viewMode === 'text'
                    ? 'bg-[#f5f5f7] text-[#080809]'
                    : 'text-[#92929b] hover:text-[#f5f5f7]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.tabText}</span>
              </button>
              <button
                type="button"
                onClick={handleOpenSource}
                className={`min-h-[34px] px-3 rounded-full text-xs font-medium transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                  viewMode === 'source'
                    ? 'bg-[#f5f5f7] text-[#080809]'
                    : 'text-[#92929b] hover:text-[#f5f5f7]'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.tabSource}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadMsg}
                disabled={downloadingMsg}
                className="min-h-[38px] px-3.5 rounded-full bg-[#1b1b1f] hover:bg-[#24242a] border border-white/[0.08] text-xs font-medium text-[#f5f5f7] inline-flex items-center gap-1.5 disabled:opacity-50 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.downloadMessage}</span>
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="min-h-[38px] px-3.5 rounded-full bg-[#ed7474]/12 hover:bg-[#ed7474]/20 border border-[#ed7474]/25 text-xs font-medium text-[#ed7474] inline-flex items-center gap-1.5 disabled:opacity-50 whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.deleteMessage}</span>
              </button>
            </div>
          </div>

          {/* Remote Image Privacy Control */}
          {viewMode === 'html' && hasHtml && sanitized.hasRemoteImages && (
            <div className="p-3 rounded-xl bg-[#1b1b1f] border border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#92929b]">{t.remoteImagesBlocked}</span>
              <button
                type="button"
                onClick={() => setAllowRemoteImages((prev) => !prev)}
                className="inline-flex items-center gap-1.5 font-semibold text-[#f5f5f7] hover:underline"
              >
                {allowRemoteImages ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>{t.hideRemoteImages}</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>{t.loadRemoteImages}</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Email Content Surface */}
          <div className="rounded-[20px] bg-[#121214] border border-white/[0.07] overflow-hidden">
            {viewMode === 'html' && hasHtml && (
              <iframe
                title={message.subject || t.tabHtml}
                sandbox=""
                srcDoc={sanitized.srcDoc}
                className="w-full min-h-[180px] h-[220px] sm:h-[270px] border-0 bg-[#121214]"
              />
            )}

            {viewMode === 'text' && (
              <div className="p-4 text-sm text-[#e4e4e7] whitespace-pre-wrap break-words leading-relaxed max-h-[360px] overflow-y-auto">
                {message.text?.trim() || t.noBodyText}
              </div>
            )}

            {viewMode === 'source' && (
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#92929b]">{t.viewRawSource}</span>
                  {sourceData?.data && (
                    <button
                      type="button"
                      onClick={handleCopySource}
                      className="min-h-[34px] px-3 rounded-full bg-[#19191d] border border-white/10 text-xs text-[#f5f5f7] inline-flex items-center gap-1.5"
                    >
                      {copiedSource ? <Check className="w-3.5 h-3.5 text-[#55c99a]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedSource ? t.copied : t.copyRawSource}</span>
                    </button>
                  )}
                </div>

                {sourceLoading && (
                  <div className="py-8 text-center text-xs text-[#92929b]">Memuat…</div>
                )}
                {sourceError && (
                  <div className="text-xs text-[#ed7474]">{sourceError}</div>
                )}
                {sourceData?.data && (
                  <pre className="font-mono text-[11px] leading-relaxed text-[#d7d7dc] bg-[#080809] p-3.5 rounded-xl border border-white/[0.06] overflow-x-auto max-h-[320px]">
                    {sourceData.data}
                  </pre>
                )}
              </div>
            )}
          </div>

          {/* Safe External Links Panel (prevents silent navigation from sandboxed HTML) */}
          {sanitized.extractedLinks.length > 0 && (
            <div className="rounded-[20px] bg-[#1b1b1f] border border-white/[0.07] p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#f5f5f7]">
                <Link2 className="w-4 h-4 text-[#92929b]" aria-hidden="true" />
                <span>
                  {t.linksFoundTitle} ({sanitized.extractedLinks.length})
                </span>
              </div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {sanitized.extractedLinks.map((link) => (
                  <button
                    key={link}
                    type="button"
                    onClick={() => setPendingExternalUrl(link)}
                    className="w-full text-left px-3 py-2 rounded-xl bg-[#121214] hover:bg-white/[0.06] border border-white/[0.06] text-xs font-mono text-[#d7d7dc] flex items-center justify-between gap-2"
                  >
                    <span className="truncate">{link}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#92929b] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Attachments List */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="rounded-[20px] bg-[#1b1b1f] border border-white/[0.07] p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#f5f5f7]">
                <Paperclip className="w-4 h-4 text-[#92929b]" aria-hidden="true" />
                <span>
                  {t.labelAttachments} ({message.attachments.length})
                </span>
              </div>

              {attError && <p className="text-xs text-[#ed7474]">{attError}</p>}

              <div className="space-y-2">
                {message.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#121214] border border-white/[0.06]"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[#f5f5f7] truncate">
                        {att.filename}
                      </div>
                      <div className="text-[11px] text-[#92929b] tabular-nums mt-0.5">
                        {att.contentType || 'application/octet-stream'} · {formatBytes(att.size)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadAtt(att)}
                      disabled={downloadingAttId === att.id}
                      className="min-h-[38px] px-3.5 rounded-full bg-[#f5f5f7] text-[#080809] text-xs font-semibold hover:bg-white transition-colors inline-flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{downloadingAttId === att.id ? '…' : 'Unduh'}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interstitial Warning Dialog for External Links */}
          {pendingExternalUrl && (
            <div
              role="alertdialog"
              aria-label={t.linkWarningTitle}
              className="p-4 rounded-[20px] bg-[#19191d] border border-[#e4b66a]/35 space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-[#e4b66a] shrink-0 mt-0.5" />
                <div className="space-y-1 min-w-0">
                  <div className="text-sm font-semibold text-[#f5f5f7]">{t.linkWarningTitle}</div>
                  <p className="text-xs text-[#92929b]">{t.linkWarningBody}</p>
                  <div className="p-2.5 rounded-xl bg-[#080809] font-mono text-[11px] text-[#f5f5f7] break-all border border-white/[0.06]">
                    {pendingExternalUrl}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPendingExternalUrl(null)}
                  className="min-h-[38px] px-4 rounded-full bg-white/[0.08] text-xs font-medium text-[#f5f5f7]"
                >
                  {t.cancel}
                </button>
                <a
                  href={pendingExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setPendingExternalUrl(null)}
                  className="min-h-[38px] px-4 rounded-full bg-[#f5f5f7] text-[#080809] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <span>{t.openExternalLink}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </BottomSheet>
  );
}
