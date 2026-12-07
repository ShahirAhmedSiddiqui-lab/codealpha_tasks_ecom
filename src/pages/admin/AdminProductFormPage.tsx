import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Link2, Loader2, Plus, Upload, X } from 'lucide-react';
import { apiFetch } from '../../api/client';
import { ProductImage } from '../../components/common/ProductImage';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { useToast } from '../../context/ToastContext';
import type { CategoryName, Product } from '../../types';
import { CATEGORIES } from '../../utils/format';

async function optimizeImageForUpload(file: File): Promise<File> {
  if (file.type === 'image/gif' || file.size <= 350 * 1024) {
    return file;
  }
  try {
    const bitmap = await createImageBitmap(file);
    const maxDim = 1000;
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const targetW = Math.max(1, Math.round(bitmap.width * scale));
    const targetH = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.drawImage(bitmap, 0, 0, targetW, targetH);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', 0.84)
    );
    if (!blob || blob.size >= file.size) {
      return file;
    }
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'product';
    return new File([blob], `${baseName}.webp`, { type: 'image/webp' });
  } catch {
    return file;
  }
}

export function AdminProductFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<CategoryName>('Electronics');
  const [price, setPrice] = useState('');
  const [comparePrice, setComparePrice] = useState('');
  const [stock, setStock] = useState('10');
  const [description, setDescription] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!id) return;
    apiFetch<{ product: Product }>(`/admin/products/${id}`)
      .then((res) => {
        const found = res.product;
        if (found) {
          setName(found.name);
          setBrand(found.brand);
          setCategory(found.category);
          setPrice(String(found.price));
          setComparePrice(found.comparePrice ? String(found.comparePrice) : '');
          setStock(String(found.stock));
          setDescription(found.description);
          setTagsText(found.tags.join(', '));
          setIsFeatured(found.isFeatured);
          setIsActive(found.isActive);
          setImages(found.images);
        }
      })
      .catch((err) => {
        showToast(err instanceof Error ? err.message : 'Unable to load product', 'error');
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const uploadFiles = async (fileList: File[]) => {
    if (fileList.length === 0) return;
    setUploadError('');

    if (images.length + fileList.length > 5) {
      const msg = 'Maximum 5 images per product';
      setUploadError(msg);
      showToast(msg, 'error');
      return;
    }

    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const rawFile of fileList) {
        if (rawFile.size > 10 * 1024 * 1024) {
          throw new Error(`"${rawFile.name}" exceeds the 10 MB limit`);
        }
        const fileToSend = await optimizeImageForUpload(rawFile);
        const formData = new FormData();
        formData.append('image', fileToSend);
        const res = await apiFetch<{ url: string }>('/uploads/image', {
          method: 'POST',
          body: formData,
        });
        uploadedUrls.push(res.url);
      }
      setImages((prev) => [...prev, ...uploadedUrls].slice(0, 5));
      showToast(uploadedUrls.length > 1 ? `${uploadedUrls.length} images uploaded` : 'Image uploaded');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Image upload failed';
      setUploadError(msg);
      showToast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    await uploadFiles(files);
  };

  const handleAddImageUrl = () => {
    setUploadError('');
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (images.length >= 5) {
      const msg = 'Maximum 5 images per product';
      setUploadError(msg);
      showToast(msg, 'error');
      return;
    }
    const isValidLocal =
      (trimmed.startsWith('/uploads/') ||
        trimmed.startsWith('/product-images/') ||
        trimmed.startsWith('/src/assets/images/')) &&
      !trimmed.includes('..');
    let isValidRemote = false;
    try {
      const parsed = new URL(trimmed);
      isValidRemote = parsed.protocol === 'https:';
    } catch {
      isValidRemote = false;
    }
    if (!isValidLocal && !isValidRemote) {
      const msg = 'Enter a valid image link starting with https:// or a local upload path';
      setUploadError(msg);
      showToast(msg, 'error');
      return;
    }
    setImages((prev) => [...prev, trimmed].slice(0, 5));
    setImageUrlInput('');
    showToast('Image URL added');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading) {
      showToast('Please wait for image upload to finish', 'info');
      return;
    }

    const parsedPrice = Number(price);
    const parsedStock = Number(stock);
    const parsedCompare = comparePrice.trim() ? Number(comparePrice) : null;

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      showToast('Please enter a valid selling price', 'error');
      return;
    }
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      showToast('Stock quantity must be a whole number 0 or greater', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        brand: brand.trim(),
        category,
        price: parsedPrice,
        comparePrice: parsedCompare,
        stock: parsedStock,
        description: description.trim(),
        tags: tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        isFeatured,
        isActive,
        images,
      };

      if (isEdit && id) {
        await apiFetch(`/products/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Product updated');
      } else {
        await apiFetch('/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Product created');
      }
      navigate('/admin/products');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title={isEdit ? 'Edit Product' : 'New Product'}>
      <div className="max-w-3xl space-y-5">
        <Link to="/admin/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E6BFF] hover:underline">
          <ChevronLeft className="w-4 h-4" />
          Back to Products
        </Link>

        {loading ? (
          <div className="bg-white rounded-2xl border border-[#E5E9F0] p-8 text-sm text-slate-500">Loading product...</div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-[#E5E9F0] p-5 sm:p-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Product Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sony WH-1000XM5 Wireless Headphones"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Brand</label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="e.g. Sony, Apple, Samsung"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CategoryName)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] bg-white text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Selling Price (Rs) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="any"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="4999"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm tabular-nums focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Original Compare Price (Rs)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={comparePrice}
                  onChange={(e) => setComparePrice(e.target.value)}
                  placeholder="Optional for % OFF badge"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm tabular-nums focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Stock Quantity *</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="1"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm tabular-nums focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="wireless, audio, deal"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Description *</label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Highlight specs, material, warranty, and key features..."
                  className="w-full p-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>
            </div>

            {/* Image Uploader & URL Input */}
            <div className="space-y-3 rounded-2xl border border-[#E5E9F0] bg-[#F8FAFC] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <label className="block text-xs font-semibold text-[#0A1A3A]">
                    Product Images ({images.length}/5)
                  </label>
                  <p className="text-[11px] text-slate-500">
                    Upload JPG, PNG, WEBP, AVIF, or GIF (up to 10 MB) or paste an image URL below
                  </p>
                </div>
                <label className="h-9 px-3.5 rounded-xl border border-[#E5E9F0] bg-white hover:bg-slate-50 text-xs font-semibold text-[#0A1A3A] inline-flex items-center gap-1.5 cursor-pointer shadow-xs">
                  {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1E6BFF]" /> : <Upload className="w-3.5 h-3.5 text-[#1E6BFF]" />}
                  <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/avif,image/gif,.jpg,.jpeg,.png,.webp,.avif,.gif"
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddImageUrl();
                      }
                    }}
                    placeholder="https://example.com/product-photo.webp"
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#E5E9F0] bg-white text-xs sm:text-sm focus:outline-none focus:border-[#1E6BFF]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="h-10 px-4 rounded-xl border border-[#1E6BFF] text-[#1E6BFF] hover:bg-blue-50 text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add URL
                </button>
              </div>

              {uploadError && (
                <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                  {uploadError}
                </p>
              )}

              {images.length > 0 && (
                <div className="flex flex-wrap gap-3 pt-1">
                  {images.map((img, idx) => (
                    <div key={`${img}-${idx}`} className="relative w-22 h-22 rounded-xl border border-[#E5E9F0] bg-white p-1.5">
                      <ProductImage src={img} alt={`Preview ${idx + 1}`} category={category} />
                      {idx === 0 && (
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-[#0A1A3A]/80 text-white text-[10px] font-semibold">
                          Cover
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove image"
                        className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center shadow cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-sm text-[#0A1A3A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#1E6BFF]"
                />
                <span>Feature in Trending Products on Home</span>
              </label>

              {isEdit && (
                <label className="inline-flex items-center gap-2 text-sm text-[#0A1A3A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 accent-[#1E6BFF]"
                  />
                  <span>Active on Storefront</span>
                </label>
              )}
            </div>

            <div className="pt-3 flex justify-end gap-3 border-t border-[#E5E9F0]">
              <Link
                to="/admin/products"
                className="h-11 px-5 rounded-xl border border-[#E5E9F0] text-sm font-semibold text-[#0A1A3A] inline-flex items-center"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving || uploading}
                className="h-11 px-6 rounded-xl bloop-gradient text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {isEdit ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  );
}
