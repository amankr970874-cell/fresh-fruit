import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { storage } from './firebaseConfig.js';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function validateImageFile(file) {
  if (!file) {
    throw new Error('Please choose an image file first.');
  }
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new Error('Only JPG, PNG, and WebP images are supported.');
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('Image file size must be 5 MB or smaller.');
  }
}

export function uploadImageFile(storagePath, file, onProgress) {
  validateImageFile(file);
  const storageRef = ref(storage, storagePath);
  const uploadTask = uploadBytesResumable(storageRef, file, {
    contentType: file.type,
  });

  return new Promise((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (typeof onProgress === 'function' && snapshot.totalBytes > 0) {
          const pct = Math.round(
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100,
          );
          onProgress(pct);
        }
      },
      (error) => reject(error),
      async () => {
        try {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(url);
        } catch (error) {
          reject(error);
        }
      },
    );
  });
}

export function uploadProductImage(productId, file, onProgress) {
  const safeId = productId || `fruit-${Date.now()}`;
  return uploadImageFile(`products/${safeId}.jpg`, file, onProgress);
}

export function uploadUserAvatar(uid, file, onProgress) {
  if (!uid) {
    return Promise.reject(new Error('Sign in required to upload avatar.'));
  }
  return uploadImageFile(`users/${uid}/profile.jpg`, file, onProgress);
}

export async function deleteStorageFile(storagePath) {
  const storageRef = ref(storage, storagePath);
  await deleteObject(storageRef);
}
