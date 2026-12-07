export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const getCache = new Map<string, { data: unknown; expiresAt: number }>();
const preloadedImages = new Set<string>();

export function invalidateApiCache(prefix?: string): void {
  if (!prefix) {
    getCache.clear();
    return;
  }
  for (const key of getCache.keys()) {
    if (key.startsWith(prefix)) {
      getCache.delete(key);
    }
  }
}

export function preloadImages(urls: Array<string | undefined | null>): void {
  if (typeof window === 'undefined') return;
  for (const raw of urls) {
    if (!raw || raw.startsWith('svg:') || preloadedImages.has(raw)) continue;
    if (preloadedImages.size > 300) {
      preloadedImages.clear();
    }
    preloadedImages.add(raw);
    const img = new window.Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.src = raw;
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const isFormData = options.body instanceof FormData;
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...((options.headers as Record<string, string>) || {}),
  };

  const res = await fetch(`/api${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const json = await res.json().catch(() => ({ success: false, message: 'Invalid server response' }));

  if (!res.ok || json.success === false) {
    throw new ApiError(json.message || 'Request failed', res.status);
  }

  if (method !== 'GET' && (path.startsWith('/products') || path.startsWith('/reviews') || path.startsWith('/admin/'))) {
    invalidateApiCache('/products');
  }

  return json.data as T;
}

export function getCachedApiData<T>(path: string): T | null {
  const entry = getCache.get(path);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    return null;
  }
  return entry.data as T;
}

export async function apiGetCached<T>(path: string, ttlMs = 30000): Promise<T> {
  const data = await apiFetch<T>(path);
  if (getCache.size > 80) {
    const firstKey = getCache.keys().next().value;
    if (firstKey) getCache.delete(firstKey);
  }
  getCache.set(path, { data, expiresAt: Date.now() + ttlMs });
  return data;
}
