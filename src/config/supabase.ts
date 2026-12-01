import { createClient, type SupabaseClient, type User as SupabaseUser } from '@supabase/supabase-js';
import { UserRole } from '../types';

/* ------------------------------------------------------------------ */
/*  Configuration                                                      */
/*  Dans le fichier .env (jamais la clé "service_role" ici !) :        */
/*    VITE_SUPABASE_URL=https://xxxx.supabase.co                       */
/*    VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...  (ou clé anon)  */
/* ------------------------------------------------------------------ */
const env = (import.meta as any).env || {};
const SUPABASE_URL: string | undefined = env.VITE_SUPABASE_URL;
const SUPABASE_KEY: string | undefined = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

export interface AvailableAuthMethods {
  email: boolean;
  google: boolean;
  apple: boolean;
  phone: boolean;
}

/** Reads the project's public Auth settings so the UI only shows enabled methods. */
export async function getAvailableAuthMethods(): Promise<AvailableAuthMethods> {
  const unavailable: AvailableAuthMethods = { email: false, google: false, apple: false, phone: false };
  if (!SUPABASE_URL || !SUPABASE_KEY) return unavailable;
  // Keep the standard email form available if the public settings endpoint is
  // temporarily unreachable; the actual sign-in request will report failures.
  const emailFallback: AvailableAuthMethods = { email: true, google: false, apple: false, phone: false };

  try {
    const response = await fetch(`${SUPABASE_URL.replace(/\/$/, '')}/auth/v1/settings`, {
      headers: { apikey: SUPABASE_KEY },
    });
    if (!response.ok) return emailFallback;
    const settings = await response.json();
    return {
      email: settings.external?.email === true,
      google: settings.external?.google === true,
      apple: settings.external?.apple === true,
      phone: settings.external?.phone === true,
    };
  } catch {
    return emailFallback;
  }
}

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL as string, SUPABASE_KEY as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true, // récupère la session au retour de Google / Apple
      },
    })
  : null;

/** Indicatif : le rôle Super Admin est conservé en base (voir schema.sql). */
export const SUPER_ADMIN_EMAIL = 'brunospencer77@gmail.com';

const NOT_CONFIGURED_MESSAGE = 'Le service de connexion est temporairement indisponible. Réessayez plus tard.';

export interface AuthProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  phoneNumber?: string;
  photoURL?: string;
  coverURL?: string;
}

export interface AuthResult {
  success: boolean;
  profile?: AuthProfile;
  error?: string;
  /** Google/Apple : la page part vers le fournisseur puis revient connectée. */
  redirecting?: boolean;
  /** Inscription par email : l'utilisateur doit cliquer sur le lien reçu par mail. */
  needsEmailConfirmation?: boolean;
}

/* ------------------------------------------------------------------ */
/*  Messages d'erreur en français                                      */
/* ------------------------------------------------------------------ */
export function getAuthErrorMessage(error: unknown, fallback: string): string {
  const raw = String((error as any)?.message || error || '');
  const code = String((error as any)?.code || '');
  const lower = raw.toLowerCase();

  if (lower.includes('invalid login credentials')) return 'Email ou mot de passe incorrect.';
  if (lower.includes('email not confirmed')) return 'Confirmez d’abord votre adresse email (lien reçu par mail), puis réessayez.';
  if (lower.includes('already registered') || code === 'user_already_exists') return 'Un compte existe déjà avec cet email. Connectez-vous.';
  if (lower.includes('password should be at least') || code === 'weak_password') return 'Mot de passe trop court ou trop faible (6 caractères minimum).';
  if (code === 'over_email_send_rate_limit' || lower.includes('email rate limit')) return 'Trop d’emails envoyés pour le moment. Patientez quelques minutes puis réessayez.';
  if (code === 'email_address_not_authorized' || lower.includes('email address not authorized')) return 'L’envoi vers cette adresse n’est pas encore disponible. Réessayez plus tard.';
  if (code === 'over_request_rate_limit' || lower.includes('rate limit') || lower.includes('security purposes')) return 'Trop de tentatives. Patientez une minute avant de réessayer.';
  if (lower.includes('provider is not enabled') || lower.includes('unsupported provider')) return 'Ce mode de connexion n’est pas disponible pour le moment.';
  if (lower.includes('twilio') || lower.includes('whatsapp') || lower.includes('sms provider') || lower.includes('phone provider')) return 'L’envoi WhatsApp n’est pas encore disponible. Choisissez un autre moyen de connexion.';
  if (lower.includes('token has expired') || (lower.includes('invalid') && lower.includes('token'))) return 'Code invalide ou expiré. Demandez un nouveau code.';
  if (lower.includes('signups not allowed') || lower.includes('signup is disabled')) return 'La création de comptes est momentanément indisponible.';
  if (lower.includes('failed to fetch') || lower.includes('network')) return 'Connexion réseau impossible. Vérifiez votre connexion internet.';
  return fallback;
}

