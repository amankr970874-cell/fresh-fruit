import React from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  PackageCheck,
  Truck,
} from 'lucide-react';
import { useFreshFruit } from '../context/FreshFruitContext';
import { Order, OrderStatus } from '../types/freshfruit';
import { FruitImage } from './FruitImage';

const TRACKING_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'Placed', label: 'Order Placed' },
  { status: 'Packing', label: 'Packing Fresh' },
  { status: 'Out for Delivery', label: 'Out for Delivery' },
  { status: 'Delivered', label: 'Delivered' },
];

export const OrdersView: React.FC = () => {
  const { orders, setActiveView, updateOrderStatus } = useFreshFruit();

  const getStepIndex = (status: OrderStatus) => {
    const idx = TRACKING_STEPS.findIndex((s) => s.status === status);
    return idx === -1 ? 0 : idx;
  };

  const getNextStatus = (status: OrderStatus): OrderStatus | null => {
    if (status === 'Placed') return 'Packing';
    if (status === 'Packing') return 'Out for Delivery';
    if (status === 'Out for Delivery') return 'Delivered';
    return null;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#1b1c1c] font-display">
            Orders & Live Tracking
          </h1>
          <p className="text-sm text-[#3f4a3c] mt-1">
            Follow every local orchard delivery from harvest packing to your
            doorstep.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveView('store')}
          className="min-h-[44px] px-5 py-2 rounded-full bg-[#f0eded] hover:bg-[#e4e2e1] text-sm font-semibold text-[#1b1c1c] self-start sm:self-auto"
        >
          Order More Fruit
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl bg-[#f6f3f2] p-12 text-center space-y-4">
          <PackageCheck className="w-10 h-10 text-[#006e1c] mx-auto" />
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#1b1c1c]">
              No orders placed yet
            </h2>
            <p className="text-sm text-[#3f4a3c]">
              Your upcoming fruit deliveries and receipts will appear here.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveView('store')}
            className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#006e1c] text-white text-sm font-semibold"
          >
            Browse Fresh Market
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              stepIndex={getStepIndex(order.status)}
              nextStatus={getNextStatus(order.status)}
              onAdvance={(next) => updateOrderStatus(order.id, next)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface OrderCardProps {
  order: Order;
  stepIndex: number;
  nextStatus: OrderStatus | null;
  onAdvance: (next: OrderStatus) => void;
}

const OrderCard: React.FC<OrderCardProps> = ({
  order,
  stepIndex,
  nextStatus,
  onAdvance,
}) => {
  const isCancelled = order.status === 'Cancelled';
  const formattedDate = new Date(order.createdAt).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <article className="rounded-3xl bg-[#f6f3f2] p-6 sm:p-7 space-y-6 md3-elevation-1">
      {/* Header Metadata */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#becab9]/40">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[#3f4a3c]">
            <span className="font-mono font-semibold text-[#1b1c1c]">
              #{order.id}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formattedDate}</span>
            <span aria-hidden="true">·</span>
            <span>{order.paymentMethod}</span>
          </div>
          <h2 className="text-lg font-bold text-[#1b1c1c] font-display flex items-center gap-2">
            {order.status === 'Delivered' ? (
              <CheckCircle2 className="w-5 h-5 text-[#006e1c]" />
            ) : order.status === 'Out for Delivery' ? (
              <Truck className="w-5 h-5 text-[#8b5000]" />
            ) : (
              <Clock className="w-5 h-5 text-[#006e1c]" />
            )}
            <span>
              {order.status} — {order.estimatedDelivery}
            </span>
          </h2>
        </div>

        <div className="text-left sm:text-right tabular-nums">
          <span className="text-xs text-[#3f4a3c] block">Order Total</span>
          <span className="text-xl font-bold text-[#006e1c]">
            ₹{order.total.toFixed(2)}
          </span>
        </div>
      </div>

      {/* 4-Step Material Design 3 Progress Stepper */}
      {!isCancelled ? (
        <div className="space-y-3">
          <div className="h-2 rounded-full bg-[#e4e2e1] overflow-hidden">
            <div
              className="h-full bg-[#006e1c] rounded-full transition-all duration-300"
              style={{ width: `${((stepIndex + 1) / 4) * 100}%` }}
            />
          </div>
          <div className="grid grid-cols-4 gap-2 text-xs">
            {TRACKING_STEPS.map((step, idx) => {
              const reached = idx <= stepIndex;
              return (
                <div
                  key={step.status}
                  className={
                    reached
                      ? 'font-semibold text-[#006e1c]'
                      : 'text-[#6f7a6b]'
                  }
                >
                  {step.label}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#ffdad6] text-[#93000a] px-4 py-3 text-sm font-medium">
          This order was cancelled.
        </div>
      )}

      {/* Items List */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <ul className="md:col-span-8 space-y-2.5">
          {order.items.map((item) => (
            <li
              key={`${order.id}-${item.productId}`}
              className="flex items-center justify-between gap-3 bg-white/80 rounded-2xl p-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#eae8e7] shrink-0">
                  <FruitImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1b1c1c] truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-[#3f4a3c] tabular-nums">
                    {item.quantityKg.toFixed(1)} kg × ₹
                    {item.pricePerKg.toFixed(2)}/kg
                  </p>
                </div>
              </div>
              <span className="text-sm font-semibold text-[#1b1c1c] tabular-nums shrink-0">
                ₹{item.lineTotal.toFixed(2)}
              </span>
            </li>
          ))}
        </ul>

        <div className="md:col-span-4 rounded-2xl bg-[#f0eded] p-4 space-y-3 text-xs text-[#3f4a3c]">
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-[#006e1c] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#1b1c1c]">
                {order.address.label} · {order.address.recipientName}
              </p>
              <p>{order.address.street}</p>
              <p>
                {order.address.city} {order.address.postalCode}
              </p>
            </div>
          </div>

          {nextStatus && (
            <button
              type="button"
              onClick={() => onAdvance(nextStatus)}
              className="w-full min-h-[40px] px-4 py-2 rounded-full border border-[#006e1c] text-[#006e1c] hover:bg-[#94f990]/25 text-xs font-semibold transition-colors"
            >
              Simulate Next Step: {nextStatus}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
