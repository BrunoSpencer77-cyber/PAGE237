import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Logo } from '../common/Logo';
import { AlertCircle, CheckCircle2, KeyRound, Mail, Phone, User, X } from 'lucide-react';
import {
  confirmEmailCode,
  confirmWhatsAppCode,
  getAvailableAuthMethods,
  sendEmailCode,
  sendWhatsAppCode,
  signInWithApple,
  signInWithGoogle,
  type AvailableAuthMethods,
  type AuthProfile,
} from '../../config/supabase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, initialMode = 'login' }) => {
  const { setActiveView, setCurrentUser } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [step, setStep] = useState<'contact' | 'code'>('contact');
  const [channel, setChannel] = useState<'email' | 'whatsapp'>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [verifiedPhone, setVerifiedPhone] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [authMethods, setAuthMethods] = useState<AvailableAuthMethods>({
    email: true,
    google: false,
    apple: false,
    phone: false,
  });

  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    let isCurrent = true;
    void getAvailableAuthMethods().then(methods => {
      if (!isCurrent) return;
      setAuthMethods(methods);
      if (!methods.email && methods.phone) setChannel('whatsapp');
    });

    // OAuth failures return in the URL fragment. Keep the message readable and
    // remove provider error details from the address bar.
    const fragment = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    if (fragment.has('error') || fragment.has('error_code')) {
      setErrorMsg('La connexion a échoué. Réessayez ou choisissez un autre moyen.');
      window.history.replaceState({}, document.title, `${window.location.pathname}${window.location.search}`);
    }

    return () => { isCurrent = false; };
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const clearMessages = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  const completeSignIn = (profile: AuthProfile) => {
    setCurrentUser({
      id: profile.uid,
      email: profile.email,
      displayName: profile.displayName || displayName || 'Utilisateur PAGE_237',
      role: profile.role,
      photoURL: profile.photoURL,
      phoneNumber: profile.phoneNumber,
      isVerified: true,
      createdAt: new Date().toISOString(),
    });
    setSuccessMsg(mode === 'register' ? 'Votre compte est prêt. Bienvenue sur PAGE_237 !' : 'Vous êtes connecté.');
    window.setTimeout(() => {
      onClose();
      setSuccessMsg('');
    }, 800);
  };

  const handleSocialSignIn = async (provider: 'google' | 'apple') => {
    const isAvailable = provider === 'google' ? authMethods.google : authMethods.apple;
    if (!isAvailable) return;
    clearMessages();
    setLoading(true);
    const result = provider === 'google' ? await signInWithGoogle() : await signInWithApple();
    setLoading(false);

    if (result.success && result.redirecting) {
      setSuccessMsg(`Ouverture de ${provider === 'google' ? 'Google' : 'Apple'}…`);
      return;
    }
    if (result.success && result.profile) {
      completeSignIn(result.profile);
      return;
    }
    setErrorMsg(result.error || 'Connexion impossible. Réessayez dans un instant.');
  };

  const handleSendCode = async (event: React.FormEvent) => {
    event.preventDefault();
    clearMessages();
    if (mode === 'register' && !displayName.trim()) {
      setErrorMsg('Saisissez votre nom complet.');
      return;
    }

    setLoading(true);
    if (channel === 'email') {
      const normalizedEmail = email.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
        setLoading(false);
        setErrorMsg('Saisissez une adresse e-mail valide.');
        return;
      }
      const result = await sendEmailCode(normalizedEmail, displayName, mode === 'register');
      setLoading(false);
      if (!result.success) {
        setErrorMsg(result.error || 'Impossible d’envoyer le code. Réessayez.');
        return;
      }
      setEmail(normalizedEmail);
      setSuccessMsg(`Code envoyé à ${normalizedEmail}.`);
    } else {
      const result = await sendWhatsAppCode(phone, displayName, mode === 'register');
      setLoading(false);
      if (!result.success || !result.phone) {
        setErrorMsg(result.error || 'Impossible d’envoyer le code WhatsApp. Vérifiez le numéro.');
        return;
      }
      setVerifiedPhone(result.phone);
      setSuccessMsg(`Code envoyé au ${result.phone}.`);
    }
    setCode('');
    setStep('code');
  };

  const handleVerifyCode = async (event: React.FormEvent) => {
    event.preventDefault();
    clearMessages();
    const cleanCode = code.replace(/\s/g, '');
    if (!/^\d{6,10}$/.test(cleanCode)) {
      setErrorMsg('Saisissez le code reçu.');
      return;
    }

    setLoading(true);
    const result = channel === 'email'
      ? await confirmEmailCode(email, cleanCode)
      : await confirmWhatsAppCode(verifiedPhone || phone, cleanCode);
    setLoading(false);
    if (!result.success || !result.profile) {
      setErrorMsg(result.error || 'Ce code est invalide ou expiré. Demandez-en un nouveau.');
      return;
    }
    completeSignIn(result.profile);
  };

  const switchMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    setStep('contact');
    setCode('');
    clearMessages();
  };

  const openLegalPage = (view: string) => {
    onClose();
    setActiveView(view);
  };

  const providerButton = (provider: 'google' | 'apple') => {
    const available = provider === 'google' ? authMethods.google : authMethods.apple;
    const label = provider === 'google' ? 'Google' : 'Apple';
    const actionLabel = mode === 'register' ? 'Créer un compte avec' : 'Continuer avec';
    return (
      <button
        key={provider}
        type="button"
        onClick={() => void handleSocialSignIn(provider)}
        disabled={loading || !available}
        aria-label={available ? `${actionLabel} ${label}` : `${label}, indisponible actuellement`}
        className="flex min-h-14 w-full items-center justify-start gap-3 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005C3E] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
      >
        {provider === 'google' ? (
          <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z" />
            <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
          </svg>
        ) : (
          <svg className="h-5 w-5 shrink-0 fill-current" viewBox="0 0 384 512" aria-hidden="true">
            <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.4 20.7-88.6 20.7-15 0-49.5-19.7-76.5-19.7C63.2 141.2 2 186.5 2 277c0 26.7 4.9 54.3 14.7 82.8 13.1 37.5 60.3 129.4 109.5 127.9 25.7-.6 43.8-18.2 76.6-18.2 31.8 0 48.6 18.2 77.3 18.2 49.6-.7 92.3-84.3 104.8-121.9-66.5-31.3-66.2-92.7-66.2-97.1zM261.3 104.5c27.3-32.4 24.8-62 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 72 26.1 2 50-11.4 69.5-34.4z" />
          </svg>
        )}
        <span className="flex-1 text-left">{actionLabel} {label}</span>
        {!available && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">Indisponible</span>}
      </button>
    );
  };

  const selectedChannelAvailable = channel === 'email' ? authMethods.email : authMethods.phone;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:p-4">
      <section role="dialog" aria-modal="true" aria-labelledby="auth-modal-title" className="relative my-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 sm:right-4 sm:top-4"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="mb-5 flex flex-col items-center text-center sm:mb-6">
          <Logo size="sm" className="mb-4" />
          <h2 id="auth-modal-title" className="text-2xl font-extrabold tracking-tight text-slate-900">
            {step === 'code' ? 'Saisissez votre code' : mode === 'register' ? 'Créer votre compte' : 'Connexion'}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {step === 'code'
              ? `Le code a été envoyé ${channel === 'email' ? `à ${email}` : `au ${verifiedPhone}`}.`
              : mode === 'register' ? 'Rejoignez PAGE_237 en quelques instants.' : 'Connectez-vous à votre compte PAGE_237.'}
          </p>
        </div>

        {successMsg && (
          <div role="status" className="mb-4 flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div role="alert" className="mb-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {step === 'contact' ? (
          <div className="space-y-5">
            <div className="space-y-2">
              {providerButton('google')}
              {providerButton('apple')}
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="h-px flex-1 bg-slate-200" />
              <span>ou avec un code</span>
              <span className="h-px flex-1 bg-slate-200" />
            </div>

            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 text-sm font-semibold">
              <button
                type="button"
                onClick={() => { if (authMethods.email) { setChannel('email'); clearMessages(); } }}
                disabled={!authMethods.email}
                aria-pressed={channel === 'email'}
                className={`rounded-lg py-2.5 transition disabled:cursor-not-allowed disabled:opacity-50 ${channel === 'email' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >E-mail{!authMethods.email ? ' · indisponible' : ''}</button>
              <button
                type="button"
                onClick={() => { if (authMethods.phone) { setChannel('whatsapp'); clearMessages(); } }}
                disabled={!authMethods.phone}
                aria-pressed={channel === 'whatsapp'}
                className={`rounded-lg py-2.5 transition disabled:cursor-not-allowed disabled:opacity-50 ${channel === 'whatsapp' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >WhatsApp{!authMethods.phone ? ' · indisponible' : ''}</button>
            </div>

            {!authMethods.email && !authMethods.phone && !authMethods.google && !authMethods.apple && (
              <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                Les moyens de connexion ne sont pas encore disponibles. Réessayez plus tard.
              </p>
            )}

            {(channel === 'email' ? authMethods.email : authMethods.phone) && (
              <form onSubmit={handleSendCode} className="space-y-4">
                {mode === 'register' && (
                  <div>
                    <label htmlFor="auth-display-name" className="mb-1.5 block text-sm font-medium text-slate-700">Nom complet</label>
                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 focus-within:border-[#005C3E] focus-within:bg-white">
                      <User className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                      <input id="auth-display-name" type="text" autoComplete="name" placeholder="Votre nom" value={displayName} onChange={event => setDisplayName(event.target.value)} className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400" required />
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="auth-contact" className="mb-1.5 block text-sm font-medium text-slate-700">{channel === 'email' ? 'Adresse e-mail' : 'Numéro WhatsApp'}</label>
                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 focus-within:border-[#005C3E] focus-within:bg-white">
                    {channel === 'email' ? <Mail className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" /> : <Phone className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />}
                    <input
                      id="auth-contact"
                      type={channel === 'email' ? 'email' : 'tel'}
                      autoComplete={channel === 'email' ? 'email' : 'tel'}
                      inputMode={channel === 'email' ? undefined : 'tel'}
                      placeholder={channel === 'email' ? 'vous@exemple.com' : '+237 6XX XXX XXX'}
                      value={channel === 'email' ? email : phone}
                      onChange={event => channel === 'email' ? setEmail(event.target.value) : setPhone(event.target.value)}
                      className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                      required
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading || !selectedChannelAvailable} className="w-full rounded-xl bg-[#005C3E] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#086F4B] disabled:cursor-not-allowed disabled:opacity-60">
                  {loading ? 'Envoi…' : 'Recevoir mon code'}
                </button>
              </form>
            )}
          </div>
        ) : (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div>
              <label htmlFor="auth-code" className="mb-2 block text-center text-sm font-medium text-slate-700">Code de vérification</label>
              <div className="mx-auto flex max-w-xs items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 focus-within:border-[#005C3E] focus-within:bg-white">
                <KeyRound className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <input id="auth-code" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={10} placeholder="Saisissez le code reçu" value={code} onChange={event => setCode(event.target.value)} className="w-full bg-transparent text-center text-sm tracking-[0.25em] outline-none placeholder:tracking-normal" required />
              </div>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => { setStep('contact'); setCode(''); clearMessages(); }} className="flex-1 rounded-xl bg-slate-100 px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-200">Modifier</button>
              <button type="submit" disabled={loading} className="flex-1 rounded-xl bg-[#005C3E] px-3 py-3 text-sm font-bold text-white hover:bg-[#086F4B] disabled:opacity-60">{loading ? 'Vérification…' : 'Valider'}</button>
            </div>
          </form>
        )}

        {step === 'contact' && (
          <p className="mt-5 text-center text-sm text-slate-500">
            {mode === 'login' ? 'Pas encore de compte ?' : 'Déjà un compte ?'}{' '}
            <button type="button" onClick={switchMode} className="font-bold text-[#005C3E] hover:underline">
              {mode === 'login' ? 'Créer un compte' : 'Se connecter'}
            </button>
          </p>
        )}

        <nav aria-label="Documents légaux" className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
          {[
            ['terms', 'CGU'],
            ['sales-terms', 'CGV'],
            ['privacy', 'Confidentialité'],
          ].map(([view, label]) => (
            <button key={view} type="button" onClick={() => openLegalPage(view)} className="hover:text-[#005C3E] hover:underline">{label}</button>
          ))}
        </nav>
      </section>
    </div>
  );
};