/* ------------------------------------------------------------------ */
/*  Profil (table public.profiles, créée par le trigger SQL)           */
/* ------------------------------------------------------------------ */
function normalizeRole(value: unknown): UserRole {
  const r = String(value || '').toUpperCase();
  if (r === 'SUPER_ADMIN') return 'SUPER_ADMIN';
  if (r === 'ADMIN') return 'ADMIN';
  if (r === 'MODERATOR') return 'MODERATOR';
  if (r === 'PROFESSIONAL') return 'PROFESSIONAL';
  return 'CLIENT';
}

function fallbackProfile(user: SupabaseUser): AuthProfile {
  const meta: any = user.user_metadata || {};
  const email = (user.email || '').toLowerCase().trim();
  return {
    uid: user.id,
    email,
    displayName: meta.display_name || meta.full_name || meta.name || email.split('@')[0] || 'Utilisateur PAGE_237',
    role: 'CLIENT', // jamais de rôle privilégié sans confirmation de la base
    phoneNumber: user.phone || undefined,
    photoURL: meta.avatar_url || meta.picture || undefined,
    coverURL: meta.cover_url || undefined,
  };
}

/** Charge le profil depuis la base (le rôle vient TOUJOURS de la base). */
export async function loadProfile(user: SupabaseUser): Promise<AuthProfile> {
  if (!supabase) return fallbackProfile(user);
  try {
    // Le trigger SQL peut avoir une fraction de seconde de retard à la toute 1ère connexion.
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, display_name, phone_number, photo_url, role')
        .eq('id', user.id)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        // Mise à jour de la dernière connexion (sans toucher au rôle)
        supabase.from('profiles').update({ last_login: new Date().toISOString() }).eq('id', user.id).then(() => undefined);
        const fb = fallbackProfile(user);
        return {
          uid: data.id,
          email: data.email || fb.email,
          displayName: data.display_name || fb.displayName,
          role: normalizeRole(data.role),
          phoneNumber: data.phone_number || fb.phoneNumber,
          photoURL: fb.photoURL || data.photo_url,
          coverURL: fb.coverURL,
        };
      }
      await new Promise((r) => setTimeout(r, 400));
    }
  } catch (error) {
    console.warn('Chargement du profil Supabase impossible (profil temporaire utilisé) :', error);
  }
  return fallbackProfile(user);
}

/* ------------------------------------------------------------------ */
/*  Méthodes de connexion                                              */
/* ------------------------------------------------------------------ */

// 1. Google (redirection vers Google puis retour sur le site)
export async function signInWithGoogle(): Promise<AuthResult> {
  if (!supabase) return { success: false, error: NOT_CONFIGURED_MESSAGE };
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) throw error;
    return { success: true, redirecting: true };
  } catch (error) {
    console.warn('Google Sign-In notice:', error);
    return { success: false, error: getAuthErrorMessage(error, 'Erreur lors de la connexion Google.') };
  }
}

// 2. Apple (nécessite un compte Apple Developer + configuration dans Supabase)
export async function signInWithApple(): Promise<AuthResult> {
  if (!supabase) return { success: false, error: NOT_CONFIGURED_MESSAGE };
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'apple',
      options: { redirectTo: window.location.origin },
    });
    if (error) throw error;
    return { success: true, redirecting: true };
  } catch (error) {
    console.warn('Apple Sign-In notice:', error);
    return { success: false, error: getAuthErrorMessage(error, 'Erreur lors de la connexion avec Apple.') };
  }
}

// 3. Email + mot de passe (connexion)
export async function signInWithEmail(emailInput: string, passwordInput: string): Promise<AuthResult> {
  if (!supabase) return { success: false, error: NOT_CONFIGURED_MESSAGE };
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailInput.trim().toLowerCase(),
      password: passwordInput,
    });
    if (error) throw error;
    if (!data.user) throw new Error('Connexion impossible.');
    return { success: true, profile: await loadProfile(data.user) };
  } catch (error) {
    console.warn('Email Sign-In notice:', error);
    return { success: false, error: getAuthErrorMessage(error, 'Identifiants incorrects ou compte inexistant.') };
  }
}

