import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from './firebaseConfig.js';

export function subscribeProducts(onData) {
  const q = query(collection(db, 'products'), orderBy('name'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'products'),
  );
}

export async function fetchProductById(productId) {
  try {
    const snap = await getDoc(doc(db, 'products', productId));
    return snap.exists() ? { ...snap.data(), id: snap.id } : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `products/${productId}`);
  }
}

export function subscribeCategories(onData) {
  const q = query(
    collection(db, 'categories'),
    where('active', '==', true),
    orderBy('sortOrder'),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ ...d.data(), id: d.id })));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'categories'),
  );
}

export function subscribeUserProfile(uid, onData) {
  if (!uid) return () => undefined;
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      onData(snap.exists() ? { ...snap.data(), uid: snap.id } : null);
    },
    (error) => handleFirestoreError(error, OperationType.GET, `users/${uid}`),
  );
}

export async function updateUserProfileDoc(uid, updates) {
  if (!uid) return;
  const userRef = doc(db, 'users', uid);
  const sanitized = {};
  if (typeof updates.name === 'string' && updates.name.trim()) {
    sanitized.name = updates.name.trim().slice(0, 120);
  }
  if (typeof updates.email === 'string') {
    sanitized.email = updates.email.trim().slice(0, 200);
  }
  if (typeof updates.phoneNumber === 'string') {
    sanitized.phoneNumber = updates.phoneNumber.trim().slice(0, 32);
  }
  if (typeof updates.photoUrl === 'string') {
    sanitized.photoUrl = updates.photoUrl.trim().slice(0, 1000);
  }
  sanitized.updatedAt = serverTimestamp();

  try {
    await updateDoc(userRef, sanitized);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export function subscribeCart(uid, onData) {
  if (!uid) return () => undefined;
  const itemsRef = collection(db, 'cart', uid, 'items');
  return onSnapshot(
    itemsRef,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ ...d.data(), productId: d.id })));
    },
    (error) =>
      handleFirestoreError(error, OperationType.LIST, `cart/${uid}/items`),
  );
}

export async function upsertCartItemDoc(uid, product, quantityKg) {
  if (!uid || !product?.id) return;
  const itemRef = doc(db, 'cart', uid, 'items', product.id);
  try {
    if (quantityKg <= 0) {
      await deleteDoc(itemRef);
      return;
    }
    await setDoc(itemRef, {
      userId: uid,
      productId: product.id,
      name: String(product.name).slice(0, 140),
      imageUrl: String(product.imageUrl || '').slice(0, 1000),
      pricePerKg: Number(product.pricePerKg),
      quantityKg: Number(quantityKg),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `cart/${uid}/items/${product.id}`,
    );
  }
}

export async function removeCartItemDoc(uid, productId) {
  if (!uid || !productId) return;
  try {
    await deleteDoc(doc(db, 'cart', uid, 'items', productId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `cart/${uid}/items/${productId}`,
    );
  }
}

export function subscribeAddresses(uid, onData) {
  if (!uid) return () => undefined;
  const q = query(collection(db, 'addresses'), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ ...d.data(), id: d.id })));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'addresses'),
  );
}

export async function saveAddressDoc(uid, address) {
  if (!uid) return null;
  const addrId = address.id || `addr-${Date.now()}`;
  const ref = doc(db, 'addresses', addrId);
  try {
    const payload = {
      id: addrId,
      userId: uid,
      label: ['Home', 'Work', 'Other'].includes(address.label)
        ? address.label
        : 'Home',
      recipientName: String(address.recipientName || 'Customer').slice(0, 120),
      phone: String(address.phone || '+919820451230').slice(0, 32),
      street: String(address.street || '').slice(0, 240),
      city: String(address.city || '').slice(0, 120),
      postalCode: String(address.postalCode || '560038').slice(0, 20),
      isDefault: Boolean(address.isDefault),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `addresses/${addrId}`);
  }
}

export async function deleteAddressDoc(addressId) {
  if (!addressId) return;
  try {
    await deleteDoc(doc(db, 'addresses', addressId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `addresses/${addressId}`,
    );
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
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ ...d.data(), id: d.id })));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'orders'),
  );
}

export async function placeAtomicOrder({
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
  const activeUid = uid || auth.currentUser?.uid;
  if (!activeUid) {
    throw new Error('Authentication required to place an order.');
  }
  const orderId = `FF-${Math.floor(2100 + Math.random() * 7800)}`;
  const orderRef = doc(db, 'orders', orderId);

  try {
    await runTransaction(db, async (tx) => {
      // Phase 1: Execute ALL reads before any writes (Firestore transaction requirement)
      const productReads = [];
      for (const item of items) {
        const productRef = doc(db, 'products', item.productId);
        const productSnap = await tx.get(productRef);
        productReads.push({ item, productRef, productSnap });
      }

      // Phase 2: Validate stock and execute writes
      for (const { item, productRef, productSnap } of productReads) {
        if (productSnap.exists()) {
          const currentStock = Number(productSnap.data().stockKg || 0);
          if (currentStock < item.quantityKg) {
            throw new Error(`Insufficient stock for ${item.name}`);
          }
          tx.update(productRef, {
            stockKg: Number((currentStock - item.quantityKg).toFixed(1)),
            updatedAt: serverTimestamp(),
          });
        }
      }

      tx.set(orderRef, {
        id: orderId,
        userId: activeUid,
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
        tx.delete(doc(db, 'cart', activeUid, 'items', item.productId));
      }
    });
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
  }
}
