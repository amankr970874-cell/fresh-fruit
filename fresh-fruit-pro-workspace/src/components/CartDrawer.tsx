import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Minus,
  Plus,
  ShoppingBasket,
  Trash2,
  X,
} from 'lucide-react';
import { useFreshFruit } from '../context/FreshFruitContext';
import { FruitImage } from './FruitImage';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    products,
    cartTotals,
    updateCartQuantity,
    removeFromCart,
    promoCode,
    setPromoCode,
    user,
    placeOrder,
    setActiveView,
  } = useFreshFruit();

  const defaultAddr =
    user.addresses.find((a) => a.isDefault) ?? user.addresses[0];
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    defaultAddr?.id ?? '',
  );
  const [paymentMethod, setPaymentMethod] = useState<
    'Card / UPI' | 'Cash on Delivery'
  >('Card / UPI');
  const [promoInput, setPromoInput] = useState(promoCode);

  useEffect(() => {
    setPromoInput(promoCode);
  }, [promoCode]);

  useEffect(() => {
    if (defaultAddr && !user.addresses.some((a) => a.id === selectedAddressId)) {
      setSelectedAddressId(defaultAddr.id);
    }
  }, [defaultAddr, selectedAddressId, user.addresses]);

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const freeDeliveryRemaining = Math.max(0, 499 - cartTotals.subtotal);
  const freeDeliveryProgress = Math.min(100, (cartTotals.subtotal / 499) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Fruit basket"
      onClick={() => setIsCartOpen(false)}
    >
      <aside
        className="w-full max-w-md bg-[#fbf9f8] h-full flex flex-col md3-elevation-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#becab9]/40 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#1b1c1c] font-display">
              Your Fruit Basket
            </h2>
            <p className="text-xs text-[#3f4a3c] tabular-nums">
              {cartTotals.itemCount} items · {cartTotals.totalKg.toFixed(1)} kg
              total
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close basket"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#1b1c1c] hover:bg-[#eae8e7]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free delivery threshold indicator */}
        {cart.length > 0 && (
          <div className="px-6 py-3 bg-[#f6f3f2] border-b border-[#becab9]/30 space-y-1.5">
            <p className="text-xs font-medium text-[#1b1c1c] tabular-nums">
              {freeDeliveryRemaining === 0
                ? 'Free local orchard delivery unlocked'
                : `Add ₹${freeDeliveryRemaining.toFixed(2)} more for free delivery`}
            </p>
            <div className="h-2 rounded-full bg-[#e4e2e1] overflow-hidden">
              <div
                className="h-full bg-[#006e1c] rounded-full transition-all duration-300"
                style={{ width: `${freeDeliveryProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#f0eded] mx-auto flex items-center justify-center text-[#3f4a3c]">
                <ShoppingBasket className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <p className="text-base font-semibold text-[#1b1c1c]">
                  Your basket is empty
                </p>
                <p className="text-sm text-[#3f4a3c]">
                  Add seasonal fruits weighed per kg from the local market.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#006e1c] text-white text-sm font-semibold"
              >
                Explore Fresh Fruits
              </button>
            </div>
          ) : (
            <>
              <ul className="space-y-3">
                {cart.map((item) => {
                  const product = products.find((p) => p.id === item.productId);
                  if (!product) return null;
                  const lineTotal = product.pricePerKg * item.quantityKg;
                  return (
                    <li
                      key={item.productId}
                      className="rounded-2xl bg-[#f6f3f2] p-3.5 flex gap-3.5 items-center"
                    >
                      <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#eae8e7] shrink-0">
                        <FruitImage
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <p className="text-sm font-semibold text-[#1b1c1c] truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-[#3f4a3c] tabular-nums">
                          ₹{product.pricePerKg.toFixed(2)}/kg ·{' '}
                          <span className="font-semibold text-[#006e1c]">
                            ₹{lineTotal.toFixed(2)}
                          </span>
                        </p>

                        <div className="flex items-center justify-between pt-1">
                          <div className="inline-flex items-center rounded-full bg-white p-0.5">
                            <button
                              type="button"
                              aria-label={`Decrease ${product.name} weight`}
                              onClick={() =>
                                updateCartQuantity(
                                  product.id,
                                  item.quantityKg - 0.5,
                                )
                              }
                              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#f0eded]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-semibold tabular-nums">
                              {item.quantityKg.toFixed(1)} kg
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase ${product.name} weight`}
                              onClick={() =>
                                updateCartQuantity(
                                  product.id,
                                  item.quantityKg + 0.5,
                                )
                              }
                              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#f0eded]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            aria-label={`Remove ${product.name}`}
                            onClick={() => removeFromCart(product.id)}
                            className="w-9 h-9 rounded-full flex items-center justify-center text-[#ba1a1a] hover:bg-[#ffdad6]/60"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Promo Code */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (e.g. FRESH15)"
                  aria-label="Promo code"
                  className="flex-1 min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm text-[#1b1c1c] placeholder:text-[#6f7a6b] focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
                />
                <button
                  type="button"
                  onClick={() => setPromoCode(promoInput)}
                  className="min-h-[44px] px-4 rounded-full bg-[#eae8e7] hover:bg-[#dcd9d9] text-sm font-semibold text-[#1b1c1c]"
                >
                  Apply
                </button>
              </div>

              {/* Delivery Address */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#3f4a3c] inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#006e1c]" />
                    Delivery Address
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      setActiveView('profile');
                    }}
                    className="text-xs font-semibold text-[#006e1c] hover:underline"
                  >
                    Manage
                  </button>
                </div>

                {user.addresses.length === 0 ? (
                  <p className="text-xs text-[#ba1a1a]">
                    No saved address. Add one in Profile to checkout.
                  </p>
                ) : (
                  <select
                    aria-label="Select delivery address"
                    value={selectedAddressId}
                    onChange={(e) => setSelectedAddressId(e.target.value)}
                    className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm text-[#1b1c1c] focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
                  >
                    {user.addresses.map((addr) => (
                      <option key={addr.id} value={addr.id}>
                        {addr.label}: {addr.street}, {addr.city}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Payment Method */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-[#3f4a3c] block">
                  Payment Method
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(['Card / UPI', 'Cash on Delivery'] as const).map(
                    (method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`min-h-[42px] px-3 py-2 rounded-full text-xs font-semibold transition-colors ${
                          paymentMethod === method
                            ? 'bg-[#006e1c] text-white'
                            : 'bg-[#f0eded] text-[#1b1c1c]'
                        }`}
                      >
                        {method}
                      </button>
                    ),
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sticky Checkout Summary */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-[#becab9]/40 bg-[#f6f3f2] space-y-4">
            <div className="space-y-1.5 text-sm tabular-nums">
              <div className="flex justify-between text-[#3f4a3c]">
                <span>Subtotal</span>
                <span>₹{cartTotals.subtotal.toFixed(2)}</span>
              </div>
              {cartTotals.discount > 0 && (
                <div className="flex justify-between text-[#006e1c] font-medium">
                  <span>Promo Discount ({promoCode.toUpperCase()})</span>
                  <span>-₹{cartTotals.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#3f4a3c]">
                <span>Local Delivery</span>
                <span>
                  {cartTotals.deliveryFee === 0
                    ? 'Free'
                    : `₹${cartTotals.deliveryFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#1b1c1c] pt-1.5 border-t border-[#becab9]/40">
                <span>Total</span>
                <span>₹{cartTotals.total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => placeOrder(selectedAddressId, paymentMethod)}
              className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#006e1c] hover:bg-[#005313] text-white text-sm font-semibold transition-colors tabular-nums"
            >
              Place Order · ₹{cartTotals.total.toFixed(2)}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
