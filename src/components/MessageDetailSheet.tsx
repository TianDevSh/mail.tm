import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { AnimatePresence, motion } from 'motion/react';
import type { TranslationKeys } from '../i18n/translations';
import type {
  Language,
  MailTmAttachment,
  MailTmMessageDetail,
  MailTmSource,
} from '../types/mailtm';
import { formatBytes, formatTimestamp } from '../utils/formatters';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../utils/motion';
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
  // Retain the last non-null message while the sheet plays its exit animation
  // so content does not flash blank when the parent clears `message` on close.
  const lastMessageRef = useRef<MailTmMessageDetail | null>(null);
  if (message) {
    lastMessageRef.current = message;
  }
  const displayMessage = message ?? (!open ? lastMessageRef.current : null);

  const hasHtml = Boolean(
    displayMessage?.html &&
      displayMessage.html.length > 0 &&
      displayMessage.html.join('').trim().length > 0
  );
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
    if (!displayMessage) {
      return { srcDoc: '', hasRemoteImages: false, extractedLinks: [] as string[] };
    }
    return sanitizeEmailHtml(displayMessage.html, {
      allowRemoteImages,
      plainText: displayMessage.text,
    });
  }, [displayMessage, allowRemoteImages]);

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

  const senderText = displayMessage
    ? displayMessage.from?.name
      ? `${displayMessage.from.name} <${displayMessage.from.address}>`
      : displayMessage.from?.address ?? '—'
    : '—';

  const recipientsText = displayMessage?.to?.map((r) => r.address).join(', ') || '—';

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      ariaLabel={displayMessage?.subject || t.detailKicker}
      closeLabel={t.close}
      maxWidthClass="lg:max-w-3xl"
    >
      {loading && !displayMessage && (
        <div className="py-10 space-y-4" aria-busy="true">
          <div className="h-4 w-28 bg-white/[0.08] rounded-md skeleton-shimmer" />
          <div className="h-8 w-3/4 bg-white/[0.08] rounded-lg skeleton-shimmer" />
          <div className="h-48 w-full bg-white/[0.05] rounded-[20px] skeleton-shimmer" />
        </div>
      )}

      {errorMessage && !displayMessage && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
          className="py-10 text-center space-y-3"
        >
          <p className="text-sm text-[#ed7474]">{errorMessage}</p>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onClose}
            className="min-h-[40px] px-4 rounded-full bg-white/10 text-sm text-[#f5f5f7] cursor-pointer"
          >
            {t.close}
          </motion.button>
        </motion.div>
      )}

      {displayMessage && (
        <motion.div
          key={displayMessage.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
          className="space-y-4"
        >
          {/* Header Section (matching video bottom-sheet hierarchy) */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#92929b]">
              <span>{t.detailKicker}</span>
              <div className="flex items-center gap-2">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={displayMessage.seen ? 'seen' : 'unseen'}
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                    className={displayMessage.seen ? 'text-[#55c99a]' : 'text-[#e4b66a]'}
                  >
                    {displayMessage.seen ? t.labelRead : t.labelUnread}
                  </motion.span>
                </AnimatePresence>
                {markReadFailed && (
                  <button
                    type="button"
                    onClick={() => onRetryMarkRead(displayMessage.id)}
                    className="inline-flex items-center gap-1 text-[#ed7474] underline cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>{t.retry}</span>
                  </button>
                )}
              </div>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#f5f5f7] mt-1.5 leading-snug">
              {displayMessage.subject?.trim() || '(Tanpa subjek)'}
            </h2>

            {/* Unboxed Metadata with typographic separators */}
            <div className="mt-2.5 space-y-1 text-xs text-[#92929b]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-[#d7d7dc] font-medium">
                  {t.fromLabel}: {senderText}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {formatTimestamp(displayMessage.createdAt, lang)}
                </span>
                {displayMessage.size !== undefined && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatBytes(displayMessage.size)}</span>
                  </>
                )}
              </div>
              <div>
                {t.toLabel}: <span className="text-[#d7d7dc]">{recipientsText}</span>
              </div>
              {displayMessage.cc && displayMessage.cc.length > 0 && (
                <div>
                  {t.ccLabel}: <span className="text-[#d7d7dc]">{displayMessage.cc.join(', ')}</span>
                </div>
              )}
              {displayMessage.retention && displayMessage.retentionDate && (
                <div>
                  {t.retentionLabel}:{' '}
                  <span className="text-[#d7d7dc] tabular-nums">
                    {formatTimestamp(displayMessage.retentionDate, lang)}
                  </span>
                </div>
              )}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {markReadFailed && (
              <motion.div
                key="mark-read-failed"
                role="status"
                initial={{ opacity: 0, y: -6, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.985 }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="p-3 rounded-xl bg-[#e4b66a]/10 border border-[#e4b66a]/25 text-xs text-[#e4b66a] flex items-center justify-between gap-3"
              >
                <span>{t.markReadFailed}</span>
                <button
                  type="button"
                  onClick={() => onRetryMarkRead(displayMessage.id)}
                  className="font-semibold underline shrink-0 cursor-pointer"
                >
                  {t.retry}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mode Switcher + Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center p-1 rounded-full bg-[#1b1b1f] border border-white/[0.07]">
              {hasHtml && (
                <button
                  type="button"
                  onClick={() => setViewMode('html')}
                  className={`relative min-h-[34px] px-3 rounded-full text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    viewMode === 'html' ? 'text-[#080809]' : 'text-[#92929b] hover:text-[#f5f5f7]'
                  }`}
                >
                  {viewMode === 'html' && (
                    <motion.span
                      layoutId="detail-view-tab"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-[#f5f5f7] shadow-sm"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{t.tabHtml}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewMode('text')}
                className={`relative min-h-[34px] px-3 rounded-full text-xs font-medium transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'text' ? 'text-[#080809]' : 'text-[#92929b] hover:text-[#f5f5f7]'
                }`}
              >
                {viewMode === 'text' && (
                  <motion.span
                    layoutId="detail-view-tab"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-[#f5f5f7] shadow-sm"
                    aria-hidden="true"
                  />
                )}
                <FileText className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
                <span className="relative z-10">{t.tabText}</span>
              </button>
              <button
                type="button"
                onClick={handleOpenSource}
                className={`relative min-h-[34px] px-3 rounded-full text-xs font-medium transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'source' ? 'text-[#080809]' : 'text-[#92929b] hover:text-[#f5f5f7]'
                }`}
              >
                {viewMode === 'source' && (
                  <motion.span
                    layoutId="detail-view-tab"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-[#f5f5f7] shadow-sm"
                    aria-hidden="true"
                  />
                )}
                <Code2 className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
                <span className="relative z-10">{t.tabSource}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                onClick={handleDownloadMsg}
                disabled={downloadingMsg}
                whileTap={{ scale: 0.96 }}
                className="min-h-[38px] px-3.5 rounded-full bg-[#1b1b1f] hover:bg-[#24242a] border border-white/[0.08] text-xs font-medium text-[#f5f5f7] inline-flex items-center gap-1.5 disabled:opacity-50 whitespace-nowrap transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.downloadMessage}</span>
              </motion.button>
              <motion.button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                whileTap={{ scale: 0.96 }}
                className="min-h-[38px] px-3.5 rounded-full bg-[#ed7474]/12 hover:bg-[#ed7474]/22 border border-[#ed7474]/25 text-xs font-medium text-[#ed7474] inline-flex items-center gap-1.5 disabled:opacity-50 whitespace-nowrap transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.deleteMessage}</span>
              </motion.button>
            </div>
          </div>

          {/* Remote Image Privacy Control */}
          <AnimatePresence initial={false}>
            {viewMode === 'html' && hasHtml && sanitized.hasRemoteImages && (
              <motion.div
                key="remote-image-banner"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="p-3 rounded-xl bg-[#1b1b1f] border border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <span className="text-[#92929b]">{t.remoteImagesBlocked}</span>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setAllowRemoteImages((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#f5f5f7] hover:underline cursor-pointer"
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
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Email Content Surface */}
          <div className="rounded-[20px] bg-[#121214] border border-white/[0.07] overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              {viewMode === 'html' && hasHtml && (
                <motion.div
                  key="panel-html"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                >
                  <iframe
                    title={displayMessage.subject || t.tabHtml}
                    sandbox=""
                    srcDoc={sanitized.srcDoc}
                    className="w-full min-h-[180px] h-[220px] sm:h-[270px] border-0 bg-[#121214] block"
                  />
                </motion.div>
              )}

              {viewMode === 'text' && (
                <motion.div
                  key="panel-text"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  className="p-4 text-sm text-[#e4e4e7] whitespace-pre-wrap break-words leading-relaxed max-h-[360px] overflow-y-auto"
                >
                  {displayMessage.text?.trim() || t.noBodyText}
                </motion.div>
              )}

              {viewMode === 'source' && (
                <motion.div
                  key="panel-source"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  className="p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#92929b]">{t.viewRawSource}</span>
                    {sourceData?.data && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={handleCopySource}
                        className="min-h-[34px] px-3 rounded-full bg-[#19191d] hover:bg-[#232329] border border-white/10 text-xs text-[#f5f5f7] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {copiedSource ? (
                            <motion.span
                              key="check"
                              initial={{ scale: 0.5, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.5, opacity: 0 }}
                              transition={SPRING_SNAPPY}
                              className="inline-flex"
                            >
                              <Check className="w-3.5 h-3.5 text-[#55c99a]" />
                            </motion.span>
                          ) : (
                            <motion.span
                              key="copy"
                              initial={{ scale: 0.7, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.7, opacity: 0 }}
                              transition={{ duration: 0.14 }}
                              className="inline-flex"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </motion.span>
                          )}
                        </AnimatePresence>
                        <span>{copiedSource ? t.copied : t.copyRawSource}</span>
                      </motion.button>
                    )}
                  </div>

                  {sourceLoading && (
                    <div className="space-y-2 py-4">
                      <div className="h-3 w-2/3 bg-white/[0.08] rounded skeleton-shimmer" />
                      <div className="h-3 w-5/6 bg-white/[0.06] rounded skeleton-shimmer" />
                      <div className="h-3 w-1/2 bg-white/[0.06] rounded skeleton-shimmer" />
                    </div>
                  )}
                  {sourceError && <div className="text-xs text-[#ed7474]">{sourceError}</div>}
                  {sourceData?.data && (
                    <pre className="font-mono text-[11px] leading-relaxed text-[#d7d7dc] bg-[#080809] p-3.5 rounded-xl border border-white/[0.06] overflow-x-auto max-h-[320px]">
                      {sourceData.data}
                    </pre>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Safe External Links Panel (prevents silent navigation from sandboxed HTML) */}
          {sanitized.extractedLinks.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.05, ease: EASE_OUT_EXPO }}
              className="rounded-[20px] bg-[#1b1b1f] border border-white/[0.07] p-4 space-y-2.5"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-[#f5f5f7]">
                <Link2 className="w-4 h-4 text-[#92929b]" aria-hidden="true" />
                <span>
                  {t.linksFoundTitle} ({sanitized.extractedLinks.length})
                </span>
              </div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {sanitized.extractedLinks.map((link) => (
                  <motion.button
                    key={link}
                    type="button"
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setPendingExternalUrl(link)}
                    className="group w-full text-left px-3 py-2 rounded-xl bg-[#121214] hover:bg-white/[0.06] border border-white/[0.06] text-xs font-mono text-[#d7d7dc] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <span className="truncate">{link}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#92929b] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#f5f5f7]" />
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Attachments List */}
          {displayMessage.attachments && displayMessage.attachments.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="rounded-[20px] bg-[#1b1b1f] border border-white/[0.07] p-4 space-y-2.5"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-[#f5f5f7]">
                <Paperclip className="w-4 h-4 text-[#92929b]" aria-hidden="true" />
                <span>
                  {t.labelAttachments} ({displayMessage.attachments.length})
                </span>
              </div>

              {attError && <p className="text-xs text-[#ed7474]">{attError}</p>}

              <div className="space-y-2">
                {displayMessage.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#121214] border border-white/[0.06] hover:border-white/[0.12] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[#f5f5f7] truncate">
                        {att.filename}
                      </div>
                      <div className="text-[11px] text-[#92929b] tabular-nums mt-0.5">
                        {att.contentType || 'application/octet-stream'} · {formatBytes(att.size)}
                      </div>
                    </div>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleDownloadAtt(att)}
                      disabled={downloadingAttId === att.id}
                      className="btn-sheen min-h-[38px] px-3.5 rounded-full bg-[#f5f5f7] text-[#080809] text-xs font-semibold hover:bg-white transition-colors inline-flex items-center gap-1.5 shrink-0 disabled:opacity-50 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{downloadingAttId === att.id ? '…' : 'Unduh'}</span>
                    </motion.button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Interstitial Warning Dialog for External Links */}
          <AnimatePresence initial={false}>
            {pendingExternalUrl && (
              <motion.div
                key="external-link-warning"
                role="alertdialog"
                aria-label={t.linkWarningTitle}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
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
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setPendingExternalUrl(null)}
                    className="min-h-[38px] px-4 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-xs font-medium text-[#f5f5f7] transition-colors cursor-pointer"
                  >
                    {t.cancel}
                  </motion.button>
                  <motion.a
                    whileTap={{ scale: 0.96 }}
                    href={pendingExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setPendingExternalUrl(null)}
                    className="btn-sheen min-h-[38px] px-4 rounded-full bg-[#f5f5f7] text-[#080809] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>{t.openExternalLink}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </motion.a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </BottomSheet>
  );
}
