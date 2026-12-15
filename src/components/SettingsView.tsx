import React, { useState } from 'react';
import { AlertTriangle, Check, Copy, ExternalLink, LogOut, ShieldAlert, Trash2 } from 'lucide-react';
import type { TranslationKeys } from '../i18n/translations';
import type { AppPreferences, Language, MailTmAccount } from '../types/mailtm';
import { BottomSheet } from './BottomSheet';

type SettingsViewProps = {
  account: MailTmAccount | null;
  preferences: AppPreferences;
  onUpdatePreferences: (next: AppPreferences) => void;
  onClearLocalSession: () => void;
  onDeleteAccountPermanently: () => Promise<void>;
  t: TranslationKeys;
};

export function SettingsView({
  account,
  preferences,
  onUpdatePreferences,
  onClearLocalSession,
  onDeleteAccountPermanently,
  t,
}: SettingsViewProps) {
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [copiedAddr, setCopiedAddr] = useState(false);

  const handleCopyAddress = async () => {
    if (!account) return;
    try {
      await navigator.clipboard.writeText(account.address);
      setCopiedAddr(true);
      window.setTimeout(() => setCopiedAddr(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleToggleNotifications = async () => {
    if (!preferences.browserNotifications) {
      if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
        const permission = await Notification.requestPermission().catch(() => 'denied');
        if (permission !== 'granted') return;
      }
    }
    onUpdatePreferences({
      ...preferences,
      browserNotifications: !preferences.browserNotifications,
    });
  };

  const handleConfirmDeleteAccount = async () => {
    setDeletingAccount(true);
    try {
      await onDeleteAccountPermanently();
      setConfirmDeleteOpen(false);
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-[#f5f5f7]">{t.settingsTitle}</h2>
        <p className="text-xs text-[#92929b] mt-1">{t.settingsSubtitle}</p>
      </div>

      {/* Session & Security Section */}
      <section className="rounded-[22px] bg-[#121214] border border-white/[0.07] p-4 sm:p-5 space-y-4">
        <h3 className="text-sm font-semibold text-[#f5f5f7]">{t.sessionSectionTitle}</h3>

        {account ? (
          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-[#19191d] border border-white/[0.06] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] text-[#92929b]">{t.activeAddressLabel}</div>
                <div className="text-sm font-mono text-[#f5f5f7] truncate mt-0.5">
                  {account.address}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyAddress}
                aria-label={t.copyAddress}
                className="min-h-[38px] px-3 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-xs font-medium text-[#f5f5f7] inline-flex items-center gap-1.5 shrink-0"
              >
                {copiedAddr ? <Check className="w-3.5 h-3.5 text-[#55c99a]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedAddr ? t.copied : t.copyAddress}</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={onClearLocalSession}
                className="flex-1 min-h-[44px] px-4 rounded-2xl bg-[#19191d] hover:bg-[#222228] border border-white/[0.08] text-left flex items-center gap-3 transition-colors"
              >
                <LogOut className="w-4 h-4 text-[#d7d7dc] shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-[#f5f5f7]">{t.clearLocalSession}</div>
                  <div className="text-[11px] text-[#92929b] mt-0.5">{t.clearLocalSessionDesc}</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(true)}
                className="flex-1 min-h-[44px] px-4 rounded-2xl bg-[#ed7474]/10 hover:bg-[#ed7474]/15 border border-[#ed7474]/25 text-left flex items-center gap-3 transition-colors"
              >
                <Trash2 className="w-4 h-4 text-[#ed7474] shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-[#ed7474]">{t.deleteAccountBtn}</div>
                  <div className="text-[11px] text-[#92929b] mt-0.5">{t.deleteAccountDesc}</div>
                </div>
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-[#92929b]">{t.noMailboxDesc}</p>
        )}
      </section>

      {/* Preferences Section */}
      <section className="rounded-[22px] bg-[#121214] border border-white/[0.07] p-4 sm:p-5 space-y-4">
        <h3 className="text-sm font-semibold text-[#f5f5f7]">{t.preferencesSectionTitle}</h3>

        <div className="flex items-center justify-between gap-3 py-1">
          <span className="text-xs font-medium text-[#d7d7dc]">{t.languageLabel}</span>
          <div className="inline-flex items-center p-1 rounded-full bg-[#19191d] border border-white/[0.07]">
            {(['id', 'en'] as Language[]).map((langOption) => (
              <button
                key={langOption}
                type="button"
                onClick={() => onUpdatePreferences({ ...preferences, language: langOption })}
                className={`min-h-[32px] px-3 rounded-full text-xs font-semibold transition-colors ${
                  preferences.language === langOption
                    ? 'bg-[#f5f5f7] text-[#080809]'
                    : 'text-[#92929b] hover:text-[#f5f5f7]'
                }`}
              >
                {langOption === 'id' ? 'Indonesia' : 'English'}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-white/[0.06] pt-3 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#d7d7dc]">{t.remoteImagesSettingLabel}</div>
            <div className="text-[11px] text-[#92929b] mt-0.5">{t.remoteImagesSettingDesc}</div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={preferences.loadRemoteImagesByDefault}
            aria-label={t.remoteImagesSettingLabel}
            onClick={() =>
              onUpdatePreferences({
                ...preferences,
                loadRemoteImagesByDefault: !preferences.loadRemoteImagesByDefault,
              })
            }
            className={`w-12 h-7 rounded-full transition-colors p-1 shrink-0 ${
              preferences.loadRemoteImagesByDefault ? 'bg-[#55c99a]' : 'bg-[#2a2a30]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                preferences.loadRemoteImagesByDefault ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="border-t border-white/[0.06] pt-3 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#d7d7dc]">{t.notificationsSettingLabel}</div>
            <div className="text-[11px] text-[#92929b] mt-0.5">{t.notificationsSettingDesc}</div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={preferences.browserNotifications}
            aria-label={t.notificationsSettingLabel}
            onClick={() => void handleToggleNotifications()}
            className={`w-12 h-7 rounded-full transition-colors p-1 shrink-0 ${
              preferences.browserNotifications ? 'bg-[#55c99a]' : 'bg-[#2a2a30]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                preferences.browserNotifications ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* About, Limitations & Mail.tm Attribution */}
      <section className="rounded-[22px] bg-[#121214] border border-white/[0.07] p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-[#e4b66a]" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-[#f5f5f7]">{t.aboutSectionTitle}</h3>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-medium text-[#d7d7dc]">{t.limitationsTitle}</div>
          <p className="text-xs text-[#92929b] leading-relaxed">{t.limitationsBody}</p>
        </div>

        <div className="pt-2 border-t border-white/[0.06] flex flex-wrap items-center gap-4 text-xs">
          <a
            href="https://mail.tm/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#f5f5f7] hover:underline inline-flex items-center gap-1"
          >
            <span>{t.attributionLabel}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href="https://docs.mail.tm/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#92929b] hover:text-[#f5f5f7] inline-flex items-center gap-1"
          >
            <span>{t.docsLinkLabel}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href="https://mail.tm/en/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#92929b] hover:text-[#f5f5f7] inline-flex items-center gap-1"
          >
            <span>{t.termsLinkLabel}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </section>

      {/* Destructive Delete Account Confirmation Sheet */}
      <BottomSheet
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        ariaLabel={t.deleteAccountConfirmTitle}
        closeLabel={t.close}
        maxWidthClass="lg:max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-[#ed7474]/15 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-[#ed7474]" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#f5f5f7]">{t.deleteAccountConfirmTitle}</h3>
              <p className="text-xs text-[#92929b] mt-1 leading-relaxed">
                {t.deleteAccountConfirmBody}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(false)}
              className="min-h-[42px] px-4 rounded-full bg-[#1b1b1f] text-xs font-semibold text-[#f5f5f7]"
            >
              {t.cancel}
            </button>
            <button
              type="button"
              disabled={deletingAccount}
              onClick={() => void handleConfirmDeleteAccount()}
              className="min-h-[42px] px-5 rounded-full bg-[#ed7474] text-[#080809] text-xs font-bold hover:opacity-90 disabled:opacity-50"
            >
              {deletingAccount ? '…' : t.deleteAccountConfirmAction}
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
