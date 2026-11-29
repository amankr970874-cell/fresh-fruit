import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, Star, X } from 'lucide-react';
import { useFreshFruit } from '../context/FreshFruitContext';
import { FruitImage } from './FruitImage';

const WEIGHT_PRESETS = [0.5, 1, 2, 5];

export const ProductDetailModal: React.FC = () => {
  const {
    products,
    selectedProductId,
    setSelectedProductId,
    addToCart,
    setIsCartOpen,
  } = useFreshFruit();

  const product = products.find((p) => p.id === selectedProductId) ?? null;
  const [selectedWeightKg, setSelectedWeightKg] = useState<number>(1);

  useEffect(() => {
    setSelectedWeightKg(1);
  }, [selectedProductId]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProductId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, setSelectedProductId]);

  if (!product) return null;

  const inStock = product.stockKg >= 0.5;
  const effectiveWeight = Math.min(selectedWeightKg, product.stockKg || 1);
  const lineTotal = product.pricePerKg * effectiveWeight;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={() => setSelectedProductId(null)}
    >
      <div
        className="w-full max-w-4xl bg-[#fbf9f8] rounded-t-3xl sm:rounded-3xl overflow-hidden md3-elevation-2 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#becab9]/40">
          <span className="text-xs font-medium text-[#3f4a3c]">
            {product.category} · {product.origin}
          </span>
          <button
            type="button"
            onClick={() => setSelectedProductId(null)}
            aria-label="Close product details"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#1b1c1c] hover:bg-[#eae8e7] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Left Gallery */}
          <div className="md:col-span-6 rounded-2xl overflow-hidden bg-[#eae8e7] aspect-[4/3]">
            <FruitImage
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="md:col-span-6 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-[#3f4a3c]">
                <span className="inline-flex items-center gap-1 font-semibold text-[#1b1c1c]">
                  <Star
                    className="w-3.5 h-3.5 fill-[#ff9800] text-[#ff9800]"
                    aria-hidden="true"
                  />
                  {product.rating.toFixed(1)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{product.reviewCount} local reviews</span>
                <span aria-hidden="true">·</span>
                <span>{product.harvestNote}</span>
              </div>

              <h2
                id="pdp-title"
                className="text-2xl sm:text-3xl font-bold text-[#1b1c1c] font-display"
              >
                {product.name}
              </h2>

              <div className="flex items-baseline justify-between gap-4 pt-1">
                <div className="tabular-nums">
                  <span className="text-2xl font-bold text-[#006e1c]">
                    ₹{product.pricePerKg.toFixed(2)}
                  </span>
                  <span className="text-sm text-[#3f4a3c]"> / kg</span>
                  {product.originalPricePerKg && (
                    <span className="ml-2 text-sm text-[#6f7a6b] line-through">
                      ₹{product.originalPricePerKg.toFixed(2)}
                    </span>
                  )}
                </div>

                <span
                  className={`text-xs font-semibold ${
                    inStock ? 'text-[#006e1c]' : 'text-[#ba1a1a]'
                  }`}
                >
                  {inStock
                    ? `In Stock · ${product.stockKg.toFixed(1)} kg`
                    : 'Out of Stock'}
                </span>
              </div>
            </div>

            <p className="text-sm text-[#3f4a3c] leading-relaxed">
              {product.description}
            </p>

            <div className="rounded-2xl bg-[#f0eded] p-4 text-xs text-[#3f4a3c]">
              <p className="font-semibold text-[#1b1c1c] mb-0.5">
                Nutrition & Freshness
              </p>
              <p>{product.nutritionHighlight}</p>
            </div>

            {/* Weight Selection */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-[#1b1c1c]">
                  Choose Weight (kg)
                </span>
                <span className="text-xs text-[#3f4a3c] tabular-nums">
                  Selected: {effectiveWeight.toFixed(1)} kg
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {WEIGHT_PRESETS.map((weight) => {
                  const disabled = weight > product.stockKg;
                  const active = selectedWeightKg === weight;
                  return (
                    <button
                      key={weight}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelectedWeightKg(weight)}
                      className={`min-h-[40px] px-4 py-1.5 rounded-full text-sm font-medium inline-flex items-center gap-1.5 transition-colors tabular-nums ${
                        active
                          ? 'bg-[#006e1c] text-white'
                          : 'bg-[#f0eded] text-[#1b1c1c] hover:bg-[#e4e2e1] disabled:opacity-40'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      <span>{weight} kg</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 pt-1">
                <div className="inline-flex items-center rounded-full bg-[#f0eded] p-1">
                  <button
                    type="button"
                    aria-label="Decrease weight by 0.5 kg"
                    onClick={() =>
                      setSelectedWeightKg((w) => Math.max(0.5, Number((w - 0.5).toFixed(1))))
                    }
                    className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#e4e2e1]"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-semibold tabular-nums">
                    {effectiveWeight.toFixed(1)} kg
                  </span>
                  <button
                    type="button"
                    aria-label="Increase weight by 0.5 kg"
                    onClick={() =>
                      setSelectedWeightKg((w) =>
                        Math.min(product.stockKg, Number((w + 0.5).toFixed(1))),
                      )
                    }
                    className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#e4e2e1]"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() => {
                    addToCart(product.id, effectiveWeight);
                    setSelectedProductId(null);
                    setIsCartOpen(true);
                  }}
                  className="flex-1 min-h-[48px] px-6 py-3 rounded-full bg-[#006e1c] hover:bg-[#005313] disabled:bg-[#dcd9d9] disabled:text-[#6f7a6b] text-white text-sm font-semibold transition-colors tabular-nums"
                >
                  {inStock
                    ? `Add to Cart · ₹${lineTotal.toFixed(2)}`
                    : 'Currently Unavailable'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
