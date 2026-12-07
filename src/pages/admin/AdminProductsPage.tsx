import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { apiFetch } from '../../api/client';
import { ProductImage } from '../../components/common/ProductImage';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { useToast } from '../../context/ToastContext';
import type { Product } from '../../types';
import { CATEGORIES, formatCurrency } from '../../utils/format';

const PAGE_SIZE = 20;

export function AdminProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const loadProducts = () => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (search.trim()) qs.set('q', search.trim());
    if (category) qs.set('category', category);
    apiFetch<{ products: Product[] }>(`/admin/products?${qs.toString()}`)
      .then((res) => {
        setProducts(res.products);
        setPage(1);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(loadProducts, 200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, category]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/products/${deleteTarget.id}`, { method: 'DELETE' });
      showToast('Product deactivated', 'info');
      setDeleteTarget(null);
      loadProducts();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedProducts = products.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [currentPage]);

  return (
    <AdminLayout title="Manage Products">
      <div className="space-y-5">
        {/* Toolbar */}
        <div className="bg-white rounded-2xl border border-[#E5E9F0] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products or brand..."
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#E5E9F0] bg-[#F5F7FA] text-sm focus:outline-none focus:bg-white focus:border-[#1E6BFF]"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-10 px-3 rounded-xl border border-[#E5E9F0] bg-white text-sm"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {products.length} {products.length === 1 ? 'product' : 'products'}
            </span>
          </div>

          <Link
            to="/admin/products/new"
            className="h-10 px-4 rounded-xl bloop-gradient text-white text-sm font-semibold inline-flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </Link>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-[#E5E9F0] overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-[#E5E9F0] text-xs text-slate-500 bg-[#F5F7FA]">
                <th className="py-3 px-4 font-semibold">Product</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold text-right">Price</th>
                <th className="py-3 px-4 font-semibold text-right">Stock</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9F0]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    Loading products...
                  </td>
                </tr>
              ) : paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No matching products found.
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((prod) => {
                  const low = prod.stock <= prod.lowStockThreshold;
                  return (
                    <tr key={prod.id} className="hover:bg-[#F5F7FA]/60">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg border border-[#E5E9F0] bg-white p-1 shrink-0">
                            <ProductImage src={prod.images[0]} alt={prod.name} category={prod.category} lazy />
                          </div>
                          <div>
                            <p className="font-semibold text-[#0A1A3A]">{prod.name}</p>
                            <p className="text-xs text-slate-500">{prod.brand}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{prod.category}</td>
                      <td className="py-3 px-4 text-right font-semibold tabular-nums">
                        {formatCurrency(prod.price)}
                      </td>
                      <td className={`py-3 px-4 text-right font-semibold tabular-nums ${low ? 'text-red-600' : 'text-[#0A1A3A]'}`}>
                        {prod.stock}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            prod.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {prod.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            to={`/admin/products/${prod.id}/edit`}
                            aria-label={`Edit ${prod.name}`}
                            className="p-2 rounded-lg text-slate-500 hover:text-[#1E6BFF] hover:bg-blue-50"
                          >
                            <Pencil className="w-4 h-4" />
                          </Link>
                          {prod.isActive && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(prod)}
                              aria-label={`Delete ${prod.name}`}
                              className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {totalPages > 1 && (
            <div className="border-t border-[#E5E9F0] px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-[#F5F7FA]/50 text-xs text-slate-600">
              <span className="tabular-nums">
                Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, products.length)} of{' '}
                {products.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-8 px-3 rounded-lg border border-[#E5E9F0] bg-white font-semibold text-[#0A1A3A] disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <span className="font-semibold tabular-nums">
                  Page {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-8 px-3 rounded-lg border border-[#E5E9F0] bg-white font-semibold text-[#0A1A3A] disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <h2 className="font-display font-bold text-lg text-[#0A1A3A]">Deactivate Product?</h2>
            <p className="text-sm text-slate-600">
              This will hide <strong>{deleteTarget.name}</strong> from the storefront while preserving past order records.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-10 px-4 rounded-xl border border-[#E5E9F0] text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="h-10 px-4 rounded-xl bg-red-600 text-white text-sm font-semibold cursor-pointer"
              >
                Deactivate
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
