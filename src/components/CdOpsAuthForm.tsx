import React, { useEffect, useState } from 'react';
import { KeyRound, Lock, ShieldCheck, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import {
  CdOpsAuthStatus,
  CdOpsOperatorSession,
  authenticateCdOpsWithGoogle,
  bootstrapMasterPassphraseOnServer,
  fetchCdOpsAuthStatus,
  verifyMasterPassphraseOnServer,
} from '../constants/masterAuth';

interface CdOpsAuthFormProps {
  onAuthenticated: (session: CdOpsOperatorSession) => void;
  onCancel?: () => void;
  cancelLabel?: string;
  submitLabel?: string;
  autoFocus?: boolean;
}

export const CdOpsAuthForm: React.FC<CdOpsAuthFormProps> = ({
  onAuthenticated,
  onCancel,
  cancelLabel = 'Cancel',
  submitLabel = 'Authorize',
  autoFocus = false,
}) => {
  const [status, setStatus] = useState<CdOpsAuthStatus | null>(null);
  const [mode, setMode] = useState<'login' | 'bootstrap'>('login');
  const [passphrase, setPassphrase] = useState('');
  const [confirmPassphrase, setConfirmPassphrase] = useState('');
  const [operatorEmail, setOperatorEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchCdOpsAuthStatus().then((res) => {
      if (!mounted) return;
      setStatus(res);
      if (res.needsFirstRunBootstrap) {
        setMode('bootstrap');
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleSubmitting(true);
    try {
      const result = await authenticateCdOpsWithGoogle();
      if (result.success && result.session) {
        onAuthenticated(result.session);
      } else {
        setError(result.error || 'Google verification failed.');
      }
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const handleKeySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'bootstrap') {
      if (passphrase.trim().length < 8) {
        setError('Choose a passphrase of at least 8 characters.');
        return;
      }
      if (passphrase !== confirmPassphrase) {
        setError('Passphrases do not match.');
        return;
      }
      setSubmitting(true);
      try {
        const result = await bootstrapMasterPassphraseOnServer(passphrase, operatorEmail);
        if (result.success && result.session) {
          onAuthenticated(result.session);
        } else {
          setError(result.error || 'Could not claim first-run operator passphrase.');
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!passphrase.trim()) {
      setError('Enter your operator key.');
      return;
    }
    setSubmitting(true);
    try {
      const result = await verifyMasterPassphraseOnServer(passphrase);
      if (result.success && result.session) {
        onAuthenticated(result.session);
      } else {
        if (result.needsFirstRunBootstrap) {
          setMode('bootstrap');
        }
        setError(result.error || 'Invalid operator key.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Primary Recommended Verification: Authorized Google Account */}
      <button
        type="button"
        disabled={googleSubmitting || submitting}
        onClick={handleGoogleSignIn}
        className="w-full py-2.5 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
      >
        {googleSubmitting ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <ShieldCheck size={15} className="text-emerald-400 dark:text-emerald-600" />
        )}
        <span>{googleSubmitting ? 'Verifying Google Account...' : 'Sign in with Authorized Google Account'}</span>
      </button>

      <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-slate-400">
        <div className="h-px flex-1 bg-[#e3e6ea] dark:bg-[#262b36]" />
        <span>{mode === 'bootstrap' ? 'Or First-Run Operator Key Setup' : 'Or Server Operator Key'}</span>
        <div className="h-px flex-1 bg-[#e3e6ea] dark:bg-[#262b36]" />
      </div>

      {mode === 'bootstrap' && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed space-y-1">
          <div className="flex items-center gap-1.5 font-semibold">
            <Sparkles size={13} className="text-amber-600 dark:text-amber-400 shrink-0" />
            <span>First-Run Operator Passphrase Setup</span>
          </div>
          <p>
            No server master passphrase has been claimed yet. Claim your private CD-Ops passphrase below (stored salted &amp; scrypt-hashed on the server) or sign in above with your authorized Google account.
          </p>
        </div>
      )}

      <form onSubmit={handleKeySubmit} className="space-y-3">
        {mode === 'bootstrap' && (
          <div className="space-y-1">
            <label className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 block">
              Operator Email (Optional Audit Record)
            </label>
            <input
              type="email"
              value={operatorEmail}
              onChange={(e) => {
                setOperatorEmail(e.target.value);
                setError(null);
              }}
              placeholder="founder@civicduty.site"
              className="w-full px-3 py-2 rounded-xl border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] text-xs font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>
        )}

        <div className="space-y-1">
          <label className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 block">
            {mode === 'bootstrap' ? 'Create Operator Passphrase (min 8 chars)' : 'Server Operator Key'}
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              {mode === 'bootstrap' ? <Lock size={14} /> : <KeyRound size={14} />}
            </div>
            <input
              type="password"
              value={passphrase}
              onChange={(e) => {
                setPassphrase(e.target.value);
                setError(null);
              }}
              placeholder={mode === 'bootstrap' ? 'Create private passphrase...' : 'Enter server operator key...'}
              autoFocus={autoFocus}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] text-xs font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        </div>

        {mode === 'bootstrap' && (
          <div className="space-y-1">
            <label className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 block">
              Confirm Operator Passphrase
            </label>
            <input
              type="password"
              value={confirmPassphrase}
              onChange={(e) => {
                setConfirmPassphrase(e.target.value);
                setError(null);
              }}
              placeholder="Re-enter passphrase..."
              className="w-full px-3 py-2.5 rounded-xl border border-[#e3e6ea] dark:border-[#262b36] bg-[#f8f9fa] dark:bg-[#0e1116] text-xs font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>
        )}

        {error && (
          <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">{error}</p>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          {onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {cancelLabel}
            </button>
          ) : (
            <span className="text-[10px] font-mono text-slate-400">
              {status?.hasEnvMasterKey ? 'Env Key Protected' : 'Server-Verified Session'}
            </span>
          )}
          <button
            type="submit"
            disabled={submitting || googleSubmitting}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
          >
            {submitting && <Loader2 size={13} className="animate-spin" />}
            <span>{mode === 'bootstrap' ? 'Save Key & Sign In' : submitLabel}</span>
            {!submitting && <ArrowRight size={13} />}
          </button>
        </div>
      </form>
    </div>
  );
};
