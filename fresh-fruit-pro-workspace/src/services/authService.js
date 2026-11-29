import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  RecaptchaVerifier,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  updateProfile as updateAuthProfile,
} from 'firebase/auth';
import { doc, runTransaction, serverTimestamp } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './firebaseConfig.js';

let recaptchaVerifierInstance = null;

export function normalizeE164Phone(rawPhone) {
  const cleaned = String(rawPhone || '').replace(/[\s()-]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) return cleaned;
  if (/^\d{10}$/.test(cleaned)) return `+91${cleaned}`;
  return `+${cleaned}`;
}

export function mapAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/invalid-phone-number':
      return 'Enter a valid mobile number with country code (e.g. +91 98204 51230).';
    case 'auth/invalid-verification-code':
      return 'Invalid 6-digit OTP code. Please check the SMS and try again.';
    case 'auth/code-expired':
      return 'OTP code has expired. Please request a new code.';
    case 'auth/too-many-requests':
      return 'Too many attempts detected. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please verify your credentials.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/popup-closed-by-user':
      return 'Google Sign-In popup was closed before completing login.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by your browser. Please allow popups for sign-in.';
    default:
      return error?.message || 'Authentication failed. Please try again.';
  }
}

export async function upsertUserDocument(
  firebaseUser,
  provider = 'password',
  fallbackName = 'FreshFruit Customer',
) {
  if (!firebaseUser) return null;
  if (!firebaseUser.emailVerified && !firebaseUser.phoneNumber) {
    return {
      uid: firebaseUser.uid,
      name: firebaseUser.displayName || fallbackName,
      email: firebaseUser.email || '',
      phoneNumber: firebaseUser.phoneNumber || '',
      photoUrl: firebaseUser.photoURL || '',
      provider,
    };
  }

  const userRef = doc(db, 'users', firebaseUser.uid);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(userRef);
      if (!snap.exists()) {
        const payload = {
          uid: firebaseUser.uid,
          name:
            firebaseUser.displayName || fallbackName || 'FreshFruit Customer',
          email: firebaseUser.email || '',
          phoneNumber: firebaseUser.phoneNumber || '',
          photoUrl: firebaseUser.photoURL || '',
          provider,
          createdAt: serverTimestamp(),
          lastLogin: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        tx.set(userRef, payload);
        return payload;
      }

      const existing = snap.data();
      const updatedName =
        existing.name ||
        firebaseUser.displayName ||
        fallbackName ||
        'FreshFruit Customer';
      const updatedEmail = existing.email || firebaseUser.email || '';
      const updatedPhone =
        existing.phoneNumber || firebaseUser.phoneNumber || '';
      const updatedPhoto = existing.photoUrl || firebaseUser.photoURL || '';

      tx.update(userRef, {
        name: updatedName,
        email: updatedEmail,
        phoneNumber: updatedPhone,
        photoUrl: updatedPhoto,
        provider,
        lastLogin: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return {
        ...existing,
        uid: firebaseUser.uid,
        name: updatedName,
        email: updatedEmail,
        phoneNumber: updatedPhone,
        photoUrl: updatedPhoto,
        provider,
      };
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `users/${firebaseUser.uid}`,
    );
  }
}

export function clearRecaptchaVerifier() {
  if (recaptchaVerifierInstance) {
    try {
      recaptchaVerifierInstance.clear();
    } catch {
      // Ignore cleanup errors if DOM element was unmounted
    }
    recaptchaVerifierInstance = null;
  }
}

export function getOrCreateRecaptcha(containerId = 'recaptcha-container') {
  clearRecaptchaVerifier();
  const container = document.getElementById(containerId);
  if (!container) {
    throw new Error(`Missing reCAPTCHA container #${containerId}`);
  }
  recaptchaVerifierInstance = new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
  });
  return recaptchaVerifierInstance;
}

export async function sendPhoneOtp(
  phoneNumber,
  containerId = 'recaptcha-container',
) {
  const formatted = normalizeE164Phone(phoneNumber);
  if (!formatted.startsWith('+') || formatted.length < 10) {
    throw new Error('Enter a valid mobile number including country code.');
  }
  try {
    const verifier = getOrCreateRecaptcha(containerId);
    return await signInWithPhoneNumber(auth, formatted, verifier);
  } catch (error) {
    clearRecaptchaVerifier();
    throw new Error(mapAuthError(error));
  }
}

export async function verifyPhoneOtp(
  confirmationResult,
  otpCode,
  displayName = '',
) {
  if (!confirmationResult) {
    throw new Error('OTP session expired. Please request a new SMS code.');
  }
  try {
    const credential = await confirmationResult.confirm(String(otpCode).trim());
    if (displayName.trim() && !credential.user.displayName) {
      await updateAuthProfile(credential.user, {
        displayName: displayName.trim(),
      });
    }
    const profile = await upsertUserDocument(
      credential.user,
      'phone',
      displayName.trim() || 'FreshFruit Customer',
    );
    return { user: credential.user, profile };
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
}

export async function registerWithEmail(name, email, password) {
  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password,
    );
    if (name.trim()) {
      await updateAuthProfile(credential.user, { displayName: name.trim() });
    }
    await sendEmailVerification(credential.user).catch(() => undefined);
    const profile = await upsertUserDocument(
      credential.user,
      'password',
      name.trim() || 'FreshFruit Customer',
    );
    return { user: credential.user, profile };
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
}

export async function loginWithEmail(email, password) {
  try {
    const credential = await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password,
    );
    const profile = await upsertUserDocument(
      credential.user,
      'password',
      credential.user.displayName || 'FreshFruit Customer',
    );
    return { user: credential.user, profile };
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
}

export async function loginWithGoogle() {
  try {
    const credential = await signInWithPopup(auth, googleProvider);
    const profile = await upsertUserDocument(
      credential.user,
      'google',
      credential.user.displayName || 'FreshFruit Customer',
    );
    return { user: credential.user, profile };
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
}

export async function logoutUser() {
  clearRecaptchaVerifier();
  await signOut(auth);
}

export function subscribeToAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}
