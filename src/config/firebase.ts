import { initializeApp, getApps } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  OAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDocFromServer, 
  setDoc, 
  getDoc, 
  updateDoc,
  serverTimestamp 
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { UserRole } from '../types';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

/* CRITICAL: The app uses the configured firestoreDatabaseId */
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const SUPER_ADMIN_EMAIL = 'brunospencer77@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path,
  };
  console.warn('Firestore Error: ', JSON.stringify(errInfo));
  return errInfo;
}

// Connection check on boot
export async function testFirestoreConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Vérification de la connexion Firebase : mode local / réseau limité.');
    }
  }
}

// --- USER SYNC WITH FIRESTORE USERS/{UID} ---
// Rule 4: À la 1ère connexion, crée users/{uid}. Aux connexions suivantes, NE JAMAIS écraser role!
export async function syncUserWithFirestore(
  firebaseUser: FirebaseUser, 
  provider: 'google' | 'apple' | 'email' | 'phone',
  overrideRole?: UserRole
): Promise<{ uid: string; email: string; displayName: string; role: UserRole; phoneNumber?: string; photoURL?: string }> {
  const uid = firebaseUser.uid;
  const email = (firebaseUser.email || '').toLowerCase().trim();
  const isSuperAdmin = email === SUPER_ADMIN_EMAIL;

  let assignedRole: UserRole = isSuperAdmin ? 'SUPER_ADMIN' : 'CLIENT';

  try {
    const userDocRef = doc(db, 'users', uid);
    const snap = await getDoc(userDocRef);

    if (snap.exists()) {
      const existingData = snap.data();
      // PRESERVE EXISTING ROLE UNLESS SUPER ADMIN
      if (isSuperAdmin) {
        assignedRole = 'SUPER_ADMIN';
      } else if (overrideRole) {
        assignedRole = overrideRole;
      } else if (existingData.role) {
        const r = String(existingData.role).toUpperCase();
        if (r === 'PROFESSIONAL') {
          assignedRole = 'PROFESSIONAL';
        } else if (r === 'ADMIN' || r === 'ADMINISTRATEUR') {
          assignedRole = 'ADMIN';
        } else if (r === 'SUPER_ADMIN') {
          assignedRole = isSuperAdmin ? 'SUPER_ADMIN' : 'CLIENT';
        } else {
          assignedRole = 'CLIENT';
        }
      }

      // Update only lastLogin, DO NOT OVERWRITE ROLE
      await updateDoc(userDocRef, {
        lastLogin: serverTimestamp(),
        displayName: firebaseUser.displayName || existingData.displayName || (assignedRole === 'ADMIN' ? 'Administrateur' : assignedRole === 'PROFESSIONAL' ? 'Professionnel' : 'Client'),
        photoURL: firebaseUser.photoURL || existingData.photoURL || null
      });

      return {
        uid,
        email: email || existingData.email || '',
        displayName: firebaseUser.displayName || existingData.displayName || 'Utilisateur PAGE_237',
        role: assignedRole,
        phoneNumber: firebaseUser.phoneNumber || existingData.phoneNumber || undefined,
        photoURL: firebaseUser.photoURL || existingData.photoURL || undefined
      };
    } else {
      // First time user creation
      if (overrideRole && !isSuperAdmin) {
        assignedRole = overrideRole;
      }

      const initialDoc = {
        uid,
        email: email || null,
        phoneNumber: firebaseUser.phoneNumber || null,
        displayName: firebaseUser.displayName || (assignedRole === 'SUPER_ADMIN' ? 'Bruno Spencer (Super Admin)' : assignedRole === 'ADMIN' ? 'Administrateur' : assignedRole === 'PROFESSIONAL' ? 'Professionnel PAGE_237' : 'Client PAGE_237'),
        photoURL: firebaseUser.photoURL || null,
        provider,
        role: assignedRole,
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp()
      };

      await setDoc(userDocRef, initialDoc);

      return {
        uid,
        email,
        displayName: initialDoc.displayName,
        role: assignedRole,
        phoneNumber: firebaseUser.phoneNumber || undefined,
        photoURL: firebaseUser.photoURL || undefined
      };
    }
  } catch (error) {
    console.warn('Sync user Firestore fallback:', error);
    // Return safe in-memory user
    return {
      uid,
      email,
      displayName: firebaseUser.displayName || (isSuperAdmin ? 'Bruno Spencer' : 'Utilisateur'),
      role: assignedRole,
      phoneNumber: firebaseUser.phoneNumber || undefined,
      photoURL: firebaseUser.photoURL || undefined
    };
  }
}

// --- 4 AUTHENTICATION METHODS ---

// 1. Google Sign-In with popup
export async function signInWithGoogle() {
  try {
    const provider = new GoogleAuthProvider();
    provider.addScope('email');
    provider.addScope('profile');
    const result = await signInWithPopup(auth, provider);
    const synced = await syncUserWithFirestore(result.user, 'google');
    return { success: true, user: result.user, profile: synced };
  } catch (error: any) {
    console.warn('Google Sign-In notice:', error);
    return { 
      success: false, 
      error: error.message || 'Erreur lors de la connexion Google.' 
    };
  }
}

// 2. Apple Sign-In with popup
export async function signInWithApple() {
  try {
    const provider = new OAuthProvider('apple.com');
    provider.addScope('email');
    provider.addScope('name');
    const result = await signInWithPopup(auth, provider);
    const synced = await syncUserWithFirestore(result.user, 'apple');
    return { success: true, user: result.user, profile: synced };
  } catch (error: any) {
    console.warn('Apple Sign-In notice:', error);
    return { 
      success: false, 
      error: error.message || 'Erreur lors de la connexion avec Apple.' 
    };
  }
}

