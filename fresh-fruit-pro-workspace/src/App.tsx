import React from 'react';
import { AdminView } from './components/AdminView';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FlutterCodeView } from './components/FlutterCodeView';
import { OrdersView } from './components/OrdersView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProfileView } from './components/ProfileView';
import { StoreView } from './components/StoreView';
import { TopBar } from './components/TopBar';
import { FreshFruitProvider, useFreshFruit } from './context/FreshFruitContext';

const FreshFruitShell: React.FC = () => {
  const { activeView, setActiveView, toast } = useFreshFruit();

  return (
    <div className="min-h-screen flex flex-col bg-[#fbf9f8] text-[#1b1c1c] pb-20 md:pb-0">
      <TopBar />

      <main className="flex-1">
        {activeView === 'store' && <StoreView />}
        {activeView === 'orders' && <OrdersView />}
        {activeView === 'profile' && <ProfileView />}
        {activeView === 'admin' && <AdminView />}
        {activeView === 'flutter' && <FlutterCodeView />}
      </main>

      <footer className="border-t border-[#becab9]/40 bg-[#f6f3f2] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#3f4a3c]">
          <div>
            <span className="font-bold text-sm text-[#006e1c] font-display">
              FreshFruit
            </span>
            <span className="ml-2">
              · Local orchard fruit delivery · Material Design 3
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveView('store')}
              className="hover:text-[#006e1c]"
            >
              Market
            </button>
            <button
              type="button"
              onClick={() => setActiveView('orders')}
              className="hover:text-[#006e1c]"
            >
              Track Orders
            </button>
            <button
              type="button"
              onClick={() => setActiveView('admin')}
              className="hover:text-[#006e1c]"
            >
              Admin Console
            </button>
            <button
              type="button"
              onClick={() => setActiveView('flutter')}
              className="hover:text-[#006e1c] font-semibold"
            >
              Flutter MD3 Source
            </button>
          </div>
        </div>
      </footer>

      <ProductDetailModal />
      <CartDrawer />
      <AuthModal />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-[#303030] text-[#f3f0f0] text-sm font-medium md3-elevation-2 whitespace-nowrap"
        >
          {toast.text}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <FreshFruitProvider>
        <FreshFruitShell />
      </FreshFruitProvider>
    </ErrorBoundary>
  );
}
