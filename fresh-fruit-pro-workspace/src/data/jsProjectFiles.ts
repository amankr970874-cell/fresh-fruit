export interface JsFileEntry {
  path: string;
  layer:
    | 'VS Code & Config'
    | 'Firebase Services'
    | 'Screens'
    | 'App Entry';
  title: string;
  description: string;
  language: 'javascript' | 'json' | 'html' | 'css' | 'markdown' | 'rules';
  code: string;
}

export const JS_PROJECT_FILES: JsFileEntry[] = [
  {
    path: 'package.json',
    layer: 'VS Code & Config',
    title: 'package.json (JavaScript + Vite + Firebase + Tailwind)',
    description:
      'Verified dependency versions with zero peer-dependency conflicts. Includes npm start, npm run dev, and npm run build.',
    language: 'json',
    code: `{
  "name": "fresh-fruit-pro-js",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "vite --port 3000 --host 0.0.0.0 --open",
    "dev": "vite --port 3000 --host 0.0.0.0",
    "build": "vite build",
    "preview": "vite preview --port 3000"
  },
  "dependencies": {
    "firebase": "^11.4.0",
    "lucide-react": "^0.546.0",
    "react": "^19.0.1",
    "react-dom": "^19.0.1"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.0.9",
    "@vitejs/plugin-react": "^4.3.4",
    "tailwindcss": "^4.0.9",
    "vite": "^6.2.0"
  }
}`,
  },
  {
    path: '.env.example',
    layer: 'VS Code & Config',
    title: '.env.example (Environment Variable Template)',
    description:
      'Template listing all required VITE_FIREBASE_* variables for Visual Studio Code.',
    language: 'markdown',
    code: `# Copy this file to .env and fill in your Firebase Web App credentials
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
VITE_FIREBASE_DATABASE_ID=ai-studio-freshfruit-8bc2a7f5-564d-4129-b16b-6b5cd0c7685c
VITE_FIREBASE_VAPID_KEY=`,
  },
  {
    path: '.env',
    layer: 'VS Code & Config',
    title: '.env (Active Firebase Environment Variables)',
    description:
      'Pre-filled with your provisioned Fresh Fruit Pro Firebase project and named Firestore database ID.',
    language: 'markdown',
    code: `VITE_FIREBASE_API_KEY=AIzaSyCBdudX4fnuuxMY0yhbtO3SwxN6CDBfE_A
VITE_FIREBASE_AUTH_DOMAIN=nomadic-mechanism-z7cdj.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=nomadic-mechanism-z7cdj
VITE_FIREBASE_STORAGE_BUCKET=nomadic-mechanism-z7cdj.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=851893437075
VITE_FIREBASE_APP_ID=1:851893437075:web:d85b574fd121f416264366
VITE_FIREBASE_DATABASE_ID=ai-studio-freshfruit-8bc2a7f5-564d-4129-b16b-6b5cd0c7685c
VITE_FIREBASE_VAPID_KEY=`,
  },
  {
    path: 'vite.config.js',
    layer: 'VS Code & Config',
    title: 'vite.config.js (Cross-Platform JSX-in-.js Config)',
    description:
      'Handles Windows/macOS/Linux paths ([/\\\\]src[/\\\\].*\\.js$) with enforce: pre so JSX inside .js files builds and reloads cleanly.',
    language: 'javascript',
    code: `import { defineConfig, transformWithEsbuild } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    {
      name: 'treat-js-files-as-jsx',
      enforce: 'pre',
      async transform(code, id) {
        if (!id.match(/[/\\\\]src[/\\\\].*\\.js$/)) return null;
        return transformWithEsbuild(code, id, {
          loader: 'jsx',
          jsx: 'automatic',
        });
      },
    },
    react({ include: /\\.(js|jsx)$/ }),
    tailwindcss(),
  ],
  optimizeDeps: {
    esbuildOptions: {
      loader: {
        '.js': 'jsx',
      },
    },
  },
});`,
  },
  {
    path: 'index.html',
    layer: 'VS Code & Config',
    title: 'index.html',
    description: 'HTML entry point loading /src/main.js and Google Fonts.',
    language: 'html',
    code: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Fresh Fruit Pro</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body class="bg-[#fbf9f8] text-[#1b1c1c] antialiased">
    <div id="root"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>`,
  },
  {
    path: 'src/index.css',
    layer: 'VS Code & Config',
    title: 'src/index.css (Tailwind CSS v4 + MD3 Tokens)',
    description: 'Global Tailwind CSS import and Fresh Fruit Pro design tokens.',
    language: 'css',
    code: `@import "tailwindcss";

@layer base {
  body {
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    background-color: #fbf9f8;
    color: #1b1c1c;
  }

  .font-display {
    font-family: 'Outfit', system-ui, sans-serif;
  }
}

.md3-elevation-1 {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 110, 28, 0.04);
}

.md3-elevation-2 {
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.12);
}`,
  },
  {
    path: 'public/firebase-messaging-sw.js',
    layer: 'VS Code & Config',
    title: 'public/firebase-messaging-sw.js (FCM Background Worker)',
    description: 'Receives background push notifications from Firebase Cloud Messaging.',
    language: 'javascript',
    code: `/* global importScripts, firebase */
importScripts('https://www.gstatic.com/firebasejs/11.4.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.4.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyCBdudX4fnuuxMY0yhbtO3SwxN6CDBfE_A',
  authDomain: 'nomadic-mechanism-z7cdj.firebaseapp.com',
  projectId: 'nomadic-mechanism-z7cdj',
  storageBucket: 'nomadic-mechanism-z7cdj.firebasestorage.app',
  messagingSenderId: '851893437075',
  appId: '1:851893437075:web:d85b574fd121f416264366',
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload?.notification?.title || 'Fresh Fruit Pro';
  const body = payload?.notification?.body || 'Your fruit order status has been updated.';
  self.registration.showNotification(title, { body });
});`,
  },
  {
    path: 'src/firebase/firebaseConfig.js',
    layer: 'Firebase Services',
    title: 'firebaseConfig.js (Auth, Named Firestore, Storage, Error Handler)',
    description:
      'Validates .env config, enables browserLocalPersistence for Auth, connects to named Firestore (ai-studio-freshfruit-8bc2a7f5-564d-4129-b16b-6b5cd0c7685c), and initializes Storage.',
    language: 'javascript',
    code: `import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  firestoreDatabaseId:
    import.meta.env.VITE_FIREBASE_DATABASE_ID ||
    'ai-studio-freshfruit-8bc2a7f5-564d-4129-b16b-6b5cd0c7685c',
};

if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.error(
    'Missing Firebase configuration. Copy .env.example to .env and fill in VITE_FIREBASE_* keys.',
  );
}

export const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY || '';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const db = (() => {
  try {
    return initializeFirestore(
      app,
      {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      },
      firebaseConfig.firestoreDatabaseId,
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
})();

export const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence).catch(() => undefined);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const storage = getStorage(app);

export const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
});

export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(error instanceof Error ? error.message : String(error));
}

export async function testFirestoreConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error?.message?.includes('client is offline')) {
      console.error('Firestore appears offline. Check .env Firebase keys.');
    }
  }
}

testFirestoreConnection();

export default app;`,
  },
  {
    path: 'src/services/authService.js',
    layer: 'Firebase Services',
    title: 'authService.js (Registration, Login, Phone OTP, Google, Logout)',
    description:
      'Handles Email registration & sign-in, Phone SMS OTP with RecaptchaVerifier, Google Sign-In, Logout, Session Persistence, and transactional /users/{uid} upsert.',
    language: 'javascript',
    code: `import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  RecaptchaVerifier,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, runTransaction, serverTimestamp } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase/firebaseConfig.js';

let recaptchaVerifier = null;

