import React, { useMemo, useState } from 'react';
import {
  Check,
  Plus,
  Search,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { useFreshFruit } from '../context/FreshFruitContext';
import {
  HERO_ORCHARD_IMAGE,
  SEASONAL_OFFERS,
} from '../data/initialData';
import { FruitCategory, FruitProduct } from '../types/freshfruit';
import { FruitImage } from './FruitImage';

const CATEGORIES: FruitCategory[] = [
  'All',
  'Tropical',
  'Berries',
  'Orchard',
  'Citrus',
  'Avocados & Daily',
];

export const StoreView: React.FC = () => {
  const {
    products,
    addToCart,
    setSelectedProductId,
    setPromoCode,
    promoCode,
    showToast,
    user,
    setIsAuthOpen,
  } = useFreshFruit();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<FruitCategory>('All');
  const [offersOnly, setOffersOnly] = useState(false);

  const featuredProducts = useMemo(
    () => products.filter((p) => p.isFeatured).slice(0, 3),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((fruit) => {
      const matchesCat =
        selectedCategory === 'All' || fruit.category === selectedCategory;
      const matchesOffers = !offersOnly || fruit.isOffer;
      const matchesQuery =
        q === '' ||
        fruit.name.toLowerCase().includes(q) ||
        fruit.origin.toLowerCase().includes(q) ||
        fruit.category.toLowerCase().includes(q);
      return matchesCat && matchesOffers && matchesQuery;
    });
  }, [products, selectedCategory, offersOnly, searchQuery]);

  const handleApplyOffer = (code: string, category: FruitCategory) => {
    setPromoCode(code);
    setSelectedCategory(category);
    showToast(`Promo ${code} saved for checkout`);
  };

  const scrollToCatalog = () => {
    document
      .getElementById('harvest-catalog')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-12">
      {/* 1. Storefront Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        <div className="lg:col-span-6 bg-[#f6f3f2] rounded-3xl p-7 sm:p-10 flex flex-col justify-between md3-elevation-1">
          <div className="space-y-4">
            <p className="text-xs font-semibold tracking-wide text-[#006e1c]">
              Local Harvest · Delivered Under 45 Minutes
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#1b1c1c] leading-[1.15] text-balance font-display">
              Orchard-fresh fruit, picked at dawn and weighed to order.
            </h1>
            <p className="text-base text-[#3f4a3c] max-w-xl leading-relaxed">
              Shop seasonal tropicals, crisp orchard apples, and organic berries
              direct from local growers with transparent price-per-kg ordering.
            </p>
          </div>

          <div className="pt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={scrollToCatalog}
              className="min-h-[48px] px-7 py-3 rounded-full bg-[#006e1c] hover:bg-[#005313] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#006e1c]"
            >
              Shop Fresh Harvest
            </button>
            {!user.isAuthenticated && (
              <button
                type="button"
                onClick={() => setIsAuthOpen(true)}
                className="min-h-[48px] px-6 py-3 rounded-full border border-[#006e1c] text-[#006e1c] hover:bg-[#94f990]/25 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Sign In with OTP
              </button>
            )}
            <span className="text-xs text-[#3f4a3c] pl-1">
              Free delivery on baskets over ₹499
            </span>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-3xl overflow-hidden bg-[#eae8e7] aspect-[16/10] lg:aspect-auto lg:min-h-[360px]">
          <FruitImage
            src={HERO_ORCHARD_IMAGE}
            alt="Wooden crate filled with fresh mangoes, strawberries, Valencia oranges, apples, and blueberries"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* 2. Seasonal Offers & Featured Harvest */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-[#1b1c1c] font-display">
              Seasonal Orchard Offers
            </h2>
            <p className="text-sm text-[#3f4a3c]">
              Apply a harvest code directly to your basket before checkout.
            </p>
          </div>
          {promoCode && (
            <span className="text-xs font-semibold text-[#006e1c]">
              Active promo: {promoCode}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SEASONAL_OFFERS.map((offer, idx) => {
            const isApplied =
              promoCode.trim().toUpperCase() === offer.promoCode;
            return (
              <div
                key={offer.id}
                className={`rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  idx === 0
                    ? 'bg-[#ffdcbe] text-[#2c1600]'
                    : 'bg-[#f0eded] text-[#1b1c1c]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#8b5000]">
                    <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Code: {offer.promoCode}</span>
                  </div>
                  <h3 className="text-lg font-bold font-display">
                    {offer.title}
                  </h3>
                  <p className="text-sm opacity-90">{offer.subtitle}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleApplyOffer(offer.promoCode, offer.targetCategory)
                  }
                  className={`min-h-[44px] px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    isApplied
                      ? 'bg-[#006e1c] text-white'
                      : 'bg-white text-[#1b1c1c] hover:bg-[#fbf9f8]'
                  }`}
                >
                  {isApplied ? 'Code Applied' : 'Apply Offer'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Search, Category Filters & Full Fruit Catalog */}
      <section id="harvest-catalog" className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#1b1c1c] font-display">
              Today&apos;s Fruit Market
            </h2>
            <p className="text-sm text-[#3f4a3c]">
              {featuredProducts.length > 0
                ? 'Tap any fruit for nutrition notes, harvest origin, and weight options.'
                : 'Browse fresh local fruits by weight.'}
            </p>
          </div>

          {/* MD3 Pill Search Bar */}
          <div className="relative w-full lg:w-96">
            <Search
              className="w-4 h-4 text-[#3f4a3c] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search mangoes, berries, orchards..."
              aria-label="Search fruits"
              className="w-full min-h-[44px] pl-11 pr-10 py-2.5 rounded-full bg-[#f0eded] text-sm text-[#1b1c1c] placeholder:text-[#6f7a6b] focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#3f4a3c] hover:bg-[#e4e2e1]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Buttons (Interactive MD3 Filter Chips) */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((category) => {
            const selected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[38px] px-4 py-1.5 rounded-full text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  selected
                    ? 'bg-[#006e1c] text-white'
                    : 'bg-[#f0eded] text-[#1b1c1c] hover:bg-[#e4e2e1]'
                }`}
              >
                {selected && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{category}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setOffersOnly((prev) => !prev)}
            className={`min-h-[38px] px-4 py-1.5 rounded-full text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              offersOnly
                ? 'bg-[#ff9800] text-[#2c1600]'
                : 'bg-[#f6f3f2] text-[#8b5000] hover:bg-[#ffdcbe]/60'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Deals Only</span>
          </button>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl bg-[#f6f3f2] p-12 text-center space-y-3">
            <p className="text-lg font-semibold text-[#1b1c1c]">
              No fruits match your current filter
            </p>
            <p className="text-sm text-[#3f4a3c]">
              Try clearing your search or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setOffersOnly(false);
              }}
              className="min-h-[44px] px-5 py-2 rounded-full bg-[#006e1c] text-white text-sm font-semibold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((fruit) => (
              <FruitCard
                key={fruit.id}
                fruit={fruit}
                onSelect={() => setSelectedProductId(fruit.id)}
                onQuickAdd={() => addToCart(fruit.id, 1)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

interface FruitCardProps {
  fruit: FruitProduct;
  onSelect: () => void;
  onQuickAdd: () => void;
}

const FruitCard: React.FC<FruitCardProps> = ({
  fruit,
  onSelect,
  onQuickAdd,
}) => {
  const inStock = fruit.stockKg >= 0.5;

  return (
    <article className="group rounded-2xl bg-[#f6f3f2] overflow-hidden md3-elevation-1 transition-transform duration-200 hover:-translate-y-0.5 flex flex-col">
      <button
        type="button"
        onClick={onSelect}
        className="w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#006e1c]"
      >
        <div className="aspect-[4/3] w-full overflow-hidden bg-[#eae8e7]">
          <FruitImage
            src={fruit.imageUrl}
            alt={fruit.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
      </button>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          {/* Clean unboxed metadata per Zero-Pill Discipline */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#3f4a3c]">
            <span className="truncate">
              {fruit.category} · {fruit.origin}
            </span>
            {fruit.offerLabel && (
              <span className="font-semibold text-[#8b5000] shrink-0">
                {fruit.offerLabel}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onSelect}
            className="text-left block w-full focus-visible:outline-none"
          >
            <h3 className="text-lg font-semibold text-[#1b1c1c] group-hover:text-[#006e1c] transition-colors font-display">
              {fruit.name}
            </h3>
          </button>

          <p className="text-xs text-[#3f4a3c]">
            {inStock
              ? `In Stock · ${fruit.stockKg.toFixed(1)} kg available`
              : 'Out of Stock'}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="tabular-nums">
            <span className="text-lg font-bold text-[#006e1c]">
              ₹{fruit.pricePerKg.toFixed(2)}
            </span>
            <span className="text-xs text-[#3f4a3c]"> / kg</span>
            {fruit.originalPricePerKg && (
              <span className="ml-2 text-xs text-[#6f7a6b] line-through">
                ₹{fruit.originalPricePerKg.toFixed(2)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={onQuickAdd}
            className="min-h-[44px] px-4 py-2 rounded-full bg-[#006e1c] hover:bg-[#005313] disabled:bg-[#dcd9d9] disabled:text-[#6f7a6b] text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add 1 kg</span>
          </button>
        </div>
      </div>
    </article>
  );
};
