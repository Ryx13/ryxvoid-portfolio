import React, { useEffect, useId, useRef, useState } from 'react';
import { Lock } from 'lucide-react';

const input = 'w-full bg-ink border border-ink-line rounded-md px-4 py-3 text-ink-text focus:outline-none focus-visible:ring-2 focus-visible:ring-midnight';

// Name and password first, then the code from your authenticator app.
// Everything is checked on the server; this form only passes it along.
export const AdminLogin: React.FC<{ onLogin: () => void; onCancel: () => void; note?: string }> = ({ onLogin, onCancel, note }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'password' | 'code'>('password');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const ids = useId();
  const first = useRef<HTMLInputElement>(null);

  useEffect(() => { first.current?.focus(); }, [step]);
  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [onCancel]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, ...(step === 'code' ? { code } : {}) }),
      });
      if (response.ok) return onLogin();
      const data = await response.json().catch(() => ({}));
      if (data.needCode && step === 'password') return setStep('code');
      setCode('');
      const minutes = Math.ceil(Number(response.headers.get('Retry-After')) / 60);
      setError(response.status === 429 ? `Too many failed attempts. Try again in ${minutes || 15} min.` : data.error || 'Login failed. Try again.');
    } catch {
      setError("Can't reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby={`${ids}t`} className="fixed inset-0 z-[130] bg-black/90 flex items-center justify-center p-4 text-ink-text">
      <form onSubmit={submit} className="w-full max-w-sm bg-ink-panel border border-ink-line rounded-xl p-8 space-y-5">
        <div>
          <Lock className="text-midnight mb-4" size={26} />
          <h2 id={`${ids}t`} className="text-xl font-bold">{step === 'password' ? 'Admin login' : 'Security code'}</h2>
          <p className="text-sm text-ink-muted mt-1">
            {step === 'code' ? 'Enter the 6-digit code from your authenticator app, or a backup code.' : note || 'Attempts are limited and recorded.'}
          </p>
        </div>
        {step === 'password' ? (
          <>
            <div>
              <label htmlFor={`${ids}u`} className="block text-sm text-ink-muted mb-1.5">User name</label>
              <input ref={first} id={`${ids}u`} name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required value={username} onChange={(e) => setUsername(e.target.value)} className={input} />
            </div>
            <div>
              <label htmlFor={`${ids}p`} className="block text-sm text-ink-muted mb-1.5">Password</label>
              <input id={`${ids}p`} name="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
            </div>
          </>
        ) : (
          <div>
            <label htmlFor={`${ids}c`} className="block text-sm text-ink-muted mb-1.5">Code</label>
            <input ref={first} id={`${ids}c`} name="code" autoComplete="one-time-code" spellCheck={false} required value={code} onChange={(e) => setCode(e.target.value)} className={`${input} font-mono text-lg tracking-widest`} />
          </div>
        )}
        {error && <p role="alert" className="text-sm text-bad">{error}</p>}
        <div className="flex gap-3">
          <button type="submit" disabled={busy} className="flex-1 py-3 rounded-md bg-midnight text-white font-semibold hover:bg-[#7c4af0] disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">{busy ? 'Checking' : 'Log in'}</button>
          <button type="button" onClick={onCancel} className="px-5 rounded-md border border-ink-line hover:bg-ink-raised focus:outline-none focus-visible:ring-2 focus-visible:ring-midnight">Cancel</button>
        </div>
      </form>
    </div>
  );
};
