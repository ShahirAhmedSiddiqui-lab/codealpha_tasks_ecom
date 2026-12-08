import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { KeyRound, LogOut, MapPin, Package, Plus, Trash2, Upload, User as UserIcon } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Order } from '../types';
import { formatCurrency, formatDate, ORDER_STATUS_COLORS } from '../utils/format';

export function ProfilePage() {
  const { user, refreshUser, logout } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const initialTab = location.pathname.includes('/orders') ? 'orders' : 'details';
  const [tab, setTab] = useState<'details' | 'addresses' | 'orders' | 'password'>(initialTab);

  // Profile Details
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Orders
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // New Address
  const [showAddAddr, setShowAddAddr] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    city: '',
    province: '',
    postalCode: '',
    isDefault: true,
  });

  // Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPass, setSavingPass] = useState(false);

  useEffect(() => {
    if (location.pathname.includes('/orders')) setTab('orders');
  }, [location.pathname]);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone);
      setAvatarUrl(user.avatarUrl);
    }
  }, [user]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    if (tab === 'orders') {
      setLoadingOrders(true);
      apiFetch<{ orders: Order[] }>('/orders/my')
        .then((res) => setOrders(res.orders))
        .catch(() => setOrders([]))
        .finally(() => setLoadingOrders(false));
    }
  }, [tab]);

  if (!user) return null;

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await apiFetch<{ url: string }>('/uploads/image', {
        method: 'POST',
        body: formData,
      });
      setAvatarUrl(res.url);
      await apiFetch('/users/profile', {
        method: 'PUT',
        body: JSON.stringify({ name, phone, avatarUrl: res.url }),
      });
      await refreshUser();
      showToast('Avatar updated');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await apiFetch('/users/profile', {
        method: 'PUT',
        body: JSON.stringify({ name, phone, avatarUrl }),
      });
      await refreshUser();
      showToast('Profile details saved');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/users/addresses', {
        method: 'POST',
        body: JSON.stringify(addrForm),
      });
      await refreshUser();
      setShowAddAddr(false);
      setAddrForm({
        label: 'Home',
        fullName: user.name,
        phone: user.phone,
        line1: '',
        city: '',
        province: '',
        postalCode: '',
        isDefault: false,
      });
      showToast('Address added');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not add address', 'error');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await apiFetch(`/users/addresses/${id}`, { method: 'DELETE' });
      await refreshUser();
      showToast('Address removed', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not remove address', 'error');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPass(true);
    try {
      await apiFetch('/users/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      showToast('Password updated');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update password', 'error');
    } finally {
      setSavingPass(false);
    }
  };

  const navItems: Array<{ id: typeof tab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'details', label: 'My Details', icon: UserIcon },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'orders', label: 'Order History', icon: Package },
    { id: 'password', label: 'Change Password', icon: KeyRound },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6">
      <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#0A1A3A] pb-5 border-b border-[#E5E9F0]">
        My Account
      </h1>

      <div className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Menu */}
        <aside className="lg:col-span-3 flex lg:flex-col gap-2 overflow-x-auto no-scrollbar pb-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-4 h-11 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#1E6BFF] text-white'
                    : 'bg-[#F5F7FA] text-[#0A1A3A] hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={async () => {
              navigate('/', { replace: true });
              await logout();
            }}
            className="flex items-center gap-2.5 px-4 h-11 rounded-xl text-sm font-semibold text-red-600 bg-red-50/60 hover:bg-red-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </aside>

        {/* Content */}
        <div key={tab} className="lg:col-span-9 bg-white rounded-2xl border border-[#E5E9F0] p-5 sm:p-7 bloop-reveal">
          {tab === 'details' && (
            <form onSubmit={handleSaveProfile} className="space-y-5 max-w-lg">
              <h2 className="font-display font-semibold text-lg text-[#0A1A3A]">Personal Details</h2>

              <div className="flex items-center gap-4">
                <div
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                  className="relative w-16 h-16 rounded-full bg-[#EBF3FF] border border-[#D4E5FF] overflow-hidden flex items-center justify-center text-[#1E6BFF] font-display font-bold text-xl shrink-0 select-none bloop-img-protected"
                >
                  {avatarUrl ? (
                    <>
                      <img
                        src={avatarUrl}
                        alt={user.name}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        onContextMenu={(e) => e.preventDefault()}
                        onDragStart={(e) => e.preventDefault()}
                        className="w-full h-full object-cover pointer-events-none select-none"
                      />
                      <div
                        aria-hidden="true"
                        onContextMenu={(e) => e.preventDefault()}
                        onDragStart={(e) => e.preventDefault()}
                        className="absolute inset-0 z-[1] select-none"
                      />
                    </>
                  ) : (
                    user.name.charAt(0).toUpperCase()
                  )}
                </div>
                <label className="h-10 px-4 rounded-xl border border-[#E5E9F0] bg-[#F5F7FA] hover:bg-slate-100 text-xs font-semibold text-[#0A1A3A] inline-flex items-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4 text-[#1E6BFF]" />
                  <span>Upload Avatar</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarUpload} className="sr-only" />
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] bg-[#F5F7FA] text-slate-500 text-sm cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="h-11 px-6 rounded-xl bloop-gradient text-white font-semibold text-sm disabled:opacity-50 cursor-pointer"
              >
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          )}

          {tab === 'addresses' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display font-semibold text-lg text-[#0A1A3A]">
                  Saved Addresses ({user.addresses.length}/5)
                </h2>
                {user.addresses.length < 5 && (
                  <button
                    type="button"
                    onClick={() => setShowAddAddr((v) => !v)}
                    className="h-10 px-4 rounded-xl bg-[#1E6BFF] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add Address
                  </button>
                )}
              </div>

              {showAddAddr && (
                <form
                  onSubmit={handleAddAddress}
                  className="rounded-2xl bg-[#F5F7FA] border border-[#E5E9F0] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 bloop-reveal"
                >
                  <input
                    type="text"
                    required
                    placeholder="Label (Home / Office)"
                    value={addrForm.label}
                    onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                    className="h-10 px-3 rounded-xl border border-[#E5E9F0] bg-white text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={addrForm.fullName}
                    onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                    className="h-10 px-3 rounded-xl border border-[#E5E9F0] bg-white text-sm"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone"
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                    className="h-10 px-3 rounded-xl border border-[#E5E9F0] bg-white text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Street Address"
                    value={addrForm.line1}
                    onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                    className="h-10 px-3 rounded-xl border border-[#E5E9F0] bg-white text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="City"
                    value={addrForm.city}
                    onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                    className="h-10 px-3 rounded-xl border border-[#E5E9F0] bg-white text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Province"
                      value={addrForm.province}
                      onChange={(e) => setAddrForm({ ...addrForm, province: e.target.value })}
                      className="h-10 px-3 rounded-xl border border-[#E5E9F0] bg-white text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Postal Code"
                      value={addrForm.postalCode}
                      onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                      className="h-10 px-3 rounded-xl border border-[#E5E9F0] bg-white text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2 flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddAddr(false)}
                      className="h-9 px-4 rounded-xl border border-[#E5E9F0] bg-white text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="h-9 px-4 rounded-xl bg-[#1E6BFF] text-white text-xs font-semibold">
                      Save Address
                    </button>
                  </div>
                </form>
              )}

              {user.addresses.length === 0 ? (
                <p className="text-sm text-slate-500">No saved addresses yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {user.addresses.map((addr) => (
                    <div key={addr.id} className="rounded-2xl border border-[#E5E9F0] p-4 flex justify-between gap-3">
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#0A1A3A]">{addr.label}</span>
                          {addr.isDefault && (
                            <span className="text-[11px] font-semibold text-[#1E6BFF] bg-blue-50 px-2 py-0.5 rounded-full">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-slate-700 font-medium">{addr.fullName} · {addr.phone}</p>
                        <p className="text-slate-500 text-xs">
                          {addr.line1}, {addr.city}, {addr.province} {addr.postalCode}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        aria-label="Delete address"
                        className="text-slate-400 hover:text-red-600 p-1 self-start cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-4">
              <h2 className="font-display font-semibold text-lg text-[#0A1A3A]">Order History</h2>
              {loadingOrders ? (
                <p className="text-sm text-slate-500">Loading your orders...</p>
              ) : orders.length === 0 ? (
                <div className="py-8 text-center space-y-3">
                  <p className="text-sm text-slate-500">You haven&apos;t placed any orders yet.</p>
                  <Link
                    to="/shop"
                    className="inline-flex items-center h-10 px-5 rounded-xl bloop-gradient text-white text-sm font-semibold"
                  >
                    Start Shopping
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="rounded-2xl border border-[#E5E9F0] p-4 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono font-semibold text-sm text-[#0A1A3A]">
                            {ord.orderNumber}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${ORDER_STATUS_COLORS[ord.status]}`}>
                            {ord.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {formatDate(ord.createdAt)} · {ord.items.length} {ord.items.length === 1 ? 'item' : 'items'} · {ord.paymentMethod}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="font-display font-bold text-base text-[#0A1A3A] tabular-nums">
                          {formatCurrency(ord.totalPrice)}
                        </span>
                        <Link
                          to={`/orders/${ord.id}`}
                          className="h-9 px-4 rounded-xl border border-[#1E6BFF] text-[#1E6BFF] text-xs font-semibold inline-flex items-center hover:bg-blue-50"
                        >
                          View / Track
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'password' && (
            <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
              <h2 className="font-display font-semibold text-lg text-[#0A1A3A]">Change Password</h2>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">New Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 chars, 1 letter & 1 number"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>
              <button
                type="submit"
                disabled={savingPass}
                className="h-11 px-6 rounded-xl bloop-gradient text-white font-semibold text-sm disabled:opacity-50 cursor-pointer"
              >
                {savingPass ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
