import React, { useEffect, useState } from 'react';
import { Check, Copy, Eye, EyeOff, RefreshCw, Shuffle } from 'lucide-react';
import type { TranslationKeys } from '../i18n/translations';
import type { MailTmDomain } from '../types/mailtm';
import {
  generateRandomUsername,
  generateStrongPassword,
  sanitizeUsernameInput,
} from '../utils/formatters';
import { BottomSheet } from './BottomSheet';

type CreateMailboxSheetProps = {
  open: boolean;
  initialMode?: 'create' | 'login';
  onClose: () => void;
  domains: MailTmDomain[];
  domainsLoading: boolean;
  domainsError?: string | null;
  onRefreshDomains: () => Promise<void>;
  onCreateAccountAndLogin: (address: string, password: string) => Promise<{
    accountCreatedOnly?: boolean;
    errorMessage?: string;
  }>;
  onLoginExisting: (address: string, password: string) => Promise<{ errorMessage?: string }>;
  t: TranslationKeys;
};

export function CreateMailboxSheet({
  open,
  initialMode = 'create',
  onClose,
  domains,
  domainsLoading,
  domainsError,
  onRefreshDomains,
  onCreateAccountAndLogin,
  onLoginExisting,
  t,
}: CreateMailboxSheetProps) {
  const [mode, setMode] = useState<'create' | 'login'>(initialMode);
  const [username, setUsername] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [loginAddress, setLoginAddress] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [accountCreatedRetryAddress, setAccountCreatedRetryAddress] = useState<string | null>(null);
  const [copiedCreds, setCopiedCreds] = useState(false);

  const activeDomains = domains.filter((d) => d.isActive && !d.isPrivate);

  useEffect(() => {
    if (!open) return;
    setMode(initialMode);
    setErrorMsg(null);
    setAccountCreatedRetryAddress(null);
    setCopiedCreds(false);
    if (initialMode === 'create') {
      setUsername((prev) => prev || generateRandomUsername());
      setPassword((prev) => prev || generateStrongPassword(16));
    } else {
      setPassword('');
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (activeDomains.length > 0 && !activeDomains.some((d) => d.domain === selectedDomain)) {
      setSelectedDomain(activeDomains[0].domain);
    }
  }, [activeDomains, selectedDomain]);

  const fullAddress =
    mode === 'create'
      ? selectedDomain
        ? `${sanitizeUsernameInput(username)}@${selectedDomain}`
        : sanitizeUsernameInput(username)
      : loginAddress.trim().toLowerCase();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);

    if (mode === 'create') {
      const cleanUser = sanitizeUsernameInput(username);
      if (cleanUser.length < 3) {
        setErrorMsg(t.errors.UNPROCESSABLE);
        return;
      }
      if (!selectedDomain) {
        setErrorMsg(t.domainUnavailable);
        return;
      }
      if (password.length < 6) {
        setErrorMsg(t.errors.BAD_REQUEST);
        return;
      }

      const address = `${cleanUser}@${selectedDomain}`;
      setSubmitting(true);
      try {
        if (accountCreatedRetryAddress === address) {
          const res = await onLoginExisting(address, password);
          if (res.errorMessage) {
            setErrorMsg(res.errorMessage);
          } else {
            onClose();
          }
        } else {
          const res = await onCreateAccountAndLogin(address, password);
          if (res.accountCreatedOnly) {
            setAccountCreatedRetryAddress(address);
            setErrorMsg(t.tokenRetryNotice);
          } else if (res.errorMessage) {
            setErrorMsg(res.errorMessage);
          } else {
            onClose();
          }
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Login mode
    if (!fullAddress.includes('@') || !password) {
      setErrorMsg(t.errors.BAD_REQUEST);
      return;
    }
    setSubmitting(true);
    try {
      const res = await onLoginExisting(fullAddress, password);
      if (res.errorMessage) {
        setErrorMsg(res.errorMessage);
      } else {
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCredentials = async () => {
    if (!fullAddress || !password) return;
    try {
      await navigator.clipboard.writeText(`${fullAddress}\n${password}`);
      setCopiedCreds(true);
      window.setTimeout(() => setCopiedCreds(false), 1800);
    } catch {
      // Ignore clipboard error
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      ariaLabel={t.createModalTitle}
      closeLabel={t.close}
      maxWidthClass="lg:max-w-lg"
    >
      <div className="space-y-5">
        <div>
          <span className="text-xs font-medium text-[#92929b]">{t.temporaryInbox}</span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#f5f5f7] mt-1">
            {t.createModalTitle}
          </h2>
          <p className="text-xs text-[#92929b] mt-1">{t.createModalSubtitle}</p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#1b1b1f] border border-white/[0.07]">
          <button
            type="button"
            onClick={() => {
              setMode('create');
              setErrorMsg(null);
              if (!username) setUsername(generateRandomUsername());
              if (!password) setPassword(generateStrongPassword(16));
            }}
            className={`min-h-[38px] rounded-full text-xs font-semibold transition-colors ${
              mode === 'create'
                ? 'bg-[#f5f5f7] text-[#080809]'
                : 'text-[#92929b] hover:text-[#f5f5f7]'
            }`}
          >
            {t.modeCreate}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
              setAccountCreatedRetryAddress(null);
            }}
            className={`min-h-[38px] rounded-full text-xs font-semibold transition-colors ${
              mode === 'login'
                ? 'bg-[#f5f5f7] text-[#080809]'
                : 'text-[#92929b] hover:text-[#f5f5f7]'
            }`}
          >
            {t.modeLogin}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'create' ? (
            <>
              {/* Username + Randomize */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="mailbox-username" className="text-xs font-medium text-[#d7d7dc]">
                    {t.usernameLabel}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setUsername(generateRandomUsername());
                      setAccountCreatedRetryAddress(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#f5f5f7] hover:underline"
                  >
                    <Shuffle className="w-3 h-3" />
                    <span>{t.generateRandom}</span>
                  </button>
                </div>
                <input
                  id="mailbox-username"
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(sanitizeUsernameInput(e.target.value));
                    setAccountCreatedRetryAddress(null);
                  }}
                  placeholder={t.usernamePlaceholder}
                  autoComplete="off"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#1b1b1f] border border-white/[0.08] text-sm font-mono text-[#f5f5f7] placeholder:text-[#92929b] focus:outline-none focus:border-white/30"
                />
              </div>

              {/* Domain Select */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="mailbox-domain" className="text-xs font-medium text-[#d7d7dc]">
                    {t.domainLabel}
                  </label>
                  <button
                    type="button"
                    onClick={() => void onRefreshDomains()}
                    disabled={domainsLoading}
                    className="inline-flex items-center gap-1 text-xs text-[#92929b] hover:text-[#f5f5f7]"
                  >
                    <RefreshCw className={`w-3 h-3 ${domainsLoading ? 'animate-spin' : ''}`} />
                    <span>{t.refreshDomains}</span>
                  </button>
                </div>
                <select
                  id="mailbox-domain"
                  value={selectedDomain}
                  onChange={(e) => {
                    setSelectedDomain(e.target.value);
                    setAccountCreatedRetryAddress(null);
                  }}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#1b1b1f] border border-white/[0.08] text-sm font-mono text-[#f5f5f7] focus:outline-none focus:border-white/30"
                >
                  {activeDomains.length === 0 ? (
                    <option value="">{domainsLoading ? 'Memuat domain…' : '—'}</option>
                  ) : (
                    activeDomains.map((d) => (
                      <option key={d.id} value={d.domain}>
                        @{d.domain}
                      </option>
                    ))
                  )}
                </select>
                {domainsError && (
                  <p className="text-[11px] text-[#ed7474]" role="alert">
                    {domainsError}
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-1.5">
              <label htmlFor="login-address" className="text-xs font-medium text-[#d7d7dc]">
                {t.activeAddressLabel}
              </label>
              <input
                id="login-address"
                type="email"
                value={loginAddress}
                onChange={(e) => setLoginAddress(e.target.value)}
                placeholder="nama@domain.com"
                autoComplete="email"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#1b1b1f] border border-white/[0.08] text-sm font-mono text-[#f5f5f7] placeholder:text-[#92929b] focus:outline-none focus:border-white/30"
              />
            </div>
          )}

          {/* Password Field */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="mailbox-password" className="text-xs font-medium text-[#d7d7dc]">
                {t.passwordLabel}
              </label>
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs text-[#92929b] hover:text-[#f5f5f7]"
              >
                {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                <span>{showPassword ? t.hidePassword : t.showPassword}</span>
              </button>
            </div>
            <input
              id="mailbox-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#1b1b1f] border border-white/[0.08] text-sm font-mono text-[#f5f5f7] focus:outline-none focus:border-white/30"
            />
            <p className="text-[11px] text-[#92929b]">{t.passwordHint}</p>
          </div>

          {/* Preview Box */}
          {mode === 'create' && fullAddress && (
            <div className="p-3.5 rounded-2xl bg-[#121214] border border-white/[0.07] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] text-[#92929b]">{t.activeAddressLabel}</div>
                <div className="text-xs font-mono text-[#f5f5f7] truncate mt-0.5">{fullAddress}</div>
              </div>
              <button
                type="button"
                onClick={handleCopyCredentials}
                className="min-h-[34px] px-3 rounded-full bg-[#19191d] border border-white/10 text-xs text-[#f5f5f7] inline-flex items-center gap-1.5 shrink-0"
              >
                {copiedCreds ? <Check className="w-3.5 h-3.5 text-[#55c99a]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCreds ? t.copied : t.copyCredentials}</span>
              </button>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[#ed7474]/10 border border-[#ed7474]/25 text-xs text-[#ed7474]"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] rounded-full bg-[#f5f5f7] text-[#080809] text-sm font-semibold hover:bg-white transition-colors disabled:opacity-50"
          >
            {submitting
              ? mode === 'create'
                ? t.creatingMailbox
                : t.loggingIn
              : accountCreatedRetryAddress
                ? t.retryTokenLogin
                : mode === 'create'
                  ? t.createAndOpen
                  : t.loginAndOpen}
          </button>
        </form>
      </div>
    </BottomSheet>
  );
}
