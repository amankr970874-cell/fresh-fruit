import React from 'react';
import {
  Code2,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  User,
} from 'lucide-react';
import { useFreshFruit } from '../context/FreshFruitContext';
import { AppView } from '../types/freshfruit';

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'store', label: 'Store' },
  { id: 'orders', label: 'Orders' },
  { id: 'profile', label: 'Profile' },
  { id: 'admin', label: 'Admin' },
  { id: 'flutter', label: 'Flutter Code' },
];

export const TopBar: React.FC = () => {
  const { activeView, setActiveView, cartTotals, setIsCartOpen } =
    useFreshFruit();

  return (
    <>
      <header className="sticky top-0 z-30 bg-[#fbf9f8]/95 backdrop-blur-md border-b border-[#becab9]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('store')}
            className="text-xl font-bold tracking-tight text-[#006e1c] font-display whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006e1c] rounded-md"
          >
            FreshFruit
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006e1c] ${
                    isActive
                      ? 'border-[#006e1c] text-[#006e1c] font-semibold'
                      : 'border-transparent text-[#3f4a3c] hover:text-[#1b1c1c] hover:border-[#becab9]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="min-h-[44px] px-5 py-2 rounded-full bg-[#006e1c] hover:bg-[#005313] text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#006e1c]"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>
                {cartTotals.itemCount > 0
                  ? `Cart (${cartTotals.itemCount}) · ₹${cartTotals.total.toFixed(2)}`
                  : 'Cart (0)'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (Material Design 3) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#f6f3f2]/95 backdrop-blur-md border-t border-[#becab9]/50 h-16 px-2 grid grid-cols-5 items-center"
      >
        {[
          { id: 'store' as AppView, label: 'Store', icon: Store },
          { id: 'orders' as AppView, label: 'Orders', icon: Package },
          { id: 'profile' as AppView, label: 'Profile', icon: User },
          { id: 'admin' as AppView, label: 'Admin', icon: ShieldCheck },
          { id: 'flutter' as AppView, label: 'Flutter', icon: Code2 },
        ].map(({ id, label, icon: Icon }) => {
          const isActive = activeView === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveView(id)}
              className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006e1c] rounded-lg"
            >
              <span
                className={`px-3 py-1 rounded-full transition-colors ${
                  isActive
                    ? 'bg-[#94f990] text-[#002204]'
                    : 'text-[#3f4a3c]'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
              </span>
              <span
                className={`text-[11px] leading-tight whitespace-nowrap ${
                  isActive
                    ? 'font-semibold text-[#006e1c]'
                    : 'font-medium text-[#3f4a3c]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
