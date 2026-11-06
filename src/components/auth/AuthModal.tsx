import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { 
  X, Lock, Mail, User, Phone, CheckCircle2, AlertCircle, 
  Building2, Smartphone, ShieldCheck, ArrowRight, RotateCcw, 
  KeyRound, HelpCircle 
} from 'lucide-react';
import { 
  signInWithGoogle, 
  signInWithApple, 
  signInWithEmail,
  registerWithEmail,
  initiatePhoneVerification, 
  confirmPhoneCode,
  clearPhoneRecaptcha
} from '../../config/firebase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { setCurrentUser, switchRole } = useApp();

  const [authMethod, setAuthMethod] = useState<'social' | 'phone' | 'email'>('social');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  
  // Registration role choice (strictly Client or Professional)
  const [selectedRole, setSelectedRole] = useState<'CLIENT' | 'PROFESSIONAL'>('CLIENT');
  
  // Email states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  // Phone auth states
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneStep, setPhoneStep] = useState<'enter_phone' | 'enter_code'>('enter_phone');
  const [smsCode, setSmsCode] = useState('');
  const [phoneInfo, setPhoneInfo] = useState<any>(null);

  // Status & loading
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [consoleGuide, setConsoleGuide] = useState(false);

  // The modal's reCAPTCHA DOM node is removed when the modal closes.
  // Clear Firebase's verifier at that point so reopening creates a fresh one.
  useEffect(() => {
    if (!isOpen) {
      clearPhoneRecaptcha();
      return;
    }
    return () => clearPhoneRecaptcha();
  }, [isOpen]);

  if (!isOpen) return null;

  // 1. GOOGLE SIGN-IN (REAL FIREBASE AUTH)
  const handleGoogleLogin = async () => {
    setLoading(true);
    setErrorMsg('');
    const res = await signInWithGoogle();
    setLoading(false);

    if (res.success && res.profile) {
      setCurrentUser({
        id: res.profile.uid,
        email: res.profile.email,
        displayName: res.profile.displayName,
        role: res.profile.role,
        photoURL: res.profile.photoURL,
        phoneNumber: res.profile.phoneNumber,
        isVerified: true,
        createdAt: new Date().toISOString()
      });

      setSuccessMsg(`Connecté avec succès via Google (${res.profile.displayName || res.profile.email}) !`);
      setTimeout(() => {
        onClose();
        setSuccessMsg('');
      }, 1000);
    } else {
      setErrorMsg(res.error || 'Impossible de se connecter avec Google.');
    }
  };

  // 2. APPLE SIGN-IN (REAL FIREBASE AUTH)
  const handleAppleLogin = async () => {
    setLoading(true);
    setErrorMsg('');
    const res = await signInWithApple();
    setLoading(false);

    if (res.success && res.profile) {
      setCurrentUser({
        id: res.profile.uid,
        email: res.profile.email,
        displayName: res.profile.displayName,
        role: res.profile.role,
        photoURL: res.profile.photoURL,
        phoneNumber: res.profile.phoneNumber,
        isVerified: true,
        createdAt: new Date().toISOString()
      });

      setSuccessMsg('Connecté avec succès via Apple !');
      setTimeout(() => {
        onClose();
        setSuccessMsg('');
      }, 1000);
    } else {
      setErrorMsg(res.error || 'Connexion Apple annulée ou non configurée.');
    }
  };

  // 3. PHONE NUMBER (+237) AUTH
  const normalizeCameroonPhone = (value: string) => {
    let digits = value.replace(/\D/g, '');
    if (digits.startsWith('237') && digits.length === 12) digits = digits.slice(3);
    if (digits.length !== 9) return null;
    return { nationalNumber: digits, formatted: `+237${digits}` };
  };

  const handlePhoneBlur = () => {
    if (!phoneNumber.trim()) return;
    const normalized = normalizeCameroonPhone(phoneNumber);
    if (!normalized) {
      setPhoneInfo(null);
      setErrorMsg('Saisissez les 9 chiffres de votre numéro camerounais après +237.');
      return;
    }
    setPhoneInfo({
      valid: true,
      formatted_international: normalized.formatted,
      operator: normalized.nationalNumber.startsWith('69') ? 'Orange Cameroun' : normalized.nationalNumber.startsWith('67') ? 'MTN Cameroon' : 'Réseau mobile camerounais'
    });
    setErrorMsg('');
  };

  const handleSendPhoneCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const normalized = normalizeCameroonPhone(phoneNumber);
    if (!normalized) {
      setErrorMsg('Saisissez les 9 chiffres de votre numéro camerounais après +237.');
      return;
    }

    setLoading(true);
    const formattedPhone = normalized.formatted;
    setPhoneInfo({
      valid: true,
      formatted_international: formattedPhone,
      operator: normalized.nationalNumber.startsWith('69') ? 'Orange Cameroun' : normalized.nationalNumber.startsWith('67') ? 'MTN Cameroon' : 'Réseau mobile camerounais'
    });

    // A real Firebase SMS must be sent before the user can enter the OTP.
    const res = await initiatePhoneVerification(formattedPhone);
    setLoading(false);

    if (res.success) {
      setSuccessMsg(`Code SMS envoyé à ${formattedPhone}.`);
      setPhoneStep('enter_code');
    } else {
      setErrorMsg(res.error || 'Firebase n’a pas pu envoyer le SMS.');
    }
  };

  const handleConfirmCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(smsCode.trim())) {
      setErrorMsg('Saisissez le code SMS de 6 chiffres reçu par téléphone.');
      return;
    }
    setLoading(true);
    setErrorMsg('');

    // No demo code or client-side bypass: only Firebase can validate the SMS.
    const res = await confirmPhoneCode(smsCode.trim());
    setLoading(false);
    if (res.success && res.user) {
      setCurrentUser({
        id: res.user.uid,
        email: res.user.email || `${phoneNumber.replace(/\D/g, '')}@page237.cm`,
        displayName: res.user.displayName || displayName || 'Utilisateur (+237)',
        phoneNumber: res.user.phoneNumber || phoneInfo?.formatted_international || phoneNumber,
        role: selectedRole,
        isVerified: true,
        createdAt: new Date().toISOString()
      });
      setSuccessMsg('Numéro vérifié et compte activé avec succès !');
      setTimeout(() => {
        onClose();
        setSuccessMsg('');
      }, 1200);
    } else {
      setErrorMsg(res.error || 'Code SMS invalide ou expiré.');
    }
  };

  // 4. EMAIL & PASSWORD LOGIN (STRICTLY FIREBASE AUTH)
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (mode === 'login') {
      if (!email.trim() || !password) {
        setErrorMsg('Veuillez renseigner votre email et mot de passe.');
        return;
      }
      setLoading(true);
      const res = await signInWithEmail(email, password);
      setLoading(false);

      if (res.success && res.profile) {
        setCurrentUser({
          id: res.profile.uid,
          email: res.profile.email,
          displayName: res.profile.displayName,
          role: res.profile.role,
          photoURL: res.profile.photoURL,
          phoneNumber: res.profile.phoneNumber,
          isVerified: true,
          createdAt: new Date().toISOString()
        });
        setSuccessMsg(`Connexion réussie (${res.profile.displayName || res.profile.email}) !`);
        setTimeout(() => {
          onClose();
          setSuccessMsg('');
        }, 1000);
      } else {
        setErrorMsg(res.error || 'Email ou mot de passe incorrect, ou ce compte n\'existe pas.');
      }
    } else {
      // Inscription
      if (!displayName.trim() || !email.trim() || !password) {
        setErrorMsg('Veuillez renseigner tous les champs obligatoires.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Le mot de passe doit comporter au moins 6 caractères.');
        return;
      }
      setLoading(true);
      const res = await registerWithEmail(email, password, displayName);
      setLoading(false);

      if (res.success && res.profile) {
        setCurrentUser({
          id: res.profile.uid,
          email: res.profile.email,
          displayName: res.profile.displayName,
          role: res.profile.role,
          photoURL: res.profile.photoURL,
          phoneNumber: res.profile.phoneNumber,
          isVerified: true,
          createdAt: new Date().toISOString()
        });
        setSuccessMsg(`Compte créé avec succès ! Bienvenue ${displayName}.`);
        setTimeout(() => {
          onClose();
          setSuccessMsg('');
        }, 1000);
      } else {
        if (res.error?.includes('email-already-in-use') || res.error?.includes('already registered')) {
          setErrorMsg('Ce compte existe déjà. Veuillez vous connecter avec votre mot de passe.');
        } else {
          setErrorMsg(res.error || 'Erreur lors de la création du compte.');
        }
      }
    }
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      {/* Invisible container for Firebase Phone Recaptcha */}
      <div id="recaptcha-container"></div>

      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative border border-slate-200 my-6">
        <button
          onClick={onClose}
          aria-label="Fermer la boîte de connexion"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header with PAGE_237 badge */}
        <div className="mb-5 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#005C3E]/10 text-[#005C3E] text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            Authentification Sécurisée (+237)
          </span>
          <h3 className="text-xl font-extrabold text-slate-900 mt-2">
            {mode === 'login' ? 'Connexion à PAGE_237' : 'Rejoindre PAGE_237'}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Accédez à vos devis, réservations, avis et gestion d'entreprise
          </p>
        </div>

        {/* Tab switch: Connexion vs Inscription */}
        <div className="flex border-b border-slate-200 mb-5">
          <button
            onClick={() => { setMode('login'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`pb-2.5 text-xs font-bold flex-1 text-center border-b-2 transition-colors ${
              mode === 'login' ? 'border-[#005C3E] text-[#005C3E]' : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            Se connecter
          </button>
          <button
            onClick={() => { setMode('register'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`pb-2.5 text-xs font-bold flex-1 text-center border-b-2 transition-colors ${
              mode === 'register' ? 'border-[#005C3E] text-[#005C3E]' : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            Créer un compte
          </button>
        </div>

        {/* Account Role Selector if registering */}
        {mode === 'register' && (
          <div className="mb-5">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Type de compte à créer au Cameroun
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedRole('CLIENT')}
                className={`py-2 px-3 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 transition-all ${
                  selectedRole === 'CLIENT' 
                    ? 'bg-emerald-50 border-[#005C3E] text-[#005C3E] shadow-xs' 
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                Particulier (Client)
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole('PROFESSIONAL')}
                className={`py-2 px-3 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 transition-all ${
                  selectedRole === 'PROFESSIONAL' 
                    ? 'bg-emerald-50 border-[#005C3E] text-[#005C3E] shadow-xs' 
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                Professionnel (Entreprise)
              </button>
            </div>
          </div>
        )}

        {/* Notifications / Alerts */}
        {successMsg && (
          <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs flex items-center gap-2 mb-4 font-medium">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Auth Method Navigation Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-xl mb-5 text-xs font-bold">
          <button
            type="button"
            onClick={() => { setAuthMethod('social'); setErrorMsg(''); }}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              authMethod === 'social' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Google & Apple
          </button>
          <button
            type="button"
            onClick={() => { setAuthMethod('phone'); setErrorMsg(''); }}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              authMethod === 'phone' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            N° Téléphone (+237)
          </button>
          <button
            type="button"
            onClick={() => { setAuthMethod('email'); setErrorMsg(''); }}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              authMethod === 'email' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            E-mail
          </button>
        </div>

        {/* ============================================================== */}
        {/* METHOD 1: GOOGLE & APPLE LOGINS                                */}
        {/* ============================================================== */}
        {authMethod === 'social' && (
          <div className="space-y-3">
            {/* Google Button */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center justify-center gap-3 shadow-xs transition-all cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"/>
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
              </svg>
              <span>{mode === 'login' ? 'Continuer avec Google' : 'S\'inscrire avec Google'}</span>
            </button>

            {/* Apple Button */}
            <button
              type="button"
              onClick={handleAppleLogin}
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-black hover:bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-3 shadow-xs transition-all cursor-pointer"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 170 170">
                <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.08-7.8-8.11-12.36-15.09-6.3-9.69-11.23-20.9-14.8-33.64-3.57-12.74-5.35-24.31-5.35-34.72 0-14.73 3.56-26.68 10.68-35.85 7.12-9.17 15.89-13.84 26.31-14.02 4.35 0 9.28 1.15 14.79 3.44 5.51 2.29 9.38 3.51 11.61 3.65 2.01-.14 5.94-1.39 11.79-3.75 5.85-2.36 10.87-3.44 15.06-3.23 11.37.54 20.35 4.67 26.94 12.39-9.92 6.01-14.75 14.34-14.49 24.99.27 8.35 3.51 15.42 9.72 21.21 6.21 5.79 13.55 9.07 22.02 9.85-2.02 6.04-4.51 12.16-7.47 18.37zM119.22 31.81c0-7.23 2.66-14.01 7.98-20.34 5.32-6.33 11.76-10.37 19.33-12.12.36 1.45.54 2.82.54 4.12 0 7.3-2.73 14.16-8.19 20.57-5.46 6.41-12.02 10.38-19.66 11.91z"/>
              </svg>
              <span>{mode === 'login' ? 'Continuer avec Apple' : 'S\'inscrire avec Apple'}</span>
            </button>

            <div className="pt-3 text-center">
              <p className="text-[11px] text-slate-400">
                Connexion instantanée sécurisée sans mot de passe à retenir.
              </p>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* METHOD 2: CAMEROON PHONE (+237) AUTH                           */}
        {/* ============================================================== */}
        {authMethod === 'phone' && (
          <div>
            {phoneStep === 'enter_phone' ? (
              <form onSubmit={handleSendPhoneCode} className="space-y-4">
                {mode === 'register' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Votre nom ou raison sociale</label>
                    <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus-within:bg-white focus-within:border-[#005C3E]">
                      <User className="w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Ex: Paul Biya, Clinique Espoir..."
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="w-full bg-transparent text-xs focus:outline-none"
                        required
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Numéro de téléphone camerounais (+237)
                  </label>
                  <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50 focus-within:bg-white focus-within:border-[#005C3E]">
                    <span className="font-bold text-xs text-slate-500">+237</span>
                    <input
                      type="text"
                      placeholder="677 12 34 56 (MTN ou Orange)"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      onBlur={handlePhoneBlur}
                      className="w-full bg-transparent text-xs font-bold text-slate-900 focus:outline-none"
                      required
                    />
                  </div>
                  {phoneInfo && phoneInfo.valid && (
                    <p className="text-[11px] text-emerald-700 font-semibold mt-1 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#E5A910]" />
                      Opérateur certifié : {phoneInfo.operator} ({phoneInfo.wallet_type})
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-[#005C3E] hover:bg-[#086F4B] text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Smartphone className="w-4 h-4 text-[#E5A910]" />
                  {loading ? 'Vérification...' : 'Recevoir le code SMS'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleConfirmCode} className="space-y-4">
                <div className="text-center p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600">
                  <p>Code SMS envoyé à : <strong>{phoneNumber}</strong></p>
                  <p className="text-[11px] text-emerald-700 mt-0.5">Vérifiez vos SMS pour retrouver le code envoyé par Firebase.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 text-center">
                    Saisissez le code de confirmation (6 chiffres)
                  </label>
                  <div className="flex items-center justify-center gap-2">
                    <KeyRound className="w-4 h-4 text-[#005C3E]" />
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="Code à 6 chiffres"
                      value={smsCode}
                      onChange={(e) => setSmsCode(e.target.value)}
                      className="text-center tracking-widest text-base font-black p-2.5 border-2 border-slate-200 focus:border-[#005C3E] rounded-xl w-44 focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPhoneStep('enter_phone')}
                    className="flex-1 py-2.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
                  >
                    Changer de numéro
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-2.5 bg-[#005C3E] hover:bg-[#086F4B] text-white text-xs font-bold rounded-xl shadow-md"
                  >
                    {loading ? 'Validation...' : 'Valider & Entrer'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* METHOD 3: EMAIL & PASSWORD                                     */}
        {/* ============================================================== */}
        {authMethod === 'email' && (
          <form onSubmit={handleEmailSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nom complet ou raison sociale</label>
                <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus-within:bg-white focus-within:border-[#005C3E]">
                  <User className="w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Jean Paul Ndongo"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-transparent text-xs focus:outline-none"
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Adresse e-mail</label>
              <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus-within:bg-white focus-within:border-[#005C3E]">
                <Mail className="w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  placeholder="votre.email@domaine.cm"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent text-xs focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mot de passe</label>
              <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus-within:bg-white focus-within:border-[#005C3E]">
                <Lock className="w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent text-xs focus:outline-none"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#005C3E] hover:bg-[#086F4B] text-white text-xs font-bold rounded-xl shadow-md transition-colors"
            >
              {mode === 'login' ? 'Se connecter par e-mail' : 'Créer mon compte PAGE_237'}
            </button>
          </form>
        )}

        {/* Security & Production note */}
        <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#005C3E]" />
            Chiffrement SSL 256-bit
          </span>
          <button
            type="button"
            onClick={() => setConsoleGuide(!consoleGuide)}
            className="text-emerald-700 font-semibold hover:underline flex items-center gap-1"
          >
            <HelpCircle className="w-3 h-3" />
            Paramétrage Firebase Console
          </button>
        </div>

        {consoleGuide && (
          <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
            <p className="font-bold text-slate-900">Guide d'activation des fournisseurs Firebase :</p>
            <p>1. <strong>Google</strong> : Activé par défaut avec pop-up.</p>
            <p>2. <strong>Apple</strong> : Ajoutez votre Services ID Apple dans Firebase Console &gt; Authentication &gt; Sign-in method &gt; Apple.</p>
            <p>3. <strong>Téléphone</strong> : Activez « Téléphone » dans Firebase Console pour recevoir de vrais SMS en production, ou configurez des numéros de test.</p>
          </div>
        )}
      </div>
    </div>
  );
};
