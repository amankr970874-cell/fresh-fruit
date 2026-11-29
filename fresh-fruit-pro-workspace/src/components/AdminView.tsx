import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useFreshFruit } from '../context/FreshFruitContext';
import { FRUIT_IMAGE_PRESETS } from '../data/initialData';
import { FruitCategory, FruitProduct, OrderStatus } from '../types/freshfruit';
import { FruitImage } from './FruitImage';

const ADMIN_CATEGORIES: Exclude<FruitCategory, 'All'>[] = [
  'Tropical',
  'Berries',
  'Orchard',
  'Citrus',
  'Avocados & Daily',
];

const ORDER_STATUSES: OrderStatus[] = [
  'Placed',
  'Packing',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export const AdminView: React.FC = () => {
  const {
    products,
    orders,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
  } = useFreshFruit();

  const [tab, setTab] = useState<'fruits' | 'orders'>('fruits');
  const [editingFruit, setEditingFruit] = useState<FruitProduct | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);

  // Form fields for Add / Edit
  const [name, setName] = useState('');
  const [category, setCategory] =
    useState<Exclude<FruitCategory, 'All'>>('Tropical');
  const [pricePerKg, setPricePerKg] = useState('240');
  const [stockKg, setStockKg] = useState('25');
  const [origin, setOrigin] = useState('Local Orchard');
  const [imageUrl, setImageUrl] = useState(FRUIT_IMAGE_PRESETS[0].url);
  const [nutritionHighlight, setNutritionHighlight] = useState(
    'Naturally ripened · Rich in Vitamin C',
  );
  const [description, setDescription] = useState(
    'Hand-picked fresh local fruit delivered directly from partner orchards.',
  );
  const [isOffer, setIsOffer] = useState(false);

  const openAddModal = () => {
    setEditingFruit(null);
    setName('');
    setCategory('Tropical');
    setPricePerKg('240');
    setStockKg('25');
    setOrigin('Valley Green Orchards');
    setImageUrl(FRUIT_IMAGE_PRESETS[0].url);
    setNutritionHighlight('Naturally ripened · Rich in Vitamin C');
    setDescription(
      'Hand-picked fresh local fruit delivered directly from partner orchards.',
    );
    setIsOffer(false);
    setShowFormModal(true);
  };

  const openEditModal = (fruit: FruitProduct) => {
    setEditingFruit(fruit);
    setName(fruit.name);
    setCategory(fruit.category);
    setPricePerKg(fruit.pricePerKg.toFixed(2));
    setStockKg(fruit.stockKg.toFixed(1));
    setOrigin(fruit.origin);
    setImageUrl(fruit.imageUrl);
    setNutritionHighlight(fruit.nutritionHighlight);
    setDescription(fruit.description);
    setIsOffer(fruit.isOffer);
    setShowFormModal(true);
  };

  const handleSaveFruit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Math.max(0.5, Number(pricePerKg) || 5.0);
    const parsedStock = Math.max(0, Number(stockKg) || 0);

    if (editingFruit) {
      updateProduct({
        ...editingFruit,
        name: name.trim() || editingFruit.name,
        category,
        pricePerKg: parsedPrice,
        stockKg: parsedStock,
        origin: origin.trim() || 'Local Orchard',
        imageUrl: imageUrl.trim() || FRUIT_IMAGE_PRESETS[0].url,
        nutritionHighlight: nutritionHighlight.trim(),
        description: description.trim(),
        isOffer,
        offerLabel: isOffer ? 'Seasonal Deal' : undefined,
      });
    } else {
      addProduct({
        name: name.trim() || 'Fresh Local Fruit',
        category,
        pricePerKg: parsedPrice,
        stockKg: parsedStock,
        origin: origin.trim() || 'Local Orchard',
        harvestNote: 'Fresh batch',
        imageUrl: imageUrl.trim() || FRUIT_IMAGE_PRESETS[0].url,
        nutritionHighlight: nutritionHighlight.trim(),
        description: description.trim(),
        isFeatured: true,
        isOffer,
        offerLabel: isOffer ? 'Fresh Offer' : undefined,
      });
    }
    setShowFormModal(false);
  };

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);
  const lowStockCount = products.filter((p) => p.stockKg < 10).length;
  const activeOrdersCount = orders.filter(
    (o) => o.status !== 'Delivered' && o.status !== 'Cancelled',
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#1b1c1c] font-display">
            Store Admin Console
          </h1>
          <p className="text-sm text-[#3f4a3c] mt-1">
            Manage fruit catalog inventory, pricing per kg, and local delivery
            orders.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#006e1c] hover:bg-[#005313] text-white text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Fruit</span>
        </button>
      </div>

      {/* Store KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Catalog Fruits', value: String(products.length) },
          { label: 'Low Stock (<10 kg)', value: String(lowStockCount) },
          { label: 'Active Orders', value: String(activeOrdersCount) },
          { label: 'Gross Revenue', value: `₹${totalRevenue.toFixed(2)}` },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl bg-[#f6f3f2] p-5 space-y-1 md3-elevation-1"
          >
            <p className="text-xs font-medium text-[#3f4a3c]">{stat.label}</p>
            <p className="text-2xl font-bold text-[#1b1c1c] tabular-nums font-display">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Admin Tab Switcher */}
      <div className="inline-flex p-1 rounded-full bg-[#f0eded]">
        <button
          type="button"
          onClick={() => setTab('fruits')}
          className={`min-h-[40px] px-5 rounded-full text-sm font-semibold transition-colors ${
            tab === 'fruits'
              ? 'bg-[#006e1c] text-white'
              : 'text-[#3f4a3c] hover:text-[#1b1c1c]'
          }`}
        >
          Fruit Inventory ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`min-h-[40px] px-5 rounded-full text-sm font-semibold transition-colors ${
            tab === 'orders'
              ? 'bg-[#006e1c] text-white'
              : 'text-[#3f4a3c] hover:text-[#1b1c1c]'
          }`}
        >
          Customer Orders ({orders.length})
        </button>
      </div>

      {tab === 'fruits' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((fruit) => (
            <div
              key={fruit.id}
              className="rounded-2xl bg-[#f6f3f2] p-4 flex gap-4 items-center md3-elevation-1"
            >
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#eae8e7] shrink-0">
                <FruitImage
                  src={fruit.imageUrl}
                  alt={fruit.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <p className="text-xs text-[#3f4a3c] truncate">
                  {fruit.category} · {fruit.origin}
                </p>
                <h2 className="text-sm font-bold text-[#1b1c1c] truncate">
                  {fruit.name}
                </h2>
                <p className="text-xs font-semibold tabular-nums text-[#006e1c]">
                  ₹{fruit.pricePerKg.toFixed(2)}/kg ·{' '}
                  <span
                    className={
                      fruit.stockKg < 10 ? 'text-[#8b5000]' : 'text-[#3f4a3c]'
                    }
                  >
                    {fruit.stockKg.toFixed(1)} kg in stock
                  </span>
                </p>
              </div>

              <div className="flex flex-col gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditModal(fruit)}
                  aria-label={`Edit ${fruit.name}`}
                  className="w-9 h-9 rounded-full bg-white hover:bg-[#eae8e7] flex items-center justify-center text-[#1b1c1c]"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteProduct(fruit.id)}
                  aria-label={`Delete ${fruit.name}`}
                  className="w-9 h-9 rounded-full bg-white hover:bg-[#ffdad6] flex items-center justify-center text-[#ba1a1a]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl bg-[#f6f3f2] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 md3-elevation-1"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#3f4a3c]">
                  <span className="font-mono font-semibold text-[#1b1c1c]">
                    #{order.id}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{order.customerName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{order.customerPhone}</span>
                </div>
                <p className="text-sm font-semibold text-[#1b1c1c]">
                  {order.items
                    .map((i) => `${i.quantityKg}kg ${i.name}`)
                    .join(', ')}
                </p>
                <p className="text-xs text-[#3f4a3c]">
                  Deliver to: {order.address.street}, {order.address.city}
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <span className="text-base font-bold text-[#006e1c] tabular-nums">
                  ₹{order.total.toFixed(2)}
                </span>
                <select
                  aria-label={`Update status for order ${order.id}`}
                  value={order.status}
                  onChange={(e) =>
                    updateOrderStatus(order.id, e.target.value as OrderStatus)
                  }
                  className="min-h-[42px] px-4 rounded-full bg-white text-xs font-semibold text-[#1b1c1c] focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Fruit Modal */}
      {showFormModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowFormModal(false)}
        >
          <div
            className="w-full max-w-lg bg-[#fbf9f8] rounded-3xl p-6 sm:p-8 md3-elevation-2 max-h-[90vh] overflow-y-auto space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#1b1c1c] font-display">
                {editingFruit ? `Edit ${editingFruit.name}` : 'Add New Fruit'}
              </h2>
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                aria-label="Close fruit form"
                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#eae8e7]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFruit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#3f4a3c] mb-1">
                  Fruit Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Organic Alphonso Mangoes"
                  className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3f4a3c] mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(
                        e.target.value as Exclude<FruitCategory, 'All'>,
                      )
                    }
                    className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
                  >
                    {ADMIN_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3f4a3c] mb-1">
                    Orchard / Origin
                  </label>
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3f4a3c] mb-1">
                    Price per kg (₹)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    required
                    value={pricePerKg}
                    onChange={(e) => setPricePerKg(e.target.value)}
                    className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3f4a3c] mb-1">
                    Stock Available (kg)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    required
                    value={stockKg}
                    onChange={(e) => setStockKg(e.target.value)}
                    className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3f4a3c] mb-1">
                  Studio Fruit Photo
                </label>
                <select
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full min-h-[44px] px-4 rounded-2xl bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
                >
                  {FRUIT_IMAGE_PRESETS.map((preset) => (
                    <option key={preset.url} value={preset.url}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3f4a3c] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-4 rounded-2xl bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
                />
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isOffer}
                  onChange={(e) => setIsOffer(e.target.checked)}
                  className="w-5 h-5 accent-[#006e1c]"
                />
                <span className="text-sm font-medium text-[#1b1c1c]">
                  Highlight as Seasonal Offer
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="min-h-[44px] px-5 rounded-full bg-[#f0eded] text-sm font-semibold text-[#1b1c1c]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-6 rounded-full bg-[#006e1c] hover:bg-[#005313] text-white text-sm font-semibold"
                >
                  {editingFruit ? 'Update Fruit' : 'Add Fruit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