// 3. Email + Mot de passe (Connexion)
export async function signInWithEmail(emailInput: string, passwordInput: string) {
  try {
    const cleanEmail = emailInput.trim().toLowerCase();
    const result = await signInWithEmailAndPassword(auth, cleanEmail, passwordInput);
    const synced = await syncUserWithFirestore(result.user, 'email');
    return { success: true, user: result.user, profile: synced };
  } catch (error: any) {
    console.warn('Email Sign-In notice:', error);
    return { 
      success: false, 
      error: error.message || 'Identifiants incorrects ou compte inexistant.' 
    };
  }
}

// 3b. Email + Mot de passe (Création de compte)
export async function registerWithEmail(emailInput: string, passwordInput: string, displayNameInput: string) {
  try {
    const cleanEmail = emailInput.trim().toLowerCase();
    const result = await createUserWithEmailAndPassword(auth, cleanEmail, passwordInput);
    if (displayNameInput.trim()) {
      await updateProfile(result.user, { displayName: displayNameInput.trim() });
    }
    const synced = await syncUserWithFirestore(result.user, 'email');
    return { success: true, user: result.user, profile: synced };
  } catch (error: any) {
    console.warn('Email Registration notice:', error);
    return { 
      success: false, 
      error: error.message || 'Erreur lors de la création du compte.' 
    };
  }
}

// 4. Phone Sign-In helper (real Firebase SMS OTP +237)
let confirmationResultGlobal: ConfirmationResult | null = null;
let phoneRecaptchaVerifier: RecaptchaVerifier | null = null;
let phoneRecaptchaElement: HTMLElement | null = null;

/** Clear the verifier when the auth modal closes or its DOM element is removed. */
export function clearPhoneRecaptcha() {
  if (phoneRecaptchaVerifier) {
    phoneRecaptchaVerifier.clear();
  }
  phoneRecaptchaVerifier = null;
  phoneRecaptchaElement = null;
  confirmationResultGlobal = null;
}

function getPhoneRecaptchaVerifier(containerId: string): RecaptchaVerifier {
  const element = document.getElementById(containerId);
  if (!element) {
    throw new Error('Le conteneur reCAPTCHA est introuvable. Fermez puis rouvrez le formulaire.');
  }

  // Reuse the verifier for the same mounted element. Creating another verifier
  // on an already-rendered element causes "reCAPTCHA has already been rendered".
  if (phoneRecaptchaVerifier && phoneRecaptchaElement === element) {
    return phoneRecaptchaVerifier;
  }

  clearPhoneRecaptcha();
  phoneRecaptchaElement = element;
  phoneRecaptchaVerifier = new RecaptchaVerifier(auth, element, {
    size: 'invisible',
    callback: () => undefined,
    'expired-callback': () => {
      confirmationResultGlobal = null;
    }
  });
  return phoneRecaptchaVerifier;
}

export async function initiatePhoneVerification(phoneNumber: string, recaptchaContainerId = 'recaptcha-container') {
  try {
    const digits = phoneNumber.replace(/\D/g, '');
    const nationalNumber = digits.startsWith('237') && digits.length === 12 ? digits.slice(3) : digits;
    if (!/^\d{9}$/.test(nationalNumber)) {
      throw new Error('Saisissez un numéro camerounais valide de 9 chiffres après +237.');
    }
    const clean = `+237${nationalNumber}`;
    const verifier = getPhoneRecaptchaVerifier(recaptchaContainerId);
    confirmationResultGlobal = null;
    const confirmationResult = await signInWithPhoneNumber(auth, clean, verifier);
    confirmationResultGlobal = confirmationResult;
    return { success: true, formattedPhone: clean };
  } catch (error: any) {
    console.warn('Phone Sign-In notice:', error);
    const code = error?.code;
    let message = error?.message || 'Impossible d’envoyer le code SMS.';
    if (code === 'auth/operation-not-allowed') {
      message = 'La connexion par téléphone n’est pas activée dans Firebase Authentication. Activez le fournisseur Téléphone puis réessayez.';
    } else if (code === 'auth/too-many-requests') {
      message = 'Trop de tentatives. Attendez avant de demander un nouveau SMS.';
    } else if (code === 'auth/invalid-phone-number') {
      message = 'Firebase considère ce numéro comme invalide. Vérifiez le numéro et son indicatif +237.';
    } else if (String(message).toLowerCase().includes('recaptcha')) {
      message = 'La vérification reCAPTCHA a échoué. Fermez puis rouvrez le formulaire de connexion et réessayez.';
    }
    // A failed attempt must not leave a stale verifier or confirmation behind.
    clearPhoneRecaptcha();
    return { success: false, error: message };
  }
}

export async function confirmPhoneCode(code: string) {
  try {
    if (!confirmationResultGlobal) {
      throw new Error('Aucun SMS Firebase n’a été envoyé. Demandez d’abord un nouveau code.');
    }
    if (!/^\d{6}$/.test(code.trim())) {
      throw new Error('Le code SMS doit contenir 6 chiffres.');
    }
    const result = await confirmationResultGlobal.confirm(code.trim());
    confirmationResultGlobal = null;
    const synced = await syncUserWithFirestore(result.user, 'phone');
    return { success: true, user: result.user, profile: synced };
  } catch (error: any) {
    console.warn('Confirm Phone Code notice:', error);
    return { success: false, error: error.message || 'Code SMS invalide ou expiré.' };
  }
}

export async function logOutUser() {
  try {
    await firebaseSignOut(auth);
  } catch (e) {}
}
