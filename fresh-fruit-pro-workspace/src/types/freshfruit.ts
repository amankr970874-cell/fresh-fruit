export type FruitCategory =
  | 'All'
  | 'Tropical'
  | 'Berries'
  | 'Orchard'
  | 'Citrus'
  | 'Avocados & Daily';

export interface FruitProduct {
  id: string;
  name: string;
  category: Exclude<FruitCategory, 'All'>;
  pricePerKg: number;
  originalPricePerKg?: number;
  stockKg: number;
  imageUrl: string;
  origin: string;
  harvestNote: string;
  nutritionHighlight: string;
  description: string;
  isFeatured: boolean;
  isOffer: boolean;
  offerLabel?: string;
  rating: number;
  reviewCount: number;
}

export interface CartItem {
  productId: string;
  quantityKg: number;
}

export type OrderStatus =
  | 'Placed'
  | 'Packing'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  imageUrl: string;
  pricePerKg: number;
  quantityKg: number;
  lineTotal: number;
}

export interface DeliveryAddress {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  address: DeliveryAddress;
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  status: OrderStatus;
  estimatedDelivery: string;
  paymentMethod: 'Card / UPI' | 'Cash on Delivery';
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  isAuthenticated: boolean;
  authMethod: 'otp' | 'email';
  notifications: {
    orderUpdates: boolean;
    seasonalOffers: boolean;
  };
  addresses: DeliveryAddress[];
}

export interface SeasonalOffer {
  id: string;
  title: string;
  subtitle: string;
  promoCode: string;
  discountPercent: number;
  targetCategory: FruitCategory;
}

export type AppView = 'store' | 'orders' | 'profile' | 'admin' | 'flutter';