// 3b. Email + mot de passe (création de compte)
export async function registerWithEmail(
  emailInput: string,
  passwordInput: string,
  displayNameInput: string
): Promise<AuthResult> {
  if (!supabase) return { success: false, error: NOT_CONFIGURED_MESSAGE };
  try {
    const { data, error } = await supabase.auth.signUp({
      email: emailInput.trim().toLowerCase(),
      password: passwordInput,
      options: {
        data: { display_name: displayNameInput.trim() },
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) throw error;

    // Supabase renvoie un utilisateur sans identité quand l'email existe déjà (anti-fuite d'infos).
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return { success: false, error: 'Un compte existe déjà avec cet email. Connectez-vous.' };
    }
    // Confirmation par email activée : pas de session tant que le lien n'est pas cliqué.
    if (!data.session || !data.user) {
      return { success: true, needsEmailConfirmation: true };
    }
    return { success: true, profile: await loadProfile(data.user) };
  } catch (error) {
    console.warn('Email Registration notice:', error);
    return { success: false, error: getAuthErrorMessage(error, 'Erreur lors de la création du compte.') };
  }
}

// 4. Code à usage unique envoyé par email (le modèle Auth doit inclure {{ .Token }}).
export async function sendEmailCode(
  emailInput: string,
  displayName?: string,
  shouldCreateUser = false
): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: NOT_CONFIGURED_MESSAGE };
  try {
    const { error } = await supabase.auth.signInWithOtp({
      email: emailInput.trim().toLowerCase(),
      options: {
        shouldCreateUser,
        ...(displayName?.trim() ? { data: { display_name: displayName.trim() } } : {}),
      },
    });
    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.warn('Email OTP notice:', error);
    return { success: false, error: getAuthErrorMessage(error, 'Impossible d’envoyer le code par email.') };
  }
}

/** Envoie un code de connexion par WhatsApp via Supabase Auth + Twilio. */
export async function sendWhatsAppCode(
  phoneInput: string,
  displayName?: string,
  shouldCreateUser = false
): Promise<{ success: boolean; phone?: string; error?: string }> {
  if (!supabase) return { success: false, error: NOT_CONFIGURED_MESSAGE };

  const rawPhone = phoneInput.trim();
  const digits = rawPhone.replace(/\D/g, '');
  const phone = rawPhone.startsWith('+')
    ? `+${digits}`
    : digits.startsWith('237')
      ? `+${digits}`
      : digits.length === 9
        ? `+237${digits}`
        : '';
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    return { success: false, error: 'Saisissez un numéro au format international, par exemple +237 6XX XXX XXX.' };
  }

  try {
    const { error } = await supabase.auth.signInWithOtp({
      phone,
      options: {
        channel: 'whatsapp',
        shouldCreateUser,
        ...(displayName?.trim() ? { data: { display_name: displayName.trim() } } : {}),
      },
    });
    if (error) throw error;
    return { success: true, phone };
  } catch (error) {
    console.warn('WhatsApp OTP notice:', error);
    return { success: false, error: getAuthErrorMessage(error, 'Impossible d’envoyer le code par WhatsApp.') };
  }
}

/** Vérifie le code WhatsApp avec Supabase Auth. Supabase utilise le type `sms` pour le OTP téléphone. */
export async function confirmWhatsAppCode(phoneInput: string, code: string): Promise<AuthResult> {
  if (!supabase) return { success: false, error: NOT_CONFIGURED_MESSAGE };

  const rawPhone = phoneInput.trim();
  const digits = rawPhone.replace(/\D/g, '');
  const phone = rawPhone.startsWith('+')
    ? `+${digits}`
    : digits.startsWith('237')
      ? `+${digits}`
      : digits.length === 9
        ? `+237${digits}`
        : '';
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    return { success: false, error: 'Le numéro de téléphone est invalide.' };
  }

  try {
    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token: code.trim(),
      type: 'sms',
    });
    if (error) throw error;
    if (!data.user) throw new Error('Code invalide ou expiré.');
    return { success: true, profile: await loadProfile(data.user) };
  } catch (error) {
    console.warn('WhatsApp OTP verification notice:', error);
    return { success: false, error: getAuthErrorMessage(error, 'Code WhatsApp invalide ou expiré.') };
  }
}

export async function confirmEmailCode(emailInput: string, code: string): Promise<AuthResult> {
  if (!supabase) return { success: false, error: NOT_CONFIGURED_MESSAGE };
  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email: emailInput.trim().toLowerCase(),
      token: code.trim(),
      type: 'email',
    });
    if (error) throw error;
    if (!data.user) throw new Error('Code invalide ou expiré.');
    return { success: true, profile: await loadProfile(data.user) };
  } catch (error) {
    console.warn('Confirm email code notice:', error);
    return { success: false, error: getAuthErrorMessage(error, 'Code invalide ou expiré.') };
  }
}

/* ------------------------------------------------------------------ */
/*  Rôle professionnel & déconnexion                                   */
/* ------------------------------------------------------------------ */

/** CLIENT -> PROFESSIONAL (seule promotion autorisée côté base, à la création d'une entreprise). */
export async function becomeProfessional(): Promise<UserRole | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.rpc('become_professional');
    if (error) throw error;
    return normalizeRole(data);
  } catch (error) {
    console.warn('Passage au rôle professionnel impossible :', error);
    return null;
  }
}

export async function logOutUser() {
  try {
    if (supabase) await supabase.auth.signOut();
  } catch (e) {
    /* déconnexion silencieuse */
  }
}