export function normalizePhone(raw) {
  const cleaned = String(raw || '').replace(/[\\s()-]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) return cleaned;
  if (/^\\d{10}$/.test(cleaned)) return \`+91\${cleaned}\`;
  return \`+\${cleaned}\`;
}

export function mapAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/invalid-phone-number':
      return 'Enter a valid mobile number with country code (e.g. +91 98204 51230).';
    case 'auth/invalid-verification-code':
      return 'Invalid 6-digit OTP code. Please try again.';
    case 'auth/code-expired':
      return 'OTP expired. Request a new SMS code.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes.';
    case 'auth/network-request-failed':
      return 'Network error. Check your internet connection.';
    case 'auth/email-already-in-use':
      return 'An account already exists with this email.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/popup-closed-by-user':
      return 'Google Sign-In popup was closed.';
    case 'auth/popup-blocked':
      return 'Popup blocked by browser. Allow popups to use Google Sign-In.';
    default:
      return error?.message || 'Authentication failed.';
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
      emailVerified: false,
    };
  }

  const userRef = doc(db, 'users', firebaseUser.uid);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(userRef);
      if (!snap.exists()) {
        const payload = {
          uid: firebaseUser.uid,
          name: firebaseUser.displayName || fallbackName,
          email: firebaseUser.email || '',
          phoneNumber: firebaseUser.phoneNumber || '',
          photoUrl: firebaseUser.photoURL || '',
          provider,
          createdAt: serverTimestamp(),
          lastLogin: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        tx.set(userRef, payload);
        return { ...payload, emailVerified: true };
      }

      const existing = snap.data();
      tx.update(userRef, {
        provider,
        lastLogin: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { ...existing, uid: firebaseUser.uid, provider, emailVerified: true };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, \`users/\${firebaseUser.uid}\`);
  }
}

export function clearRecaptcha() {
  if (recaptchaVerifier) {
    try {
      recaptchaVerifier.clear();
    } catch {
      // Ignore DOM cleanup errors
    }
    recaptchaVerifier = null;
  }
}

export async function sendPhoneOtp(phoneNumber, containerId = 'recaptcha-container') {
  const formatted = normalizePhone(phoneNumber);
  if (!formatted.startsWith('+') || formatted.length < 10) {
    throw new Error('Enter a valid mobile number with country code.');
  }
  const container = document.getElementById(containerId);
  if (!container) {
    throw new Error(\`Missing reCAPTCHA mount element #\${containerId}.\`);
  }
  clearRecaptcha();
  recaptchaVerifier = new RecaptchaVerifier(auth, containerId, { size: 'invisible' });
  try {
    return await signInWithPhoneNumber(auth, formatted, recaptchaVerifier);
  } catch (error) {
    clearRecaptcha();
    throw new Error(mapAuthError(error));
  }
}

export async function verifyPhoneOtp(confirmationResult, otpCode, displayName = '') {
  if (!confirmationResult) {
    throw new Error('OTP session expired. Please send a new code.');
  }
  try {
    const res = await confirmationResult.confirm(String(otpCode).trim());
    if (displayName.trim() && !res.user.displayName) {
      await updateProfile(res.user, { displayName: displayName.trim() });
    }
    const profile = await upsertUserDocument(
      res.user,
      'phone',
      displayName.trim() || 'FreshFruit Customer',
    );
    return { user: res.user, profile };
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
}

export async function registerUserWithEmail(name, email, password) {
  try {
    const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name.trim()) {
      await updateProfile(res.user, { displayName: name.trim() });
    }
    await sendEmailVerification(res.user).catch(() => undefined);
    const profile = await upsertUserDocument(
      res.user,
      'password',
      name.trim() || 'FreshFruit Customer',
    );
    return { user: res.user, profile };
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
}

export async function loginWithEmail(email, password) {
  try {
    const res = await signInWithEmailAndPassword(auth, email.trim(), password);
    const profile = await upsertUserDocument(
      res.user,
      'password',
      res.user.displayName || 'FreshFruit Customer',
    );
    return { user: res.user, profile };
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
}

export async function loginWithGoogle() {
  try {
    const res = await signInWithPopup(auth, googleProvider);
    const profile = await upsertUserDocument(
      res.user,
      'google',
      res.user.displayName || 'FreshFruit Customer',
    );
    return { user: res.user, profile };
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
}

export async function resendVerificationEmail() {
  if (auth.currentUser && !auth.currentUser.emailVerified) {
    await sendEmailVerification(auth.currentUser);
  }
}

export async function logoutUser() {
  clearRecaptcha();
  await signOut(auth);
}

export function subscribeAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}`,
  },
  {
    path: 'src/services/firestoreService.js',
    layer: 'Firebase Services',
    title: 'firestoreService.js (users, products, categories, cart, orders, addresses)',
    description:
      'Fixed read-before-write transaction ordering in placeOrderTransaction and clean snapshots for all 6 Firestore collections.',
    language: 'javascript',
    code: `import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase/firebaseConfig.js';

export function subscribeProducts(onData) {
  const q = query(collection(db, 'products'), orderBy('name'));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ ...d.data(), id: d.id }))),
    (err) => handleFirestoreError(err, OperationType.LIST, 'products'),
  );
}

export function subscribeCategories(onData) {
  const q = query(
    collection(db, 'categories'),
    where('active', '==', true),
    orderBy('sortOrder'),
  );
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ ...d.data(), id: d.id }))),
    (err) => handleFirestoreError(err, OperationType.LIST, 'categories'),
  );
}

export function subscribeUserProfile(uid, onData) {
  if (!uid) return () => undefined;
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => onData(snap.exists() ? { ...snap.data(), uid: snap.id } : null),
    (err) => handleFirestoreError(err, OperationType.GET, \`users/\${uid}\`),
  );
}

export function subscribeCart(uid, onData) {
  if (!uid) return () => undefined;
  return onSnapshot(
    collection(db, 'cart', uid, 'items'),
    (snap) => onData(snap.docs.map((d) => ({ ...d.data(), productId: d.id }))),
    (err) => handleFirestoreError(err, OperationType.LIST, \`cart/\${uid}/items\`),
  );
}

export async function upsertCartItem(uid, product, quantityKg) {
  if (!uid || !product?.id) return;
  const ref = doc(db, 'cart', uid, 'items', product.id);
  try {
    if (quantityKg <= 0) {
      await deleteDoc(ref);
      return;
    }
    await setDoc(ref, {
      userId: uid,
      productId: product.id,
      name: String(product.name).slice(0, 140),
      imageUrl: String(product.imageUrl || '').slice(0, 1000),
      pricePerKg: Number(product.pricePerKg),
      quantityKg: Number(quantityKg),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, \`cart/\${uid}/items/\${product.id}\`);
  }
}

export async function removeCartItem(uid, productId) {
  if (!uid || !productId) return;
  try {
    await deleteDoc(doc(db, 'cart', uid, 'items', productId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, \`cart/\${uid}/items/\${productId}\`);
  }
}

export function subscribeAddresses(uid, onData) {
  if (!uid) return () => undefined;
  const q = query(collection(db, 'addresses'), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ ...d.data(), id: d.id }))),
    (err) => handleFirestoreError(err, OperationType.LIST, 'addresses'),
  );
}

export async function saveAddress(uid, address) {
  const id = address.id || \`addr-\${Date.now()}\`;
  const payload = {
    id,
    userId: uid,
    label: ['Home', 'Work', 'Other'].includes(address.label) ? address.label : 'Home',
    recipientName: String(address.recipientName || 'Customer').slice(0, 120),
    phone: String(address.phone || '+919820451230').slice(0, 32),
    street: String(address.street || '').slice(0, 240),
    city: String(address.city || '').slice(0, 120),
    postalCode: String(address.postalCode || '560038').slice(0, 20),
    isDefault: Boolean(address.isDefault),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'addresses', id), payload);
    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, \`addresses/\${id}\`);
  }
}

export function subscribeUserOrders(uid, onData) {
  if (!uid) return () => undefined;
  const q = query(
    collection(db, 'orders'),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(50),
  );
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ ...d.data(), id: d.id }))),
    (err) => handleFirestoreError(err, OperationType.LIST, 'orders'),
  );
}

export async function placeOrderTransaction({
  uid,
  customerName,
  customerPhone,
  customerEmail,
  address,
  items,
  subtotal,
  deliveryFee,
  discount,
  total,
  paymentMethod,
}) {
  const orderId = \`FF-\${Math.floor(2100 + Math.random() * 7800)}\`;
  const orderRef = doc(db, 'orders', orderId);

  try {
    await runTransaction(db, async (tx) => {
      // Phase 1: ALL reads must finish before ANY writes in Firestore transactions
      const reads = [];
      for (const item of items) {
        const productRef = doc(db, 'products', item.productId);
        const snap = await tx.get(productRef);
        reads.push({ item, productRef, snap });
      }

      // Phase 2: Stock validation & writes
      for (const { item, productRef, snap } of reads) {
        if (snap.exists()) {
          const stock = Number(snap.data().stockKg || 0);
          if (stock < item.quantityKg) {
            throw new Error(\`Insufficient stock for \${item.name}\`);
          }
          tx.update(productRef, {
            stockKg: Number((stock - item.quantityKg).toFixed(1)),
            updatedAt: serverTimestamp(),
          });
        }
      }

      tx.set(orderRef, {
        id: orderId,
        userId: uid,
        customerName: String(customerName || 'Customer').slice(0, 120),
        customerPhone: String(customerPhone || '+919820451230').slice(0, 32),
        customerEmail: String(customerEmail || '').slice(0, 200),
        address: {
          label: address.label || 'Home',
          recipientName: String(address.recipientName || customerName || 'Customer').slice(0, 120),
          phone: String(address.phone || customerPhone || '+919820451230').slice(0, 32),
          street: String(address.street || '').slice(0, 240),
          city: String(address.city || '').slice(0, 120),
          postalCode: String(address.postalCode || '560038').slice(0, 20),
        },
        items,
        subtotal: Number(subtotal),
        deliveryFee: Number(deliveryFee),
        discount: Number(discount),
        total: Number(total),
        status: 'Placed',
        paymentMethod: paymentMethod || 'Card / UPI',
        estimatedDelivery: 'Within 45 mins',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      for (const item of items) {
        tx.delete(doc(db, 'cart', uid, 'items', item.productId));
      }
    });

    return orderId;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, \`orders/\${orderId}\`);
  }
}`,
  },
  {
    path: 'src/services/storageService.js',
    layer: 'Firebase Services',
    title: 'storageService.js (Firebase Storage Image Uploads)',
    description:
      'Handles validated fruit image & user avatar uploads to Firebase Storage with progress callbacks and file removal.',
    language: 'javascript',
    code: `import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { storage } from '../firebase/firebaseConfig.js';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function uploadImage(path, file, onProgress) {
  if (!file) return Promise.reject(new Error('No file selected.'));
  if (!ALLOWED_TYPES.includes(file.type)) {
    return Promise.reject(new Error('Use JPG, PNG, or WebP images only.'));
  }
  if (file.size > MAX_BYTES) {
    return Promise.reject(new Error('Maximum image size is 5 MB.'));
  }

  const task = uploadBytesResumable(ref(storage, path), file, {
    contentType: file.type,
  });

  return new Promise((resolve, reject) => {
    task.on(
      'state_changed',
      (snap) => {
        if (typeof onProgress === 'function' && snap.totalBytes > 0) {
          onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      reject,
      async () => {
        try {
          resolve(await getDownloadURL(task.snapshot.ref));
        } catch (err) {
          reject(err);
        }
      },
    );
  });
}

export function uploadProductImage(productId, file, onProgress) {
  return uploadImage(\`products/\${productId || Date.now()}.jpg\`, file, onProgress);
}

export function uploadProfileAvatar(uid, file, onProgress) {
  return uploadImage(\`users/\${uid}/profile.jpg\`, file, onProgress);
}

export async function deleteStorageFile(storagePath) {
  await deleteObject(ref(storage, storagePath));
}`,
  },
  {
    path: 'src/services/notificationService.js',
    layer: 'Firebase Services',
    title: 'notificationService.js (Firebase Cloud Messaging)',
    description:
      'Safe isSupported() FCM initialization, permission request, token sync to /users/{uid}, and foreground message handling.',
    language: 'javascript',
    code: `import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging';
import app, { db, VAPID_KEY } from '../firebase/firebaseConfig.js';

let messaging = null;

async function initMessaging() {
  if (typeof window === 'undefined') return null;
  try {
    if (!(await isSupported())) return null;
    if (!messaging) messaging = getMessaging(app);
    return messaging;
  } catch {
    return null;
  }
}

export async function registerFcmToken(uid) {
  if (typeof Notification === 'undefined') return null;
  const instance = await initMessaging();
  if (!instance) return null;

  const perm = await Notification.requestPermission();
  if (perm !== 'granted') return null;

  try {
    const token = await getToken(instance, VAPID_KEY ? { vapidKey: VAPID_KEY } : undefined);
    if (token && uid) {
      await updateDoc(doc(db, 'users', uid), {
        fcmToken: token,
        updatedAt: serverTimestamp(),
      }).catch(() => undefined);
    }
    return token || null;
  } catch {
    return null;
  }
}

export async function listenForegroundNotifications(callback) {
  const instance = await initMessaging();
  if (!instance) return () => undefined;
  return onMessage(instance, callback);
}`,
  },
  {
    path: 'src/data/seedProducts.js',
    layer: 'App Entry',
    title: 'src/data/seedProducts.js (Fallback Storefront Catalog)',
    description:
      'Ensures HomeScreen renders Fresh Fruit Pro items immediately on first launch even before products are seeded into Firestore.',
    language: 'javascript',
    code: `export const SEED_PRODUCTS = [
  {
    id: 'fruit-mango-alphonso',
    name: 'Ratnagiri Alphonso Mangoes',
    category: 'Tropical',
    pricePerKg: 280,
    stockKg: 28.5,
    origin: 'Ratnagiri Orchards',
    harvestNote: 'Picked 18 hrs ago',
    rating: 4.9,
    description: 'Fragrant saffron-golden Alphonso mangoes harvested at peak sweetness.',
    imageUrl: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'fruit-strawberry-ruby',
    name: 'Mahabaleshwar Strawberries',
    category: 'Berries',
    pricePerKg: 320,
    stockKg: 14.0,
    origin: 'Hillside Berry Farm',
    harvestNote: 'Morning harvest',
    rating: 4.8,
    description: 'Plump, aromatic strawberries hand-picked at dawn.',
    imageUrl: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'fruit-apple-honeycrisp',
    name: 'Kinnaur Crisp Apples',
    category: 'Orchard',
    pricePerKg: 220,
    stockKg: 42.0,
    origin: 'Himachal Ridge Farms',
    harvestNote: 'Cold-cellar fresh',
    rating: 4.9,
    description: 'Explosively crisp, balanced honey-tart orchard apples.',
    imageUrl: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'fruit-orange-valencia',
    name: 'Nagpur Valencia Oranges',
    category: 'Citrus',
    pricePerKg: 140,
    stockKg: 36.5,
    origin: 'Suncrest Citrus Grove',
    harvestNote: 'High-juice grade',
    rating: 4.7,
    description: 'Thin-skinned, ultra-juicy Valencia oranges.',
    imageUrl: 'https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=800&q=80',
  },
];`,
  },
  {
    path: 'src/screens/LoginScreen.js',
    layer: 'Screens',
    title: 'LoginScreen.js (Email Login, Registration, Google & Phone Trigger)',
    description:
      'Preserves Fresh Fruit Pro MD3 design while connecting Email Sign-In/Registration, Google Sign-In, and Phone OTP navigation.',
    language: 'javascript',
    code: `import React, { useState } from 'react';
import { KeyRound, Mail, Phone, X } from 'lucide-react';
import {
  loginWithEmail,
  loginWithGoogle,
  registerUserWithEmail,
} from '../services/authService.js';

export default function LoginScreen({ onSuccess, onOpenOtp, onClose }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = isRegister
        ? await registerUserWithEmail(name, email, password)
        : await loginWithEmail(email, password);
      onSuccess?.(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleClick = async () => {
    setError('');
    setLoading(true);
    try {
      const result = await loginWithGoogle();
      onSuccess?.(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#fbf9f8] rounded-3xl p-6 sm:p-8 md3-elevation-2 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#1b1c1c] font-display">
              {isRegister ? 'Create Fresh Fruit Pro Account' : 'Sign in to Fresh Fruit Pro'}
            </h2>
            <p className="text-sm text-[#3f4a3c] mt-1">
              Sign in with Email, Google, or Mobile OTP.
            </p>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#eae8e7]"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenOtp}
          className="w-full min-h-[44px] rounded-full bg-[#f0eded] hover:bg-[#e4e2e1] text-[#1b1c1c] text-sm font-semibold inline-flex items-center justify-center gap-2"
        >
          <Phone className="w-4 h-4 text-[#006e1c]" />
          <span>Sign In with Mobile OTP</span>
        </button>

        {error && (
          <div className="rounded-2xl bg-[#ffdad6] text-[#93000a] px-4 py-3 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleEmailSubmit} className="space-y-4">
          {isRegister && (
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
            />
          )}

          <div className="relative">
            <Mail className="w-4 h-4 text-[#6f7a6b] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full min-h-[44px] pl-11 pr-4 rounded-2xl bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
            />
          </div>

          <div className="relative">
            <KeyRound className="w-4 h-4 text-[#6f7a6b] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 characters)"
              className="w-full min-h-[44px] pl-11 pr-4 rounded-2xl bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#006e1c] hover:bg-[#005313] disabled:opacity-60 text-white text-sm font-semibold"
          >
            {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In with Email'}
          </button>
        </form>

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleClick}
          className="w-full min-h-[44px] px-6 py-2.5 rounded-full border border-[#becab9] bg-white hover:bg-[#f0eded] text-[#1b1c1c] text-sm font-semibold"
        >
          Continue with Google
        </button>

        <button
          type="button"
          onClick={() => {
            setIsRegister((prev) => !prev);
            setError('');
          }}
          className="w-full text-xs font-semibold text-[#006e1c] hover:underline"
        >
          {isRegister ? 'Already have an account? Sign In' : 'New customer? Register here'}
        </button>
      </div>
    </div>
  );
}`,
  },
  {
    path: 'src/screens/OtpScreen.js',
    layer: 'Screens',
    title: 'OtpScreen.js (Firebase SMS OTP & Verification)',
    description:
      'Sends SMS OTP via invisible reCAPTCHA, supports 60s resend cooldown, and verifies 6-digit SMS code.',
    language: 'javascript',
    code: `import React, { useEffect, useState } from 'react';
import { Phone, X } from 'lucide-react';
import { sendPhoneOtp, verifyPhoneOtp } from '../services/authService.js';

export default function OtpScreen({ onSuccess, onBackToEmail, onClose }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+91 98204 51230');
  const [otpCode, setOtpCode] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleSendOtp = async (e) => {
    e?.preventDefault?.();
    setError('');
    setLoading(true);
    try {
      const res = await sendPhoneOtp(phone, 'recaptcha-container');
      setConfirmation(res);
      setCooldown(60);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const session = await verifyPhoneOtp(confirmation, otpCode, name);
      onSuccess?.(session);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#fbf9f8] rounded-3xl p-6 sm:p-8 md3-elevation-2 space-y-5">
        <div id="recaptcha-container" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#1b1c1c] font-display">
              Mobile OTP Verification
            </h2>
            <p className="text-sm text-[#3f4a3c] mt-1">
              Enter your mobile number to receive a 6-digit SMS verification code.
            </p>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#eae8e7]"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {error && (
          <div className="rounded-2xl bg-[#ffdad6] text-[#93000a] px-4 py-3 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={confirmation ? handleVerifyOtp : handleSendOtp} className="space-y-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name (optional)"
            className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
          />

          <div className="relative">
            <Phone className="w-4 h-4 text-[#6f7a6b] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98204 51230"
              className="w-full min-h-[44px] pl-11 pr-4 rounded-2xl bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
            />
          </div>

          {confirmation && (
            <input
              type="text"
              required
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="Enter 6-digit SMS OTP"
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-base font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
            />
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#006e1c] hover:bg-[#005313] disabled:opacity-60 text-white text-sm font-semibold"
          >
            {loading ? 'Verifying...' : confirmation ? 'Verify OTP & Sign In' : 'Send 6-Digit OTP'}
          </button>
        </form>

        <div className="flex items-center justify-between text-xs">
          {confirmation && (
            <button
              type="button"
              disabled={cooldown > 0 || loading}
              onClick={handleSendOtp}
              className="font-semibold text-[#006e1c] disabled:text-[#6f7a6b]"
            >
              {cooldown > 0 ? \`Resend OTP in \${cooldown}s\` : 'Resend OTP'}
            </button>
          )}
          <button
            type="button"
            onClick={onBackToEmail}
            className="font-semibold text-[#3f4a3c] hover:text-[#1b1c1c] ml-auto"
          >
            Use Email or Google instead
          </button>
        </div>
      </div>
    </div>
  );
}`,
  },
  {
    path: 'src/screens/HomeScreen.js',
    layer: 'Screens',
    title: 'HomeScreen.js (Search, Categories, Featured Fruits & Offers)',
    description:
      'Fresh Fruit Pro Home storefront preserving the MD3 green/orange palette, search bar, category chips, and per-kg fruit cards.',
    language: 'javascript',
    code: `import React, { useMemo, useState } from 'react';
import { Check, Plus, Search } from 'lucide-react';

const DEFAULT_CATEGORIES = ['All', 'Tropical', 'Berries', 'Orchard', 'Citrus', 'Avocados & Daily'];

export default function HomeScreen({
  products = [],
  categories = DEFAULT_CATEGORIES,
  onSelectProduct,
  onAddToCart,
}) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((item) => {
      const matchCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.origin || '').toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [products, search, selectedCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <section className="rounded-3xl bg-[#f6f3f2] p-8 md3-elevation-1 space-y-4">
        <p className="text-xs font-semibold text-[#006e1c]">
          Fresh Fruit Pro · Delivered Under 45 Minutes
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1b1c1c] font-display">
          Orchard-fresh fruit, picked at dawn and weighed to order.
        </h1>
        <p className="text-sm text-[#3f4a3c] max-w-2xl">
          Free delivery on baskets over ₹499 · Transparent price-per-kg ordering.
        </p>
      </section>

      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-[#1b1c1c] font-display">Today&apos;s Fruit Market</h2>
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[#3f4a3c] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search mangoes, berries, orchards..."
              className="w-full min-h-[44px] pl-11 pr-4 rounded-full bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const name = typeof cat === 'string' ? cat : cat.name;
            const active = selectedCategory === name;
            return (
              <button
                key={name}
                type="button"
                onClick={() => setSelectedCategory(name)}
                className={\`min-h-[38px] px-4 py-1.5 rounded-full text-sm font-medium inline-flex items-center gap-1.5 \${
                  active ? 'bg-[#006e1c] text-white' : 'bg-[#f0eded] text-[#1b1c1c]'
                }\`}
              >
                {active && <Check className="w-3.5 h-3.5" />}
                <span>{name}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((fruit) => {
            const inStock = Number(fruit.stockKg) >= 0.5;
            return (
              <article key={fruit.id} className="rounded-2xl bg-[#f6f3f2] overflow-hidden md3-elevation-1 flex flex-col">
                <button type="button" onClick={() => onSelectProduct(fruit)} className="aspect-[4/3] w-full bg-[#eae8e7] overflow-hidden">
                  <img src={fruit.imageUrl} alt={fruit.name} className="w-full h-full object-cover" />
                </button>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#3f4a3c]">{fruit.category} · {fruit.origin}</p>
                    <h3 className="text-lg font-semibold text-[#1b1c1c] font-display mt-1">{fruit.name}</h3>
                    <p className="text-xs text-[#3f4a3c] mt-1">
                      {inStock ? \`In Stock · \${Number(fruit.stockKg).toFixed(1)} kg\` : 'Out of Stock'}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="text-lg font-bold text-[#006e1c]">₹{Number(fruit.pricePerKg).toFixed(2)}</span>
                      <span className="text-xs text-[#3f4a3c]"> / kg</span>
                    </div>
                    <button
                      type="button"
                      disabled={!inStock}
                      onClick={() => onAddToCart(fruit, 1)}
                      className="min-h-[44px] px-4 py-2 rounded-full bg-[#006e1c] hover:bg-[#005313] disabled:bg-[#dcd9d9] text-white text-sm font-semibold inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add 1 kg</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}`,
  },
  {
    path: 'src/screens/ProductScreen.js',
    layer: 'Screens',
    title: 'ProductScreen.js (Product Details & Weight Selector)',
    description:
      'Displays fruit nutrition, stock status, weight presets (0.5, 1, 2, 5 kg), and Add to Cart.',
    language: 'javascript',
    code: `import React, { useState } from 'react';
import { Check, Minus, Plus, Star, X } from 'lucide-react';

const WEIGHT_PRESETS = [0.5, 1, 2, 5];

export default function ProductScreen({ product, onClose, onAddToCart }) {
  const [weightKg, setWeightKg] = useState(1);
  if (!product) return null;

  const inStock = Number(product.stockKg) >= 0.5;
  const effectiveWeight = Math.min(weightKg, Number(product.stockKg) || 1);
  const lineTotal = Number(product.pricePerKg) * effectiveWeight;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-3xl bg-[#fbf9f8] rounded-3xl overflow-hidden md3-elevation-2" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#becab9]/40">
          <span className="text-xs font-medium text-[#3f4a3c]">{product.category} · {product.origin}</span>
          <button type="button" onClick={onClose} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#eae8e7]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-6 rounded-2xl overflow-hidden bg-[#eae8e7] aspect-[4/3]">
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          </div>

          <div className="md:col-span-6 space-y-4">
            <div className="flex items-center gap-2 text-xs text-[#3f4a3c]">
              <Star className="w-3.5 h-3.5 fill-[#ff9800] text-[#ff9800]" />
              <span className="font-semibold text-[#1b1c1c]">{Number(product.rating || 4.8).toFixed(1)}</span>
              <span>· {product.harvestNote}</span>
            </div>

            <h2 className="text-2xl font-bold text-[#1b1c1c] font-display">{product.name}</h2>

            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-2xl font-bold text-[#006e1c]">₹{Number(product.pricePerKg).toFixed(2)}</span>
                <span className="text-sm text-[#3f4a3c]"> / kg</span>
              </div>
              <span className={\`text-xs font-semibold \${inStock ? 'text-[#006e1c]' : 'text-[#ba1a1a]'}\`}>
                {inStock ? \`In Stock · \${Number(product.stockKg).toFixed(1)} kg\` : 'Out of Stock'}
              </span>
            </div>

            <p className="text-sm text-[#3f4a3c] leading-relaxed">{product.description}</p>

            <div className="flex flex-wrap gap-2">
              {WEIGHT_PRESETS.map((w) => (
                <button
                  key={w}
                  type="button"
                  disabled={w > product.stockKg}
                  onClick={() => setWeightKg(w)}
                  className={\`min-h-[38px] px-4 rounded-full text-sm font-medium inline-flex items-center gap-1 \${
                    weightKg === w ? 'bg-[#006e1c] text-white' : 'bg-[#f0eded] text-[#1b1c1c]'
                  }\`}
                >
                  {weightKg === w && <Check className="w-3.5 h-3.5" />}
                  <span>{w} kg</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <div className="inline-flex items-center rounded-full bg-[#f0eded] p-1">
                <button
                  type="button"
                  onClick={() => setWeightKg((w) => Math.max(0.5, Number((w - 0.5).toFixed(1))))}
                  className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#e4e2e1]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-3 text-sm font-semibold">{effectiveWeight.toFixed(1)} kg</span>
                <button
                  type="button"
                  onClick={() => setWeightKg((w) => Math.min(product.stockKg, Number((w + 0.5).toFixed(1))))}
                  className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#e4e2e1]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!inStock}
                onClick={() => {
                  onAddToCart(product, effectiveWeight);
                  onClose();
                }}
                className="flex-1 min-h-[48px] px-6 py-3 rounded-full bg-[#006e1c] hover:bg-[#005313] text-white text-sm font-semibold"
              >
                Add to Cart · ₹{lineTotal.toFixed(2)}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}`,
  },
  {
    path: 'src/screens/CartScreen.js',
    layer: 'Screens',
    title: 'CartScreen.js (Basket Items, Quantity Controls & Totals)',
    description:
      'Cart drawer/screen syncing with Firestore cart collection and calculating ₹499 free delivery threshold.',
    language: 'javascript',
    code: `import React from 'react';
import { Minus, Plus, ShoppingBasket, Trash2, X } from 'lucide-react';

export default function CartScreen({
  isOpen,
  cart = [],
  onUpdateQuantity,
  onRemoveItem,
  onProceedCheckout,
  onClose,
}) {
  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.pricePerKg * item.quantityKg, 0);
  const deliveryFee = subtotal === 0 || subtotal >= 499 ? 0 : 29;
  const total = subtotal + deliveryFee;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-sm" onClick={onClose}>
      <aside className="w-full max-w-md bg-[#fbf9f8] h-full flex flex-col md3-elevation-2" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-[#becab9]/40 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#1b1c1c] font-display">Your Fruit Basket</h2>
            <p className="text-xs text-[#3f4a3c]">{cart.length} items</p>
          </div>
          <button type="button" onClick={onClose} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#eae8e7]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <ShoppingBasket className="w-10 h-10 mx-auto text-[#3f4a3c]" />
              <p className="text-base font-semibold text-[#1b1c1c]">Your basket is empty</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.productId} className="rounded-2xl bg-[#f6f3f2] p-3.5 flex gap-3.5 items-center">
                <img src={item.imageUrl} alt={item.name} className="w-16 h-16 rounded-xl object-cover bg-[#eae8e7]" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#1b1c1c] truncate">{item.name}</p>
                  <p className="text-xs text-[#006e1c] font-semibold">
                    ₹{(item.pricePerKg * item.quantityKg).toFixed(2)}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center rounded-full bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.productId, Number((item.quantityKg - 0.5).toFixed(1)))}
                        className="w-7 h-7 rounded-full flex items-center justify-center"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2 text-xs font-semibold">{item.quantityKg.toFixed(1)} kg</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.productId, Number((item.quantityKg + 0.5).toFixed(1)))}
                        className="w-7 h-7 rounded-full flex items-center justify-center"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button type="button" onClick={() => onRemoveItem(item.productId)} className="text-[#ba1a1a] p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 border-t border-[#becab9]/40 bg-[#f6f3f2] space-y-3">
            <div className="flex justify-between text-sm text-[#3f4a3c]">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-[#3f4a3c]">
              <span>Delivery Fee</span>
              <span>{deliveryFee === 0 ? 'Free' : \`₹\${deliveryFee.toFixed(2)}\`}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-[#1b1c1c] pt-2 border-t border-[#becab9]/40">
              <span>Total</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
            <button
              type="button"
              onClick={onProceedCheckout}
              className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#006e1c] hover:bg-[#005313] text-white text-sm font-semibold"
            >
              Proceed to Checkout · ₹{total.toFixed(2)}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}`,
  },
  {
    path: 'src/screens/CheckoutScreen.js',
    layer: 'Screens',
    title: 'CheckoutScreen.js (Address Selection, Payment & Atomic Order)',
    description:
      'Saves delivery addresses to Firestore and places atomic orders decrementing product stock and clearing the basket.',
    language: 'javascript',
    code: `import React, { useState } from 'react';
import { MapPin, X } from 'lucide-react';
import { placeOrderTransaction, saveAddress } from '../services/firestoreService.js';

export default function CheckoutScreen({
  user,
  cart = [],
  addresses = [],
  onOrderPlaced,
  onClose,
}) {
  const [selectedAddressId, setSelectedAddressId] = useState(addresses[0]?.id || '');
  const [paymentMethod, setPaymentMethod] = useState('Card / UPI');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('560038');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + item.pricePerKg * item.quantityKg, 0);
  const deliveryFee = subtotal >= 499 ? 0 : 29;
  const total = subtotal + deliveryFee;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!user?.uid) {
      setError('Please sign in first.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      let chosenAddress = addresses.find((a) => a.id === selectedAddressId);
      if (!chosenAddress) {
        if (!street.trim() || !city.trim()) {
          throw new Error('Please enter a delivery address.');
        }
        chosenAddress = await saveAddress(user.uid, {
          label: 'Home',
          recipientName: user.name || 'Customer',
          phone: user.phoneNumber || '+919820451230',
          street: street.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
          isDefault: true,
        });
      }

      const orderId = await placeOrderTransaction({
        uid: user.uid,
        customerName: user.name || 'Customer',
        customerPhone: user.phoneNumber || '+919820451230',
        customerEmail: user.email || '',
        address: chosenAddress,
        items: cart.map((item) => ({
          productId: item.productId,
          name: item.name,
          imageUrl: item.imageUrl || '',
          pricePerKg: item.pricePerKg,
          quantityKg: item.quantityKg,
          lineTotal: Number((item.pricePerKg * item.quantityKg).toFixed(2)),
        })),
        subtotal,
        deliveryFee,
        discount: 0,
        total,
        paymentMethod,
      });

      onOrderPlaced?.(orderId);
    } catch (err) {
      setError(err.message || 'Unable to place order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4">
      <form
        onSubmit={handlePlaceOrder}
        className="w-full max-w-lg bg-[#fbf9f8] rounded-3xl p-6 sm:p-8 md3-elevation-2 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[#1b1c1c] font-display">Checkout</h2>
          <button type="button" onClick={onClose} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#eae8e7]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="rounded-2xl bg-[#ffdad6] text-[#93000a] px-4 py-3 text-xs font-medium">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label className="text-xs font-semibold text-[#3f4a3c] inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#006e1c]" />
            Delivery Address
          </label>
          {addresses.length > 0 ? (
            <select
              value={selectedAddressId}
              onChange={(e) => setSelectedAddressId(e.target.value)}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm"
            >
              {addresses.map((addr) => (
                <option key={addr.id} value={addr.id}>
                  {addr.label}: {addr.street}, {addr.city}
                </option>
              ))}
            </select>
          ) : (
            <div className="space-y-2">
              <input
                type="text"
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="Street address & apartment"
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm"
                />
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="Postal Code"
                  className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm"
                />
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          {['Card / UPI', 'Cash on Delivery'].map((method) => (
            <button
              key={method}
              type="button"
              onClick={() => setPaymentMethod(method)}
              className={\`min-h-[42px] rounded-full text-xs font-semibold \${
                paymentMethod === method ? 'bg-[#006e1c] text-white' : 'bg-[#f0eded] text-[#1b1c1c]'
              }\`}
            >
              {method}
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={loading || cart.length === 0}
          className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#006e1c] hover:bg-[#005313] disabled:opacity-60 text-white text-sm font-semibold"
        >
          {loading ? 'Placing Order...' : \`Place Order · ₹\${total.toFixed(2)}\`}
        </button>
      </form>
    </div>
  );
}`,
  },
  {
    path: 'src/App.js',
    layer: 'App Entry',
    title: 'src/App.js (Main Application Shell & Session Persistence)',
    description:
      'Coordinates Firebase Auth state persistence, fallback catalog, Firestore streams, email-verification prompt, and all 6 screens.',
    language: 'javascript',
    code: `import React, { useEffect, useState } from 'react';
import { LogOut, ShoppingBag, User } from 'lucide-react';
import { SEED_PRODUCTS } from './data/seedProducts.js';
import {
  logoutUser,
  resendVerificationEmail,
  subscribeAuthState,
  upsertUserDocument,
} from './services/authService.js';
import {
  removeCartItem,
  subscribeAddresses,
  subscribeCart,
  subscribeCategories,
  subscribeProducts,
  subscribeUserOrders,
  upsertCartItem,
} from './services/firestoreService.js';
import { listenForegroundNotifications, registerFcmToken } from './services/notificationService.js';
import CartScreen from './screens/CartScreen.js';
import CheckoutScreen from './screens/CheckoutScreen.js';
import HomeScreen from './screens/HomeScreen.js';
import LoginScreen from './screens/LoginScreen.js';
import OtpScreen from './screens/OtpScreen.js';
import ProductScreen from './screens/ProductScreen.js';

export default function App() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState(SEED_PRODUCTS);
  const [categories, setCategories] = useState(['All', 'Tropical', 'Berries', 'Orchard', 'Citrus']);
  const [cart, setCart] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [authModal, setAuthModal] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  useEffect(() => {
    const unsubProducts = subscribeProducts((list) => {
      if (list.length > 0) setProducts(list);
    });
    const unsubCategories = subscribeCategories((list) => {
      if (list.length > 0) setCategories(['All', ...list.map((c) => c.name)]);
    });
    return () => {
      unsubProducts();
      unsubCategories();
    };
  }, []);

  useEffect(() => {
    let unsubFcm = () => undefined;
    listenForegroundNotifications((payload) => {
      showToast(payload?.notification?.body || 'Order update received');
    }).then((u) => {
      unsubFcm = u;
    });
    return () => unsubFcm();
  }, []);

  useEffect(() => {
    let unsubCart = () => undefined;
    let unsubAddr = () => undefined;
    let unsubOrders = () => undefined;

    const unsubAuth = subscribeAuthState(async (firebaseUser) => {
      unsubCart();
      unsubAddr();
      unsubOrders();

      if (!firebaseUser) {
        setUser(null);
        setCart([]);
        setAddresses([]);
        setOrders([]);
        return;
      }

      const providerId = firebaseUser.providerData?.[0]?.providerId;
      const provider =
        providerId === 'google.com' ? 'google' : providerId === 'phone' ? 'phone' : 'password';

      const profile = await upsertUserDocument(firebaseUser, provider).catch(() => ({
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || 'Customer',
        email: firebaseUser.email || '',
        phoneNumber: firebaseUser.phoneNumber || '',
        emailVerified: firebaseUser.emailVerified || Boolean(firebaseUser.phoneNumber),
      }));

      setUser(profile);
      registerFcmToken(firebaseUser.uid).catch(() => undefined);

      unsubCart = subscribeCart(firebaseUser.uid, setCart);
      unsubAddr = subscribeAddresses(firebaseUser.uid, setAddresses);
      unsubOrders = subscribeUserOrders(firebaseUser.uid, setOrders);
    });

    return () => {
      unsubAuth();
      unsubCart();
      unsubAddr();
      unsubOrders();
    };
  }, []);

  const handleAddToCart = async (product, quantityKg) => {
    if (!user?.uid) {
      setAuthModal('login');
      showToast('Please sign in to save items to your cart.');
      return;
    }
    const existing = cart.find((c) => c.productId === product.id);
    const nextQty = Number(((existing?.quantityKg || 0) + quantityKg).toFixed(1));
    try {
      await upsertCartItem(user.uid, product, nextQty);
      showToast(\`Added \${quantityKg} kg \${product.name}\`);
    } catch (err) {
      showToast(err.message || 'Verify your email or use Google/OTP to save cart.');
    }
  };

  const handleUpdateQty = async (productId, nextQty) => {
    const product = products.find((p) => p.id === productId);
    if (!user?.uid || !product) return;
    await upsertCartItem(user.uid, product, nextQty);
  };

  return (
    <div className="min-h-screen bg-[#fbf9f8] text-[#1b1c1c]">
      <header className="sticky top-0 z-30 bg-[#fbf9f8]/95 backdrop-blur-md border-b border-[#becab9]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <span className="text-xl font-bold text-[#006e1c] font-display">Fresh Fruit Pro</span>
          <div className="flex items-center gap-3">
            {user ? (
              <button
                type="button"
                onClick={logoutUser}
                className="min-h-[40px] px-4 rounded-full bg-[#f0eded] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out ({orders.length} orders)</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModal('login')}
                className="min-h-[40px] px-4 rounded-full bg-[#f0eded] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="min-h-[44px] px-5 rounded-full bg-[#006e1c] text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Cart ({cart.length})</span>
            </button>
          </div>
        </div>
      </header>

      {user && user.emailVerified === false && (
        <div className="bg-[#ffdcbe] text-[#2c1600] px-4 py-2.5 text-center text-xs font-medium">
          Please verify your email to sync cart and checkout with Firestore.{' '}
          <button
            type="button"
            onClick={() => resendVerificationEmail().then(() => showToast('Verification email resent'))}
            className="underline font-semibold ml-1"
          >
            Resend email
          </button>
        </div>
      )}

      <HomeScreen
        products={products}
        categories={categories}
        onSelectProduct={setSelectedProduct}
        onAddToCart={handleAddToCart}
      />

      <ProductScreen
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartScreen
        isOpen={isCartOpen}
        cart={cart}
        onUpdateQuantity={handleUpdateQty}
        onRemoveItem={(pid) => user?.uid && removeCartItem(user.uid, pid)}
        onProceedCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        onClose={() => setIsCartOpen(false)}
      />

      {isCheckoutOpen && (
        <CheckoutScreen
          user={user}
          cart={cart}
          addresses={addresses}
          onOrderPlaced={(orderId) => {
            setIsCheckoutOpen(false);
            showToast(\`Order \${orderId} placed!\`);
          }}
          onClose={() => setIsCheckoutOpen(false)}
        />
      )}

      {authModal === 'login' && (
        <LoginScreen
          onSuccess={() => setAuthModal(null)}
          onOpenOtp={() => setAuthModal('otp')}
          onClose={() => setAuthModal(null)}
        />
      )}

      {authModal === 'otp' && (
        <OtpScreen
          onSuccess={() => setAuthModal(null)}
          onBackToEmail={() => setAuthModal('login')}
          onClose={() => setAuthModal(null)}
        />
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-[#303030] text-white text-sm font-medium">
          {toast}
        </div>
      )}
    </div>
  );
}`,
  },
  {
    path: 'src/main.js',
    layer: 'App Entry',
    title: 'src/main.js (React 19 Entry Point)',
    description: 'Mounts App.js into #root and loads global Tailwind styles.',
    language: 'javascript',
    code: `import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.js';
import './index.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);`,
  },
  {
    path: 'README.md',
    layer: 'VS Code & Config',
    title: 'README.md (Run in Visual Studio Code)',
    description: 'Exact setup, npm install, npm start, and npm run build commands.',
    language: 'markdown',
    code: `# Fresh Fruit Pro (Pure JavaScript + Firebase)

## Run in Visual Studio Code
1. Unzip and open the folder in **Visual Studio Code** (\`File → Open Folder...\`).
2. Copy \`.env.example\` to \`.env\` (or use the pre-configured \`.env\`).
3. Open the VS Code Integrated Terminal (\`Ctrl + \\\`\`) and run:
   \`\`\`bash
   npm install
   npm start
   \`\`\`
4. Build for production:
   \`\`\`bash
   npm run build
   \`\`\``,
  },
  {
    path: 'firestore.rules',
    layer: 'VS Code & Config',
    title: 'firestore.rules (Deployed Firestore Security Rules)',
    description:
      'Production-hardened Firestore security rules enforcing owner/admin RBAC, schema validation, and verified-user writes.',
    language: 'rules',
    code: `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Global Safety Net (Default Deny)
    match /{document=**} {
      allow read, write: if false;
    }

    // --- Shared Hardened Primitives ---
    function isSignedIn() {
      return request.auth != null;
    }

    function isVerifiedUser() {
      return isSignedIn() && (
        request.auth.token.email_verified == true ||
        request.auth.token.phone_number != null
      );
    }

    function isValidId(id) {
      return id is string && id.size() >= 1 && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\\\-]+$');
    }

    function incoming() {
      return request.resource.data;
    }

    function existing() {
      return resource.data;
    }

    function isOwner(uid) {
      return isSignedIn() && request.auth.uid == uid;
    }

    function isAdmin() {
      return isSignedIn() && (
        exists(/databases/$(database)/documents/admins/$(request.auth.uid)) ||
        (request.auth.token.email == 'amankr970874@gmail.com' && request.auth.token.email_verified == true)
      );
    }

    // --- Validation Blueprints ---
    function isValidUser(data, uid) {
      return data.keys().hasAll(['uid', 'name', 'provider', 'createdAt', 'lastLogin'])
        && data.keys().hasOnly(['uid', 'name', 'email', 'phoneNumber', 'photoUrl', 'provider', 'fcmToken', 'createdAt', 'lastLogin', 'updatedAt'])
        && data.uid is string && data.uid == uid && data.uid.size() <= 128
        && data.name is string && data.name.size() >= 1 && data.name.size() <= 120
        && (!('email' in data) || (data.email is string && data.email.size() <= 200))
        && (!('phoneNumber' in data) || (data.phoneNumber is string && data.phoneNumber.size() <= 32))
        && (!('photoUrl' in data) || (data.photoUrl is string && data.photoUrl.size() <= 1000))
        && data.provider is string && data.provider in ['phone', 'google', 'password']
        && (!('fcmToken' in data) || (data.fcmToken is string && data.fcmToken.size() <= 512))
        && data.createdAt is timestamp
        && data.lastLogin is timestamp
        && (!('updatedAt' in data) || data.updatedAt is timestamp);
    }

    function isValidAdmin(data, adminId) {
      return data.keys().hasAll(['uid', 'email', 'active', 'createdAt'])
        && data.keys().hasOnly(['uid', 'email', 'active', 'createdAt'])
        && data.uid is string && data.uid == adminId && data.uid.size() <= 128
        && data.email is string && data.email.size() >= 3 && data.email.size() <= 200
        && data.active is bool
        && data.createdAt is timestamp;
    }

    function isValidCategory(data, categoryId) {
      return data.keys().hasAll(['id', 'name', 'sortOrder', 'active'])
        && data.keys().hasOnly(['id', 'name', 'imageUrl', 'sortOrder', 'active'])
        && data.id is string && data.id == categoryId && data.id.size() <= 128
        && data.name is string && data.name.size() >= 1 && data.name.size() <= 80
        && (!('imageUrl' in data) || (data.imageUrl is string && data.imageUrl.size() <= 1000))
        && data.sortOrder is int && data.sortOrder >= 0 && data.sortOrder <= 10000
        && data.active is bool;
    }

    function isValidProduct(data, productId) {
      return data.keys().hasAll(['id', 'name', 'category', 'pricePerKg', 'stockKg', 'imageUrl', 'updatedAt'])
        && data.keys().hasOnly([
          'id', 'name', 'category', 'pricePerKg', 'originalPricePerKg',
          'stockKg', 'imageUrl', 'origin', 'harvestNote', 'nutritionHighlight',
          'description', 'isFeatured', 'isOffer', 'offerLabel', 'rating',
          'reviewCount', 'updatedAt'
        ])
        && data.id is string && data.id == productId && data.id.size() <= 128
        && data.name is string && data.name.size() >= 1 && data.name.size() <= 140
        && data.category is string && data.category.size() >= 1 && data.category.size() <= 80
        && data.pricePerKg is number && data.pricePerKg > 0 && data.pricePerKg <= 100000
        && (!('originalPricePerKg' in data) || (data.originalPricePerKg is number && data.originalPricePerKg >= 0 && data.originalPricePerKg <= 100000))
        && data.stockKg is number && data.stockKg >= 0 && data.stockKg <= 100000
        && data.imageUrl is string && data.imageUrl.size() <= 1000
        && (!('origin' in data) || (data.origin is string && data.origin.size() <= 120))
        && (!('harvestNote' in data) || (data.harvestNote is string && data.harvestNote.size() <= 120))
        && (!('nutritionHighlight' in data) || (data.nutritionHighlight is string && data.nutritionHighlight.size() <= 240))
        && (!('description' in data) || (data.description is string && data.description.size() <= 2000))
        && (!('isFeatured' in data) || data.isFeatured is bool)
        && (!('isOffer' in data) || data.isOffer is bool)
        && (!('offerLabel' in data) || (data.offerLabel is string && data.offerLabel.size() <= 40))
        && (!('rating' in data) || (data.rating is number && data.rating >= 0 && data.rating <= 5))
        && (!('reviewCount' in data) || (data.reviewCount is int && data.reviewCount >= 0))
        && data.updatedAt is timestamp;
    }

    function isValidCartItem(data, uid, itemId) {
      return data.keys().hasAll(['userId', 'productId', 'name', 'pricePerKg', 'quantityKg', 'updatedAt'])
        && data.keys().hasOnly(['userId', 'productId', 'name', 'imageUrl', 'pricePerKg', 'quantityKg', 'updatedAt'])
        && data.userId is string && data.userId == uid && data.userId.size() <= 128
        && data.productId is string && data.productId == itemId && data.productId.size() <= 128
        && data.name is string && data.name.size() >= 1 && data.name.size() <= 140
        && (!('imageUrl' in data) || (data.imageUrl is string && data.imageUrl.size() <= 1000))
        && data.pricePerKg is number && data.pricePerKg > 0 && data.pricePerKg <= 100000
        && data.quantityKg is number && data.quantityKg > 0 && data.quantityKg <= 500
        && data.updatedAt is timestamp;
    }

    function isValidAddress(data, addressId) {
      return data.keys().hasAll(['id', 'userId', 'label', 'recipientName', 'phone', 'street', 'city', 'postalCode', 'isDefault', 'updatedAt'])
        && data.keys().hasOnly(['id', 'userId', 'label', 'recipientName', 'phone', 'street', 'city', 'postalCode', 'isDefault', 'updatedAt'])
        && data.id is string && data.id == addressId && data.id.size() <= 128
        && data.userId is string && data.userId.size() >= 1 && data.userId.size() <= 128
        && data.label in ['Home', 'Work', 'Other']
        && data.recipientName is string && data.recipientName.size() >= 1 && data.recipientName.size() <= 120
        && data.phone is string && data.phone.size() >= 6 && data.phone.size() <= 32
        && data.street is string && data.street.size() >= 1 && data.street.size() <= 240
        && data.city is string && data.city.size() >= 1 && data.city.size() <= 120
        && data.postalCode is string && data.postalCode.size() >= 3 && data.postalCode.size() <= 20
        && data.isDefault is bool
        && data.updatedAt is timestamp;
    }

    function isValidOrder(data, orderId) {
      return data.keys().hasAll(['id', 'userId', 'customerName', 'customerPhone', 'address', 'items', 'subtotal', 'deliveryFee', 'discount', 'total', 'status', 'paymentMethod', 'createdAt', 'updatedAt'])
        && data.keys().hasOnly(['id', 'userId', 'customerName', 'customerPhone', 'customerEmail', 'address', 'items', 'subtotal', 'deliveryFee', 'discount', 'total', 'status', 'paymentMethod', 'estimatedDelivery', 'createdAt', 'updatedAt'])
        && data.id is string && data.id == orderId && data.id.size() <= 128
        && data.userId is string && data.userId.size() >= 1 && data.userId.size() <= 128
        && data.customerName is string && data.customerName.size() >= 1 && data.customerName.size() <= 120
        && data.customerPhone is string && data.customerPhone.size() >= 6 && data.customerPhone.size() <= 32
        && (!('customerEmail' in data) || (data.customerEmail is string && data.customerEmail.size() <= 200))
        && data.address is map
        && data.items is list && data.items.size() >= 1 && data.items.size() <= 50
        && data.items[0] is map
        && data.subtotal is number && data.subtotal >= 0
        && data.deliveryFee is number && data.deliveryFee >= 0
        && data.discount is number && data.discount >= 0
        && data.total is number && data.total > 0
        && data.status in ['Placed', 'Packing', 'Out for Delivery', 'Delivered', 'Cancelled']
        && data.paymentMethod in ['Card / UPI', 'Cash on Delivery']
        && (!('estimatedDelivery' in data) || (data.estimatedDelivery is string && data.estimatedDelivery.size() <= 120))
        && data.createdAt is timestamp
        && data.updatedAt is timestamp;
    }

    function isValidReview(data, reviewId) {
      return data.keys().hasAll(['id', 'productId', 'userId', 'authorName', 'rating', 'createdAt'])
        && data.keys().hasOnly(['id', 'productId', 'userId', 'authorName', 'rating', 'comment', 'createdAt'])
        && data.id is string && data.id == reviewId && data.id.size() <= 128
        && data.productId is string && data.productId.size() >= 1 && data.productId.size() <= 128
        && data.userId is string && data.userId.size() >= 1 && data.userId.size() <= 128
        && data.authorName is string && data.authorName.size() >= 1 && data.authorName.size() <= 120
        && data.rating is int && data.rating >= 1 && data.rating <= 5
        && (!('comment' in data) || (data.comment is string && data.comment.size() <= 1000))
        && data.createdAt is timestamp;
    }

    function isValidBanner(data, bannerId) {
      return data.keys().hasAll(['id', 'title', 'imageUrl', 'active', 'sortOrder'])
        && data.keys().hasOnly(['id', 'title', 'subtitle', 'imageUrl', 'promoCode', 'active', 'sortOrder'])
        && data.id is string && data.id == bannerId && data.id.size() <= 128
        && data.title is string && data.title.size() >= 1 && data.title.size() <= 140
        && (!('subtitle' in data) || (data.subtitle is string && data.subtitle.size() <= 240))
        && data.imageUrl is string && data.imageUrl.size() <= 1000
        && (!('promoCode' in data) || (data.promoCode is string && data.promoCode.size() <= 32))
        && data.active is bool
        && data.sortOrder is int && data.sortOrder >= 0 && data.sortOrder <= 10000;
    }

    // --- Collection Rules ---

    // 1. Users (PII isolated to owner or admin)
    match /users/{userId} {
      allow get: if isValidId(userId) && (isOwner(userId) || isAdmin());
      allow list: if isAdmin();
      allow create: if isValidId(userId)
        && isVerifiedUser()
        && isOwner(userId)
        && isValidUser(incoming(), userId)
        && incoming().createdAt == request.time
        && incoming().lastLogin == request.time;
      allow update: if isValidId(userId)
        && isVerifiedUser()
        && isValidUser(incoming(), userId)
        && incoming().uid == existing().uid
        && incoming().createdAt == existing().createdAt
        && (incoming().lastLogin == request.time || incoming().lastLogin == existing().lastLogin)
        && (
          isAdmin() ||
          (isOwner(userId) && incoming().diff(existing()).affectedKeys().hasOnly(['name', 'email', 'phoneNumber', 'photoUrl', 'provider', 'fcmToken', 'lastLogin', 'updatedAt']))
        );
      allow delete: if false;
    }

    // 2. Admins (Role registry)
    match /admins/{adminId} {
      allow get: if isValidId(adminId) && (isOwner(adminId) || isAdmin());
      allow list: if isAdmin();
      allow create, update: if isValidId(adminId)
        && isAdmin()
        && isValidAdmin(incoming(), adminId)
        && incoming().createdAt == request.time;
      allow delete: if isValidId(adminId) && isAdmin();
    }

    // 3. Categories (Public read, Admin write)
    match /categories/{categoryId} {
      allow get: if isValidId(categoryId);
      allow list: if true;
      allow create, update: if isValidId(categoryId)
        && isAdmin()
        && isValidCategory(incoming(), categoryId);
      allow delete: if isValidId(categoryId) && isAdmin();
    }

    // 4. Products (Public read, Admin write + atomic stock decrement on order)
    match /products/{productId} {
      allow get: if isValidId(productId);
      allow list: if true;
      allow create: if isValidId(productId)
        && isAdmin()
        && isValidProduct(incoming(), productId)
        && incoming().updatedAt == request.time;
      allow update: if isValidId(productId)
        && isValidProduct(incoming(), productId)
        && incoming().id == existing().id
        && incoming().updatedAt == request.time
        && (
          isAdmin() ||
          (
            isVerifiedUser()
            && incoming().diff(existing()).affectedKeys().hasOnly(['stockKg', 'updatedAt'])
            && incoming().stockKg <= existing().stockKg
          )
        );
      allow delete: if isValidId(productId) && isAdmin();
    }

    // 5. Cart (Per-user subcollection)
    match /cart/{userId}/items/{itemId} {
      allow get: if isValidId(userId) && isValidId(itemId) && isOwner(userId);
      allow list: if isValidId(userId) && isOwner(userId);
      allow create, update: if isValidId(userId)
        && isValidId(itemId)
        && isVerifiedUser()
        && isOwner(userId)
        && isValidCartItem(incoming(), userId, itemId)
        && incoming().updatedAt == request.time;
      allow delete: if isValidId(userId) && isValidId(itemId) && isOwner(userId);
    }

    // 6. Addresses (Owner-only PII)
    match /addresses/{addressId} {
      allow get: if isValidId(addressId) && (existing().userId == request.auth.uid || isAdmin());
      allow list: if isSignedIn() && (resource.data.userId == request.auth.uid || isAdmin());
      allow create: if isValidId(addressId)
        && isVerifiedUser()
        && isValidAddress(incoming(), addressId)
        && incoming().userId == request.auth.uid
        && incoming().updatedAt == request.time;
      allow update: if isValidId(addressId)
        && isVerifiedUser()
        && isValidAddress(incoming(), addressId)
        && incoming().userId == existing().userId
        && incoming().updatedAt == request.time
        && (
          isAdmin() ||
          (existing().userId == request.auth.uid && incoming().diff(existing()).affectedKeys().hasOnly(['label', 'recipientName', 'phone', 'street', 'city', 'postalCode', 'isDefault', 'updatedAt']))
        );
      allow delete: if isValidId(addressId) && isSignedIn() && (existing().userId == request.auth.uid || isAdmin());
    }

    // 7. Orders (Owner create/read, Admin status transitions, terminal lock)
    match /orders/{orderId} {
      allow get: if isValidId(orderId) && isSignedIn() && (existing().userId == request.auth.uid || isAdmin());
      allow list: if isSignedIn() && (resource.data.userId == request.auth.uid || isAdmin());
      allow create: if isValidId(orderId)
        && isVerifiedUser()
        && isValidOrder(incoming(), orderId)
        && incoming().userId == request.auth.uid
        && incoming().status == 'Placed'
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;
      allow update: if isValidId(orderId)
        && isVerifiedUser()
        && isValidOrder(incoming(), orderId)
        && incoming().id == existing().id
        && incoming().userId == existing().userId
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && (
          isAdmin() ||
          (
            existing().userId == request.auth.uid
            && existing().status == 'Placed'
            && incoming().status == 'Cancelled'
            && incoming().diff(existing()).affectedKeys().hasOnly(['status', 'updatedAt'])
          )
        );
      allow delete: if false;
    }

    // 8. Reviews (Public read, verified author create/delete)
    match /reviews/{reviewId} {
      allow get: if isValidId(reviewId);
      allow list: if true;
      allow create: if isValidId(reviewId)
        && isVerifiedUser()
        && isValidReview(incoming(), reviewId)
        && incoming().userId == request.auth.uid
        && exists(/databases/$(database)/documents/products/$(incoming().productId))
        && incoming().createdAt == request.time;
      allow update: if false;
      allow delete: if isValidId(reviewId) && isSignedIn() && (existing().userId == request.auth.uid || isAdmin());
    }

    // 9. Banners (Public read, Admin write)
    match /banners/{bannerId} {
      allow get: if isValidId(bannerId);
      allow list: if true;
      allow create, update: if isValidId(bannerId)
        && isAdmin()
        && isValidBanner(incoming(), bannerId);
      allow delete: if isValidId(bannerId) && isAdmin();
    }
  }
}`,
  },
  {
    path: 'firebase-blueprint.json',
    layer: 'VS Code & Config',
    title: 'firebase-blueprint.json (Firestore Data Schema)',
    description:
      'Complete JSON schema blueprint covering users, admins, categories, products, cart, addresses, orders, reviews, and banners.',
    language: 'json',
    code: `{
  "entities": {
    "User": {
      "title": "User",
      "description": "Authenticated customer profile stored at /users/{userId}",
      "type": "object",
      "properties": {
        "uid": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[a-zA-Z0-9_\\\\-]+$" },
        "name": { "type": "string", "minLength": 1, "maxLength": 120 },
        "email": { "type": "string", "format": "email", "maxLength": 200 },
        "phoneNumber": { "type": "string", "maxLength": 32 },
        "photoUrl": { "type": "string", "maxLength": 1000 },
        "provider": { "type": "string", "enum": ["phone", "google", "password"] },
        "fcmToken": { "type": "string", "maxLength": 512 },
        "createdAt": { "type": "string", "format": "date-time" },
        "lastLogin": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["uid", "name", "provider", "createdAt", "lastLogin"]
    },
    "Admin": {
      "title": "Admin",
      "description": "Role-based admin marker document at /admins/{userId}",
      "type": "object",
      "properties": {
        "uid": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[a-zA-Z0-9_\\\\-]+$" },
        "email": { "type": "string", "format": "email", "maxLength": 200 },
        "active": { "type": "boolean" },
        "createdAt": { "type": "string", "format": "date-time" }
      },
      "required": ["uid", "email", "active", "createdAt"]
    },
    "Category": {
      "title": "Category",
      "description": "Fruit category catalog document at /categories/{categoryId}",
      "type": "object",
      "properties": {
        "id": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[a-zA-Z0-9_\\\\-]+$" },
        "name": { "type": "string", "minLength": 1, "maxLength": 80 },
        "imageUrl": { "type": "string", "maxLength": 1000 },
        "sortOrder": { "type": "integer" },
        "active": { "type": "boolean" }
      },
      "required": ["id", "name", "sortOrder", "active"]
    },
    "Product": {
      "title": "Product",
      "description": "Fruit product document at /products/{productId}",
      "type": "object",
      "properties": {
        "id": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[a-zA-Z0-9_\\\\-]+$" },
        "name": { "type": "string", "minLength": 1, "maxLength": 140 },
        "category": { "type": "string", "minLength": 1, "maxLength": 80 },
        "pricePerKg": { "type": "number" },
        "originalPricePerKg": { "type": "number" },
        "stockKg": { "type": "number" },
        "imageUrl": { "type": "string", "maxLength": 1000 },
        "origin": { "type": "string", "maxLength": 120 },
        "harvestNote": { "type": "string", "maxLength": 120 },
        "nutritionHighlight": { "type": "string", "maxLength": 240 },
        "description": { "type": "string", "maxLength": 2000 },
        "isFeatured": { "type": "boolean" },
        "isOffer": { "type": "boolean" },
        "offerLabel": { "type": "string", "maxLength": 40 },
        "rating": { "type": "number" },
        "reviewCount": { "type": "integer" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["id", "name", "category", "pricePerKg", "stockKg", "imageUrl", "updatedAt"]
    },
    "CartItem": {
      "title": "CartItem",
      "description": "User cart line item stored at /cart/{userId}/items/{productId}",
      "type": "object",
      "properties": {
        "userId": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[a-zA-Z0-9_\\\\-]+$" },
        "productId": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[a-zA-Z0-9_\\\\-]+$" },
        "name": { "type": "string", "minLength": 1, "maxLength": 140 },
        "imageUrl": { "type": "string", "maxLength": 1000 },
        "pricePerKg": { "type": "number" },
        "quantityKg": { "type": "number" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["userId", "productId", "name", "pricePerKg", "quantityKg", "updatedAt"]
    },
    "Address": {
      "title": "Address",
      "description": "Saved user delivery address stored at /addresses/{addressId}",
      "type": "object",
      "properties": {
        "id": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[a-zA-Z0-9_\\\\-]+$" },
        "userId": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[a-zA-Z0-9_\\\\-]+$" },
        "label": { "type": "string", "enum": ["Home", "Work", "Other"] },
        "recipientName": { "type": "string", "minLength": 1, "maxLength": 120 },
        "phone": { "type": "string", "minLength": 6, "maxLength": 32 },
        "street": { "type": "string", "minLength": 1, "maxLength": 240 },
        "city": { "type": "string", "minLength": 1, "maxLength": 120 },
        "postalCode": { "type": "string", "minLength": 3, "maxLength": 20 },
        "isDefault": { "type": "boolean" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["id", "userId", "label", "recipientName", "phone", "street", "city", "postalCode", "isDefault", "updatedAt"]
    },
    "Order": {
      "title": "Order",
      "description": "Customer order stored at /orders/{orderId}",
      "type": "object",
      "properties": {
        "id": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[a-zA-Z0-9_\\\\-]+$" },
        "userId": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[a-zA-Z0-9_\\\\-]+$" },
        "customerName": { "type": "string", "minLength": 1, "maxLength": 120 },
        "customerPhone": { "type": "string", "minLength": 6, "maxLength": 32 },
        "customerEmail": { "type": "string", "maxLength": 200 },
        "subtotal": { "type": "number" },
        "deliveryFee": { "type": "number" },
        "discount": { "type": "number" },
        "total": { "type": "number" },
        "status": { "type": "string", "enum": ["Placed", "Packing", "Out for Delivery", "Delivered", "Cancelled"] },
        "paymentMethod": { "type": "string", "enum": ["Card / UPI", "Cash on Delivery"] },
        "estimatedDelivery": { "type": "string", "maxLength": 120 },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["id", "userId", "customerName", "customerPhone", "subtotal", "deliveryFee", "discount", "total", "status", "paymentMethod", "createdAt", "updatedAt"]
    },
    "Review": {
      "title": "Review",
      "description": "Verified product review stored at /reviews/{reviewId}",
      "type": "object",
      "properties": {
        "id": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[a-zA-Z0-9_\\\\-]+$" },
        "productId": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[a-zA-Z0-9_\\\\-]+$" },
        "userId": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[a-zA-Z0-9_\\\\-]+$" },
        "authorName": { "type": "string", "minLength": 1, "maxLength": 120 },
        "rating": { "type": "integer" },
        "comment": { "type": "string", "maxLength": 1000 },
        "createdAt": { "type": "string", "format": "date-time" }
      },
      "required": ["id", "productId", "userId", "authorName", "rating", "createdAt"]
    },
    "Banner": {
      "title": "Banner",
      "description": "Promotional banner stored at /banners/{bannerId}",
      "type": "object",
      "properties": {
        "id": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[a-zA-Z0-9_\\\\-]+$" },
        "title": { "type": "string", "minLength": 1, "maxLength": 140 },
        "subtitle": { "type": "string", "maxLength": 240 },
        "imageUrl": { "type": "string", "maxLength": 1000 },
        "promoCode": { "type": "string", "maxLength": 32 },
        "active": { "type": "boolean" },
        "sortOrder": { "type": "integer" }
      },
      "required": ["id", "title", "imageUrl", "active", "sortOrder"]
    }
  },
  "firestore": {
    "/users/{userId}": {
      "schema": { "$ref": "#/entities/User" },
      "description": "Private user profiles and FCM tokens"
    },
    "/admins/{adminId}": {
      "schema": { "$ref": "#/entities/Admin" },
      "description": "Role-based admin registry checked by Firestore rules"
    },
    "/categories/{categoryId}": {
      "schema": { "$ref": "#/entities/Category" },
      "description": "Public fruit category catalog"
    },
    "/products/{productId}": {
      "schema": { "$ref": "#/entities/Product" },
      "description": "Public fruit inventory catalog"
    },
    "/cart/{userId}/items/{itemId}": {
      "schema": { "$ref": "#/entities/CartItem" },
      "description": "Per-user cart items persisted in Firestore"
    },
    "/addresses/{addressId}": {
      "schema": { "$ref": "#/entities/Address" },
      "description": "User-owned saved delivery addresses"
    },
    "/orders/{orderId}": {
      "schema": { "$ref": "#/entities/Order" },
      "description": "Customer orders and real-time delivery status"
    },
    "/reviews/{reviewId}": {
      "schema": { "$ref": "#/entities/Review" },
      "description": "Product reviews by authenticated buyers"
    },
    "/banners/{bannerId}": {
      "schema": { "$ref": "#/entities/Banner" },
      "description": "Seasonal promotional orchard banners"
    }
  }
}`,
  },
];
