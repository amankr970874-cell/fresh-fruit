import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_USER_PROFILE,
} from '../data/initialData';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from '../services/firebaseConfig.js';
import {
  logoutUser,
  subscribeToAuthState,
  upsertUserDocument,
} from '../services/authService.js';
import {
  deleteAddressDoc,
  placeAtomicOrder,
  removeCartItemDoc,
  saveAddressDoc,
  subscribeAddresses,
  subscribeCart,
  subscribeProducts,
  subscribeUserOrders,
  updateUserProfileDoc,
  upsertCartItemDoc,
} from '../services/firestoreService.js';
import { subscribeForegroundNotifications } from '../services/notificationService.js';
import {
  AppView,
  CartItem,
  DeliveryAddress,
  FruitProduct,
  Order,
  OrderStatus,
  UserProfile,
} from '../types/freshfruit';

interface ToastMessage {
  id: number;
  text: string;
}

interface FreshFruitContextValue {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  products: FruitProduct[];
  cart: CartItem[];
  orders: Order[];
  user: UserProfile;
  promoCode: string;
  setPromoCode: (code: string) => void;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isAuthOpen: boolean;
  setIsAuthOpen: (open: boolean) => void;
  toast: ToastMessage | null;
  showToast: (text: string) => void;

  // Cart Actions
  addToCart: (productId: string, quantityKg: number) => void;
  updateCartQuantity: (productId: string, quantityKg: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartTotals: {
    subtotal: number;
    discount: number;
    deliveryFee: number;
    total: number;
    itemCount: number;
    totalKg: number;
  };

  // Order Actions
  placeOrder: (
    addressId: string,
    paymentMethod: 'Card / UPI' | 'Cash on Delivery',
  ) => Order | null;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;

  // Auth & Profile Actions
  loginWithOtp: (phone: string, name?: string) => void;
  loginWithEmail: (
    email: string,
    role?: 'customer' | 'admin',
    name?: string,
  ) => void;
  applyFirebaseSession: (profileData: {
    uid: string;
    name?: string;
    email?: string;
    phone?: string;
    authMethod?: 'otp' | 'email';
    role?: 'customer' | 'admin';
  }) => void;
  logout: () => void;
  updateProfile: (
    updates: Partial<
      Pick<UserProfile, 'name' | 'email' | 'phone' | 'notifications' | 'role'>
    >,
  ) => void;
  addAddress: (address: Omit<DeliveryAddress, 'id'>) => void;
  setDefaultAddress: (addressId: string) => void;
  deleteAddress: (addressId: string) => void;

  // Admin Product CRUD
  addProduct: (
    product: Omit<FruitProduct, 'id' | 'rating' | 'reviewCount'>,
  ) => void;
  updateProduct: (product: FruitProduct) => void;
  deleteProduct: (productId: string) => void;
}

const STORAGE_KEY = 'freshfruit_app_state_inr_v1';

const FreshFruitContext = createContext<FreshFruitContextValue | null>(null);

export const FreshFruitProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const loadPersisted = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignore invalid localStorage
    }
    return null;
  };

  const persisted = loadPersisted();

  const [activeView, setActiveView] = useState<AppView>('store');
  const [products, setProducts] = useState<FruitProduct[]>(
    persisted?.products ?? INITIAL_PRODUCTS,
  );
  const [cart, setCart] = useState<CartItem[]>(
    persisted?.cart ?? [
      { productId: 'fruit-mango-alphonso', quantityKg: 1.0 },
      { productId: 'fruit-strawberry-ruby', quantityKg: 0.5 },
    ],
  );
  const [orders, setOrders] = useState<Order[]>(
    persisted?.orders ?? INITIAL_ORDERS,
  );
  const [user, setUser] = useState<UserProfile>(
    persisted?.user ?? INITIAL_USER_PROFILE,
  );
  const [promoCode, setPromoCode] = useState<string>(
    persisted?.promoCode ?? '',
  );
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null,
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ products, cart, orders, user, promoCode }),
      );
    } catch {
      // Ignore quota errors
    }
  }, [products, cart, orders, user, promoCode]);

  const showToast = (text: string) => {
    const id = Date.now();
    setToast({ id, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  };

  // Real-time Firestore catalog listener (public read)
  useEffect(() => {
    const unsubscribe = subscribeProducts((remoteProducts: FruitProduct[]) => {
      if (remoteProducts.length > 0) {
        setProducts(remoteProducts);
      }
    });
    return () => unsubscribe();
  }, []);

  // Foreground FCM notifications listener
  useEffect(() => {
    let unsubFcm: (() => void) | undefined;
    subscribeForegroundNotifications((payload: any) => {
      const title = payload?.notification?.title || 'Fresh Fruit Pro';
      const body = payload?.notification?.body || '';
      showToast(body ? `${title}: ${body}` : title);
    }).then((unsub) => {
      unsubFcm = unsub;
    });
    return () => {
      if (unsubFcm) unsubFcm();
    };
  }, []);

  // Firebase Auth listener -> session persistence + users, cart, orders, addresses sync
  useEffect(() => {
    let unsubOrders: (() => void) | undefined;
    let unsubAddresses: (() => void) | undefined;
    let unsubCart: (() => void) | undefined;

    const unsubAuth = subscribeToAuthState((firebaseUser: any) => {
      if (unsubOrders) unsubOrders();
      if (unsubAddresses) unsubAddresses();
      if (unsubCart) unsubCart();

      if (!firebaseUser) return;

      const providerId = firebaseUser.providerData?.[0]?.providerId;
      const provider =
        providerId === 'google.com'
          ? 'google'
          : providerId === 'phone'
            ? 'phone'
            : 'password';

      upsertUserDocument(
        firebaseUser,
        provider,
        firebaseUser.displayName || 'FreshFruit Customer',
      )
        .then((profile) => {
          if (profile) {
            setUser((prev) => ({
              ...prev,
              uid: firebaseUser.uid,
              name: profile.name || prev.name,
              email: profile.email || prev.email,
              phone: profile.phoneNumber || prev.phone,
              isAuthenticated: true,
              authMethod: provider === 'phone' ? 'otp' : 'email',
            }));
          }
        })
        .catch(() => undefined);

      unsubOrders = subscribeUserOrders(firebaseUser.uid, (list: Order[]) => {
        if (list.length > 0) {
          setOrders(list);
        }
      });

      unsubAddresses = subscribeAddresses(
        firebaseUser.uid,
        (list: DeliveryAddress[]) => {
          if (list.length > 0) {
            setUser((prev) => ({ ...prev, addresses: list }));
          }
        },
      );

      unsubCart = subscribeCart(firebaseUser.uid, (items: any[]) => {
        if (items.length > 0) {
          setCart(
            items.map((item) => ({
              productId: item.productId,
              quantityKg: Number(item.quantityKg || 1),
            })),
          );
        }
      });
    });

    return () => {
      unsubAuth();
      if (unsubOrders) unsubOrders();
      if (unsubAddresses) unsubAddresses();
      if (unsubCart) unsubCart();
    };
  }, []);

  const isVerifiedFirebaseUser = () =>
    Boolean(
      auth.currentUser &&
        (auth.currentUser.emailVerified || auth.currentUser.phoneNumber),
    );

  const addToCart = (productId: string, quantityKg: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product || product.stockKg <= 0) {
      showToast('This fruit is currently out of stock.');
      return;
    }

    const existing = cart.find((item) => item.productId === productId);
    const nextQty = existing
      ? Math.min(
          product.stockKg,
          Number((existing.quantityKg + quantityKg).toFixed(1)),
        )
      : Math.min(product.stockKg, quantityKg);

    setCart((prev) => {
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantityKg: nextQty }
            : item,
        );
      }
      return [...prev, { productId, quantityKg: nextQty }];
    });

    if (isVerifiedFirebaseUser() && auth.currentUser) {
      upsertCartItemDoc(auth.currentUser.uid, product, nextQty).catch(
        () => undefined,
      );
    }
    showToast(`Added ${quantityKg} kg ${product.name} to basket`);
  };

  const updateCartQuantity = (productId: string, quantityKg: number) => {
    const product = products.find((p) => p.id === productId);
    if (quantityKg <= 0) {
      removeFromCart(productId);
      return;
    }
    const maxKg = product ? product.stockKg : 50;
    const clamped = Math.min(maxKg, Math.max(0.5, Number(quantityKg.toFixed(1))));
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantityKg: clamped } : item,
      ),
    );
    if (isVerifiedFirebaseUser() && auth.currentUser && product) {
      upsertCartItemDoc(auth.currentUser.uid, product, clamped).catch(
        () => undefined,
      );
    }
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    if (isVerifiedFirebaseUser() && auth.currentUser) {
      removeCartItemDoc(auth.currentUser.uid, productId).catch(() => undefined);
    }
  };

  const clearCart = () => setCart([]);

  const subtotal = cart.reduce((sum, item) => {
    const product = products.find((p) => p.id === item.productId);
    if (!product) return sum;
    return sum + product.pricePerKg * item.quantityKg;
  }, 0);

  const normalizedPromo = promoCode.trim().toUpperCase();
  const discountRate =
    normalizedPromo === 'FRESH15' && subtotal >= 350
      ? 0.15
      : normalizedPromo === 'CITRUS10'
        ? 0.1
        : 0;
  const discount = Number((subtotal * discountRate).toFixed(2));
  const deliveryFee = subtotal === 0 || subtotal >= 499 ? 0 : 29;
  const total = Number(Math.max(0, subtotal - discount + deliveryFee).toFixed(2));
  const totalKg = Number(
    cart.reduce((sum, item) => sum + item.quantityKg, 0).toFixed(1),
  );

  const placeOrder = (
    addressId: string,
    paymentMethod: 'Card / UPI' | 'Cash on Delivery',
  ): Order | null => {
    if (!user.isAuthenticated) {
      setIsAuthOpen(true);
      showToast('Please sign in to place your order.');
      return null;
    }
    if (cart.length === 0) return null;

    const selectedAddress =
      user.addresses.find((a) => a.id === addressId) ?? user.addresses[0];
    if (!selectedAddress) {
      showToast('Please add a delivery address first.');
      setActiveView('profile');
      setIsCartOpen(false);
      return null;
    }

    const orderItems = cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          productId: product.id,
          name: product.name,
          imageUrl: product.imageUrl,
          pricePerKg: product.pricePerKg,
          quantityKg: item.quantityKg,
          lineTotal: Number((product.pricePerKg * item.quantityKg).toFixed(2)),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    // Decrement stock
    setProducts((prev) =>
      prev.map((prod) => {
        const ordered = cart.find((c) => c.productId === prod.id);
        if (!ordered) return prod;
        return {
          ...prod,
          stockKg: Math.max(
            0,
            Number((prod.stockKg - ordered.quantityKg).toFixed(1)),
          ),
        };
      }),
    );

    const newOrder: Order = {
      id: `FF-${Math.floor(2100 + Math.random() * 7800)}`,
      createdAt: new Date().toISOString(),
      customerName: user.name,
      customerPhone: user.phone,
      customerEmail: user.email,
      address: selectedAddress,
      items: orderItems,
      subtotal: Number(subtotal.toFixed(2)),
      deliveryFee,
      discount,
      total,
      status: 'Placed',
      estimatedDelivery: 'Within 45 mins',
      paymentMethod,
    };

    setOrders((prev) => [newOrder, ...prev]);
    if (isVerifiedFirebaseUser() && auth.currentUser) {
      placeAtomicOrder({
        uid: auth.currentUser.uid,
        customerName: user.name,
        customerPhone: user.phone,
        customerEmail: user.email,
        address: selectedAddress,
        items: orderItems,
        subtotal: Number(subtotal.toFixed(2)),
        deliveryFee,
        discount,
        total,
        paymentMethod,
      }).catch(() => undefined);
    }
    clearCart();
    setIsCartOpen(false);
    setActiveView('orders');
    showToast(`Order ${newOrder.id} placed successfully`);
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId
          ? {
              ...ord,
              status,
              estimatedDelivery:
                status === 'Delivered'
                  ? 'Delivered today'
                  : status === 'Out for Delivery'
                    ? 'Arriving in 15 mins'
                    : status === 'Packing'
                      ? 'Packing at local hub'
                      : ord.estimatedDelivery,
            }
          : ord,
      ),
    );
    showToast(`Order ${orderId} updated to ${status}`);
  };

  const loginWithOtp = (phone: string, name?: string) => {
    setUser((prev) => ({
      ...prev,
      isAuthenticated: true,
      authMethod: 'otp',
      phone: phone.trim(),
      name: name?.trim() || prev.name || 'FreshFruit Member',
      role: 'customer',
    }));
    setIsAuthOpen(false);
    showToast('Signed in via Mobile OTP');
  };

  const loginWithEmail = (
    email: string,
    role: 'customer' | 'admin' = 'customer',
    name?: string,
  ) => {
    setUser((prev) => ({
      ...prev,
      isAuthenticated: true,
      authMethod: 'email',
      email: email.trim(),
      name: name?.trim() || (role === 'admin' ? 'Orchard Manager' : prev.name),
      role,
    }));
    setIsAuthOpen(false);
    showToast(
      role === 'admin'
        ? 'Signed in as Store Admin'
        : 'Signed in via Email',
    );
  };

  const applyFirebaseSession: FreshFruitContextValue['applyFirebaseSession'] = (
    profileData,
  ) => {
    setUser((prev) => ({
      ...prev,
      uid: profileData.uid || prev.uid,
      name: profileData.name || prev.name,
      email: profileData.email ?? prev.email,
      phone: profileData.phone ?? prev.phone,
      authMethod: profileData.authMethod || prev.authMethod,
      role: profileData.role || prev.role,
      isAuthenticated: true,
    }));
    setIsAuthOpen(false);
  };

  const logout = () => {
    logoutUser().catch(() => undefined);
    setUser((prev) => ({
      ...prev,
      isAuthenticated: false,
    }));
    showToast('Signed out of FreshFruit');
  };

  const updateProfile: FreshFruitContextValue['updateProfile'] = (updates) => {
    setUser((prev) => ({ ...prev, ...updates }));
    if (isVerifiedFirebaseUser() && auth.currentUser) {
      updateUserProfileDoc(auth.currentUser.uid, {
        name: updates.name,
        email: updates.email,
        phoneNumber: updates.phone,
      }).catch(() => undefined);
    }
    showToast('Profile saved');
  };

  const addAddress = (address: Omit<DeliveryAddress, 'id'>) => {
    const newAddr: DeliveryAddress = {
      ...address,
      id: `addr-${Date.now()}`,
    };
    setUser((prev) => {
      const existing = address.isDefault
        ? prev.addresses.map((a) => ({ ...a, isDefault: false }))
        : prev.addresses;
      return {
        ...prev,
        addresses: [newAddr, ...existing],
      };
    });
    if (isVerifiedFirebaseUser() && auth.currentUser) {
      saveAddressDoc(auth.currentUser.uid, newAddr).catch(() => undefined);
    }
    showToast('Delivery address saved');
  };

  const setDefaultAddress = (addressId: string) => {
    setUser((prev) => ({
      ...prev,
      addresses: prev.addresses.map((a) => ({
        ...a,
        isDefault: a.id === addressId,
      })),
    }));
    showToast('Default delivery address updated');
  };

  const deleteAddress = (addressId: string) => {
    setUser((prev) => ({
      ...prev,
      addresses: prev.addresses.filter((a) => a.id !== addressId),
    }));
    if (isVerifiedFirebaseUser()) {
      deleteAddressDoc(addressId).catch(() => undefined);
    }
    showToast('Address removed');
  };

  const addProduct: FreshFruitContextValue['addProduct'] = (product) => {
    const id = `fruit-${Date.now()}`;
    const newProduct: FruitProduct = {
      ...product,
      id,
      rating: 4.9,
      reviewCount: 1,
    };
    setProducts((prev) => [newProduct, ...prev]);
    if (auth.currentUser) {
      setDoc(doc(db, 'products', id), {
        ...newProduct,
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        handleFirestoreError(err, OperationType.CREATE, `products/${id}`),
      );
    }
    showToast(`Added ${newProduct.name} to catalog`);
  };

  const updateProduct = (updated: FruitProduct) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p)),
    );
    if (auth.currentUser) {
      updateDoc(doc(db, 'products', updated.id), {
        ...updated,
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `products/${updated.id}`,
        ),
      );
    }
    showToast(`Updated ${updated.name}`);
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((c) => c.productId !== productId));
    if (auth.currentUser) {
      deleteDoc(doc(db, 'products', productId)).catch((err) =>
        handleFirestoreError(
          err,
          OperationType.DELETE,
          `products/${productId}`,
        ),
      );
    }
    showToast('Fruit removed from catalog');
  };

  return (
    <FreshFruitContext.Provider
      value={{
        activeView,
        setActiveView,
        products,
        cart,
        orders,
        user,
        promoCode,
        setPromoCode,
        selectedProductId,
        setSelectedProductId,
        isCartOpen,
        setIsCartOpen,
        isAuthOpen,
        setIsAuthOpen,
        toast,
        showToast,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartTotals: {
          subtotal: Number(subtotal.toFixed(2)),
          discount,
          deliveryFee,
          total,
          itemCount: cart.length,
          totalKg,
        },
        placeOrder,
        updateOrderStatus,
        loginWithOtp,
        loginWithEmail,
        applyFirebaseSession,
        logout,
        updateProfile,
        addAddress,
        setDefaultAddress,
        deleteAddress,
        addProduct,
        updateProduct,
        deleteProduct,
      }}
    >
      {children}
    </FreshFruitContext.Provider>
  );
};

export const useFreshFruit = () => {
  const ctx = useContext(FreshFruitContext);
  if (!ctx) {
    throw new Error('useFreshFruit must be used within FreshFruitProvider');
  }
  return ctx;
};
