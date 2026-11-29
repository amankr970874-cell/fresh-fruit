import React, { useState } from 'react';
import {
  Bell,
  Check,
  LogIn,
  LogOut,
  MapPin,
  Plus,
  Receipt,
  Trash2,
  User,
} from 'lucide-react';
import { useFreshFruit } from '../context/FreshFruitContext';

export const ProfileView: React.FC = () => {
  const {
    user,
    orders,
    updateProfile,
    addAddress,
    setDefaultAddress,
    deleteAddress,
    logout,
    setIsAuthOpen,
    setActiveView,
  } = useFreshFruit();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || user.name,
      email: email.trim(),
      phone: phone.trim(),
    });
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!street.trim() || !city.trim()) return;
    addAddress({
      label: addrLabel,
      recipientName: user.name,
      phone: user.phone,
      street: street.trim(),
      city: city.trim(),
      postalCode: postalCode.trim() || '560038',
      isDefault: user.addresses.length === 0,
    });
    setStreet('');
    setCity('');
    setPostalCode('');
    setShowAddressForm(false);
  };

  if (!user.isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-3xl bg-[#f6f3f2] p-10 text-center space-y-5 md3-elevation-1">
          <div className="w-16 h-16 rounded-full bg-[#94f990] text-[#002204] mx-auto flex items-center justify-center">
            <User className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold text-[#1b1c1c] font-display">
              Sign in to manage your FreshFruit profile
            </h1>
            <p className="text-sm text-[#3f4a3c] max-w-md mx-auto">
              Use Mobile OTP or Email sign-in to access saved addresses, order
              history, and push delivery notifications.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsAuthOpen(true)}
            className="min-h-[48px] px-7 py-3 rounded-full bg-[#006e1c] hover:bg-[#005313] text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In (OTP or Email)</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#becab9]/40">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#006e1c] text-white flex items-center justify-center text-xl font-bold font-display">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1b1c1c] font-display">
              {user.name}
            </h1>
            <p className="text-sm text-[#3f4a3c]">
              {user.phone} · {user.email} · Signed in via{' '}
              {user.authMethod === 'otp' ? 'Mobile OTP' : 'Email'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="min-h-[44px] px-5 py-2 rounded-full border border-[#ba1a1a] text-[#ba1a1a] hover:bg-[#ffdad6]/50 text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Edit Profile + Push Notification Settings */}
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-3xl bg-[#f6f3f2] p-6 space-y-4 md3-elevation-1"
          >
            <h2 className="text-lg font-bold text-[#1b1c1c] font-display">
              Edit Profile
            </h2>

            <div>
              <label
                htmlFor="prof-name"
                className="block text-xs font-semibold text-[#3f4a3c] mb-1.5"
              >
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[44px] px-4 rounded-2xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
              />
            </div>

            <div>
              <label
                htmlFor="prof-phone"
                className="block text-xs font-semibold text-[#3f4a3c] mb-1.5"
              >
                Mobile Number
              </label>
              <input
                id="prof-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full min-h-[44px] px-4 rounded-2xl bg-white text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
              />
            </div>

            <div>
              <label
                htmlFor="prof-email"
                className="block text-xs font-semibold text-[#3f4a3c] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="prof-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[44px] px-4 rounded-2xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] px-6 py-2.5 rounded-full bg-[#006e1c] hover:bg-[#005313] text-white text-sm font-semibold transition-colors"
            >
              Save Profile Changes
            </button>
          </form>

          {/* Push Notifications (FCM Topics) */}
          <div className="rounded-3xl bg-[#f6f3f2] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#006e1c]" />
              <h2 className="text-lg font-bold text-[#1b1c1c] font-display">
                Push Notifications
              </h2>
            </div>

            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-[#1b1c1c]">
                  Order Status Updates
                </p>
                <p className="text-xs text-[#3f4a3c]">
                  Alerts when packed, dispatched, and delivered
                </p>
              </div>
              <input
                type="checkbox"
                checked={user.notifications.orderUpdates}
                onChange={(e) =>
                  updateProfile({
                    notifications: {
                      ...user.notifications,
                      orderUpdates: e.target.checked,
                    },
                  })
                }
                className="w-5 h-5 accent-[#006e1c] rounded"
              />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-[#1b1c1c]">
                  Seasonal Harvest Drops
                </p>
                <p className="text-xs text-[#3f4a3c]">
                  Weekly mango, berry & citrus orchard alerts
                </p>
              </div>
              <input
                type="checkbox"
                checked={user.notifications.seasonalOffers}
                onChange={(e) =>
                  updateProfile({
                    notifications: {
                      ...user.notifications,
                      seasonalOffers: e.target.checked,
                    },
                  })
                }
                className="w-5 h-5 accent-[#006e1c] rounded"
              />
            </label>
          </div>
        </div>

        {/* Right: Saved Addresses & Previous Orders */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-3xl bg-[#f6f3f2] p-6 space-y-4 md3-elevation-1">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#006e1c]" />
                <h2 className="text-lg font-bold text-[#1b1c1c] font-display">
                  Saved Addresses
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddressForm((s) => !s)}
                className="min-h-[40px] px-4 py-1.5 rounded-full bg-[#006e1c] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Address</span>
              </button>
            </div>

            {showAddressForm && (
              <form
                onSubmit={handleAddAddress}
                className="rounded-2xl bg-white p-4 space-y-3"
              >
                <div className="flex gap-2">
                  {(['Home', 'Work', 'Other'] as const).map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setAddrLabel(lbl)}
                      className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold ${
                        addrLabel === lbl
                          ? 'bg-[#006e1c] text-white'
                          : 'bg-[#f0eded] text-[#1b1c1c]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="Street address & apartment"
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City & State"
                    className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
                  />
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="Postal Code"
                    className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#f0eded] text-sm focus:outline-none focus:ring-2 focus:ring-[#006e1c]"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(false)}
                    className="min-h-[40px] px-4 rounded-full text-xs font-semibold text-[#3f4a3c]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[40px] px-5 rounded-full bg-[#006e1c] text-white text-xs font-semibold"
                  >
                    Save Address
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {user.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="rounded-2xl bg-white p-4 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-[#1b1c1c]">
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="text-[#006e1c] font-semibold">
                          · Default
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#1b1c1c]">{addr.street}</p>
                    <p className="text-xs text-[#3f4a3c]">
                      {addr.city} {addr.postalCode}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => setDefaultAddress(addr.id)}
                        aria-label={`Set ${addr.label} as default`}
                        className="min-h-[38px] px-3 rounded-full bg-[#f0eded] hover:bg-[#94f990]/50 text-xs font-semibold text-[#1b1c1c] inline-flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Default</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteAddress(addr.id)}
                      aria-label={`Delete ${addr.label} address`}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[#ba1a1a] hover:bg-[#ffdad6]/50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Previous Orders Summary */}
          <section className="rounded-3xl bg-[#f6f3f2] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-[#006e1c]" />
                <h2 className="text-lg font-bold text-[#1b1c1c] font-display">
                  Previous Orders
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveView('orders')}
                className="text-xs font-semibold text-[#006e1c] hover:underline"
              >
                Track All ({orders.length})
              </button>
            </div>

            <div className="space-y-2.5">
              {orders.slice(0, 3).map((ord) => (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => setActiveView('orders')}
                  className="w-full text-left rounded-2xl bg-white p-4 flex items-center justify-between gap-4 hover:bg-[#fbf9f8] transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#1b1c1c]">
                      Order #{ord.id} · {ord.status}
                    </p>
                    <p className="text-xs text-[#3f4a3c]">
                      {ord.items.length} fruit varieties · {ord.estimatedDelivery}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#006e1c] tabular-nums">
                    ₹{ord.total.toFixed(2)}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
