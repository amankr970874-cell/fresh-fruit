import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging';
import app, { db, VAPID_KEY } from './firebaseConfig.js';

let messagingInstance = null;

async function getMessagingSafe() {
  if (typeof window === 'undefined') return null;
  try {
    const supported = await isSupported();
    if (!supported) return null;
    if (!messagingInstance) {
      messagingInstance = getMessaging(app);
    }
    return messagingInstance;
  } catch {
    return null;
  }
}

export async function requestNotificationPermissionAndToken(uid) {
  if (typeof Notification === 'undefined') return null;
  const messaging = await getMessagingSafe();
  if (!messaging) return null;

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return null;

  try {
    const options = VAPID_KEY ? { vapidKey: VAPID_KEY } : undefined;
    const token = await getToken(messaging, options);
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

export async function subscribeForegroundNotifications(onPayload) {
  const messaging = await getMessagingSafe();
  if (!messaging) return () => undefined;
  return onMessage(messaging, (payload) => {
    if (typeof onPayload === 'function') {
      onPayload(payload);
    }
  });
}
