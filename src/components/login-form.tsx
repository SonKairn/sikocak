'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2, LogIn } from 'lucide-react';
import { useI18n, useToast } from './providers';
import { LanguageToggle } from './language-toggle';

export function LoginForm({ mockMode }: { mockMode: boolean }) {
  const { t } = useI18n();
  const { push } = useToast();
  const router = useRouter();
  const [email, setEmail] = useState(mockMode ? 'admin@guttamoments.local' : '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mockMode) {
        const res = await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        if (!res.ok) throw new Error('INVALID');
      } else {
        const { initializeApp, getApps } = await import('firebase/app');
        const { getAuth, signInWithEmailAndPassword } = await import('firebase/auth');
        const app = getApps().length
          ? getApps()[0]
          : initializeApp({
              apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
              authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
              projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
              appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
            });
        const credential = await signInWithEmailAndPassword(getAuth(app), email.trim(), password);
        const idToken = await credential.user.getIdToken();
        const res = await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        });
        if (!res.ok) {
          await fetch('/api/auth/session', { method: 'DELETE' }).catch(() => {});
          throw new Error('INVALID');
        }
      }
      push(t('common.saved'), 'success');
      router.replace('/admin');
      router.refresh();
    } catch {
      setError(t('admin.loginError'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="paper-grain min-h-screen">
      <div className="mx-auto grid min-h-screen max-w-[1280px] lg:grid-cols-[1.02fr_0.98fr]">
        <div className="dark-grain relative hidden overflow-hidden p-10 text-paper lg:flex lg:flex-col lg:justify-between xl:p-14">
          <img src="/images/celebration.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20 vintage-photo" />
          <div className="absolute inset-0 bg-gradient-to-b from-navy/80 via-navy/75 to-navy" />
          <Link href="/" className="relative z-10 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-wine font-display text-2xl italic text-paper">G</span>
            <span className="font-display text-[28px] font-medium leading-none">Gutta Moments</span>
          </Link>
          <div className="relative z-10 max-w-[480px]">
            <div className="font-script text-4xl text-gold">Ruang kerja studio.</div>
            <h2 className="mt-2 font-display text-[clamp(3rem,5vw,4.7rem)] font-medium leading-[0.9] tracking-[-0.025em]">
              Setiap detail kecil, di satu tempat.
            </h2>
            <p className="mt-6 text-sm leading-7 text-paper/60">
              Periksa pembayaran dengan tenang, terbitkan cerita, dan jaga setiap link tetap istimewa untuk penerimanya.
            </p>
          </div>
          <div className="relative z-10 text-[10px] font-bold uppercase tracking-[0.2em] text-paper/40">Small Moments, Meaningful Memories.</div>
        </div>

        <div className="flex flex-col px-5 py-6 sm:px-10 lg:justify-center xl:px-16">
          <div className="flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-muted transition hover:text-navy">
              <ArrowLeft className="h-4 w-4" /> {t('admin.backSite')}
            </Link>
            <LanguageToggle />
          </div>
          <div className="mx-auto my-auto w-full max-w-[420px] py-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-wine/10 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-wine">
              <span className="h-1.5 w-1.5 rounded-full bg-wine" /> Admin only
            </div>
            <h1 className="mt-5 font-display text-[clamp(2.8rem,6vw,4.2rem)] font-medium leading-[0.9] tracking-[-0.025em] text-navy">
              {t('admin.loginTitle')}
            </h1>
            <p className="mt-4 text-sm leading-7 text-muted">{t('admin.loginBody')}</p>

            {mockMode && (
              <div className="mt-5 rounded-2xl border border-gold/50 bg-gold/15 px-4 py-3.5 text-[11.5px] leading-5 text-navy/80">
                <p className="font-bold">{t('admin.mockNote')}</p>
                <p className="mt-1 opacity-80">{t('admin.mockCredentials')}</p>
              </div>
            )}

            <form onSubmit={submit} className="mt-7 space-y-5">
              <div>
                <label htmlFor="login-email" className="field-label">{t('admin.loginEmail')}</label>
                <input id="login-email" type="email" required autoComplete="username" className="field-input" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <label htmlFor="login-password" className="field-label">{t('admin.loginPassword')}</label>
                <input id="login-password" type="password" required autoComplete="current-password" className="field-input" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              {error && <p className="rounded-xl bg-wine/10 px-4 py-3 text-xs font-semibold leading-5 text-wine" role="alert">{error}</p>}
              <button
                type="submit"
                disabled={busy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy px-6 py-4 text-sm font-bold text-paper shadow-xl shadow-navy/20 transition hover:-translate-y-0.5 hover:bg-navy-soft disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                {busy ? t('common.loading') : t('admin.loginButton')}
              </button>
            </form>
            <p className="mt-5 text-center text-[11px] leading-5 text-muted">
              {t('checkout.contact')}: {mockMode ? 'Local mock mode' : 'Firebase Authentication (email & password)'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
