import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import db from './db.js';
import {
  authRateLimit,
  authorize,
  clearAuthCookie,
  isSafeImageUrl,
  protect,
  setAuthCookie,
  signToken,
  verifyMutationOrigin,
  type AuthRequest,
} from './middleware.js';

const router = express.Router();

const CATEGORIES = ['Mobiles', 'Electronics', 'Fashion', 'Home & Living', 'Beauty', 'Groceries'] as const;
const VALID_ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'] as const;

const ALLOWED_IMAGE_MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/pjpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/avif': '.avif',
  'image/gif': '.gif',
  'image/bmp': '.bmp',
};

const ALLOWED_IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.jfif', '.png', '.webp', '.avif', '.gif', '.bmp']);

function detectImageFormatFromBuffer(buf: Buffer): '.jpg' | '.png' | '.webp' | '.gif' | '.avif' | '.bmp' | null {
  if (!buf || buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return '.jpg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return '.png';
  }
  // GIF: GIF87a or GIF89a
  const gifSig = buf.subarray(0, 6).toString('ascii');
  if (gifSig === 'GIF87a' || gifSig === 'GIF89a') {
    return '.gif';
  }
  // WEBP: RIFF....WEBP
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return '.webp';
  }
  // BMP: BM
  if (buf[0] === 0x42 && buf[1] === 0x4d) {
    return '.bmp';
  }
  // AVIF / ISO BMFF: ....ftypavif or ....ftypavis or ....ftypmif1 with avif compatible brand
  if (buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    const major = buf.subarray(8, 12).toString('ascii');
    if (major === 'avif' || major === 'avis') {
      return '.avif';
    }
    if (major === 'mif1' || major === 'miaf') {
      const boxHeader = buf.subarray(12, Math.min(buf.length, 48)).toString('ascii');
      if (boxHeader.includes('avif') || boxHeader.includes('avis')) {
        return '.avif';
      }
    }
  }
  return null;
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

const uploadsDir = path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const mime = (file.mimetype || '').toLowerCase();
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ALLOWED_IMAGE_MIME_TO_EXT[mime] || ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WEBP, AVIF, and GIF images under 10 MB are allowed'));
    }
  },
});

function getTaxRate(): number {
  const val = Number(process.env.TAX_RATE ?? 0.05);
  return Number.isFinite(val) && val >= 0 ? val : 0.05;
}

function getShippingFlat(): number {
  const val = Number(process.env.SHIPPING_FLAT ?? 200);
  return Number.isFinite(val) && val >= 0 ? val : 200;
}

function getFreeShippingThreshold(): number {
  const val = Number(process.env.FREE_SHIPPING_THRESHOLD ?? 2000);
  return Number.isFinite(val) && val >= 0 ? val : 2000;
}

function computeTotals(itemsPrice: number) {
  const shippingPrice = itemsPrice === 0 || itemsPrice >= getFreeShippingThreshold() ? 0 : getShippingFlat();
  const taxPrice = Math.round(itemsPrice * getTaxRate());
  const totalPrice = itemsPrice + shippingPrice + taxPrice;
  return {
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
    freeShippingThreshold: getFreeShippingThreshold(),
  };
}

function parseProduct(row: Record<string, unknown>) {
  return {
    ...row,
    images: JSON.parse((row.images as string) || '[]'),
    tags: JSON.parse((row.tags as string) || '[]'),
    isFeatured: Boolean(row.isFeatured),
    isActive: Boolean(row.isActive),
  };
}

function parseOrder(row: Record<string, unknown>) {
  return {
    ...row,
    items: JSON.parse((row.items as string) || '[]'),
    shippingAddress: JSON.parse((row.shippingAddress as string) || '{}'),
    paymentResult: JSON.parse((row.paymentResult as string) || '{}'),
    statusHistory: JSON.parse((row.statusHistory as string) || '[]'),
    isPaid: Boolean(row.isPaid),
  };
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function luhnCheck(num: string): boolean {
  const digits = num.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let alternate = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `BLP-${y}${m}${d}-${rand}`;
}

function recalculateProductRating(productId: string) {
  const stats = db
    .prepare('SELECT COUNT(*) as count, COALESCE(AVG(rating), 0) as avg FROM reviews WHERE productId = ?')
    .get(productId) as { count: number; avg: number };
  db.prepare('UPDATE products SET numReviews = ?, avgRating = ?, updatedAt = ? WHERE id = ?').run(
    stats.count,
    Math.round(stats.avg * 10) / 10,
    new Date().toISOString(),
    productId
  );
}

router.use(verifyMutationOrigin);

// Health check
router.get('/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok', time: new Date().toISOString() }, message: 'Healthy' });
});

// Store config / Deal of the Day end time
router.get('/store/config', (_req, res) => {
  const deal = db.prepare('SELECT value FROM settings WHERE key = ?').get('dealEndTime') as
    | { value: string }
    | undefined;
  let dealEndTime = deal?.value;
  if (!dealEndTime || new Date(dealEndTime).getTime() <= Date.now()) {
    dealEndTime = new Date(Date.now() + (8 * 3600 + 23 * 60 + 45) * 1000).toISOString();
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('dealEndTime', dealEndTime);
  }
  res.json({
    success: true,
    data: {
      dealEndTime,
      shippingFlat: getShippingFlat(),
      freeShippingThreshold: getFreeShippingThreshold(),
      taxRate: getTaxRate(),
    },
  });
});

// ==================== AUTH & ADMIN BOOTSTRAP ====================

router.get('/auth/admin-status', (_req, res) => {
  const adminRow = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
  const envPasscodeActive = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
  res.json({
    success: true,
    data: {
      hasAdmin: Boolean(adminRow),
      envPasscodeActive,
    },
  });
});

router.post('/auth/claim-admin', authRateLimit(10), async (req, res) => {
  const envPasscodeActive = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
  if (envPasscodeActive) {
    res.status(403).json({ success: false, message: 'Admin passcode is configured on server' });
    return;
  }

  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (name.length < 2 || name.length > 60) {
    res.status(422).json({ success: false, message: 'Name must be between 2 and 60 characters' });
    return;
  }
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(422).json({ success: false, message: 'Please enter a valid email address' });
    return;
  }
  if (password.length < 8 || password.length > 128 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    res.status(422).json({
      success: false,
      message: 'Password must be 8–128 characters and include 1 letter and 1 number',
    });
    return;
  }

  const hash = await bcrypt.hash(password, 10);
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  const claimTx = db.transaction(() => {
    const existingAdmin = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
    if (existingAdmin) {
      return { conflict: 'Admin account has already been claimed' } as const;
    }
    const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingEmail) {
      return { conflict: 'An account with this email already exists' } as const;
    }
    db.prepare(
      `INSERT INTO users (id, name, email, passwordHash, role, phone, avatarUrl, addresses, isActive, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, 'admin', '', '', '[]', 1, ?, ?)`
    ).run(id, name, email, hash, now, now);
    return { ok: true } as const;
  });

  const result = claimTx();
  if ('conflict' in result) {
    res.status(409).json({ success: false, message: result.conflict });
    return;
  }

  const token = signToken(id, 'admin');
  setAuthCookie(res, token);
  res.status(201).json({
    success: true,
    data: {
      user: { id, name, email, role: 'admin', phone: '', avatarUrl: '', addresses: [], isActive: true, createdAt: now },
    },
    message: 'Admin account created',
  });
});

router.post('/auth/admin-passcode', authRateLimit(10), (req, res) => {
  const configured = process.env.ADMIN_PASSCODE?.trim();
  if (!configured) {
    res.status(404).json({ success: false, message: 'Admin passcode login is not enabled' });
    return;
  }
  const provided = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
  const a = Buffer.from(provided);
  const b = Buffer.from(configured);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    res.status(401).json({ success: false, message: 'Invalid admin passcode' });
    return;
  }

  let admin = db
    .prepare("SELECT id, name, email, role, phone, avatarUrl, addresses, isActive, createdAt FROM users WHERE role = 'admin' LIMIT 1")
    .get() as Record<string, unknown> | undefined;

  if (!admin) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const randomHash = bcrypt.hashSync(crypto.randomBytes(24).toString('hex'), 10);
    db.prepare(
      `INSERT INTO users (id, name, email, passwordHash, role, phone, avatarUrl, addresses, isActive, createdAt, updatedAt)
       VALUES (?, 'Store Admin', 'admin@bloop.pk', ?, 'admin', '', '', '[]', 1, ?, ?)`
    ).run(id, randomHash, now, now);
    admin = db
      .prepare('SELECT id, name, email, role, phone, avatarUrl, addresses, isActive, createdAt FROM users WHERE id = ?')
      .get(id) as Record<string, unknown>;
  }

  const token = signToken(admin.id as string, 'admin');
  setAuthCookie(res, token);
  res.json({
    success: true,
    data: {
      user: {
        ...admin,
        addresses: JSON.parse((admin.addresses as string) || '[]'),
        isActive: Boolean(admin.isActive),
      },
    },
    message: 'Admin authenticated',
  });
});

router.post('/auth/register', authRateLimit(15), async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const confirmPassword = typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';

  if (name.length < 2 || name.length > 60) {
    res.status(422).json({ success: false, message: 'Name must be between 2 and 60 characters' });
    return;
  }
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(422).json({ success: false, message: 'Please enter a valid email address' });
    return;
  }
  if (password.length < 8 || password.length > 128 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    res.status(422).json({
      success: false,
      message: 'Password must be 8–128 characters with 1 letter and 1 number',
    });
    return;
  }
  if (confirmPassword && password !== confirmPassword) {
    res.status(422).json({ success: false, message: 'Passwords do not match' });
    return;
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    res.status(409).json({ success: false, message: 'An account with this email already exists' });
    return;
  }

  const hash = await bcrypt.hash(password, 10);
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO users (id, name, email, passwordHash, role, phone, avatarUrl, addresses, isActive, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, 'customer', '', '', '[]', 1, ?, ?)`
  ).run(id, name, email, hash, now, now);

  const token = signToken(id, 'customer');
  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    data: {
      user: {
        id,
        name,
        email,
        role: 'customer',
        phone: '',
        avatarUrl: '',
        addresses: [],
        isActive: true,
        createdAt: now,
      },
    },
    message: 'Welcome to Bloop!',
  });
});

router.post('/auth/login', authRateLimit(15), async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password || email.length > 120 || password.length > 128) {
    res.status(400).json({ success: false, message: 'Valid email and password are required' });
    return;
  }

  const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as
    | {
        id: string;
        name: string;
        email: string;
        passwordHash: string;
        role: 'customer' | 'admin';
        phone: string;
        avatarUrl: string;
        addresses: string;
        isActive: number;
        createdAt: string;
      }
    | undefined;

  if (!userRow) {
    res.status(401).json({ success: false, message: 'Invalid email or password' });
    return;
  }

  if (!userRow.isActive) {
    res.status(403).json({ success: false, message: 'This account has been deactivated. Contact support.' });
    return;
  }

  const valid = await bcrypt.compare(password, userRow.passwordHash);
  if (!valid) {
    res.status(401).json({ success: false, message: 'Invalid email or password' });
    return;
  }

  const token = signToken(userRow.id, userRow.role);
  setAuthCookie(res, token);

  res.json({
    success: true,
    data: {
      user: {
        id: userRow.id,
        name: userRow.name,
        email: userRow.email,
        role: userRow.role,
        phone: userRow.phone || '',
        avatarUrl: userRow.avatarUrl || '',
        addresses: JSON.parse(userRow.addresses || '[]'),
        isActive: Boolean(userRow.isActive),
        createdAt: userRow.createdAt,
      },
    },
    message: 'Logged in successfully',
  });
});

router.post('/auth/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, data: null, message: 'Logged out' });
});

router.get('/auth/me', protect, (req: AuthRequest, res) => {
  res.json({ success: true, data: { user: req.user } });
});

// ==================== USER PROFILE & ADDRESSES ====================

router.put('/users/profile', protect, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : req.user!.name;
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim().slice(0, 30) : req.user!.phone;
  let avatarUrl = req.user!.avatarUrl;
  if (typeof req.body?.avatarUrl === 'string') {
    if (req.body.avatarUrl === '') {
      avatarUrl = '';
    } else if (isSafeImageUrl(req.body.avatarUrl)) {
      avatarUrl = req.body.avatarUrl.trim();
    } else {
      res.status(422).json({ success: false, message: 'Invalid avatar URL' });
      return;
    }
  }

  if (name.length < 2 || name.length > 60) {
    res.status(422).json({ success: false, message: 'Name must be between 2 and 60 characters' });
    return;
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE users SET name = ?, phone = ?, avatarUrl = ?, updatedAt = ? WHERE id = ?').run(
    name,
    phone,
    avatarUrl,
    now,
    userId
  );

  res.json({
    success: true,
    data: { user: { ...req.user!, name, phone, avatarUrl } },
    message: 'Profile updated',
  });
});

router.put('/users/password', protect, async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (
    !currentPassword ||
    currentPassword.length > 128 ||
    newPassword.length < 8 ||
    newPassword.length > 128 ||
    !/[A-Za-z]/.test(newPassword) ||
    !/\d/.test(newPassword)
  ) {
    res.status(422).json({
      success: false,
      message: 'New password must be 8–128 characters with 1 letter and 1 number',
    });
    return;
  }

  const row = db.prepare('SELECT passwordHash FROM users WHERE id = ?').get(userId) as { passwordHash: string };
  const matches = await bcrypt.compare(currentPassword, row.passwordHash);
  if (!matches) {
    res.status(401).json({ success: false, message: 'Current password is incorrect' });
    return;
  }

  const hash = await bcrypt.hash(newPassword, 10);
  db.prepare('UPDATE users SET passwordHash = ?, updatedAt = ? WHERE id = ?').run(
    hash,
    new Date().toISOString(),
    userId
  );

  res.json({ success: true, data: null, message: 'Password updated successfully' });
});

router.post('/users/addresses', protect, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const addresses = [...req.user!.addresses];
  if (addresses.length >= 5) {
    res.status(400).json({ success: false, message: 'Maximum of 5 saved addresses allowed' });
    return;
  }

  const label = typeof req.body?.label === 'string' && req.body.label.trim() ? req.body.label.trim().slice(0, 30) : 'Home';
  const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim().slice(0, 80) : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim().slice(0, 30) : '';
  const line1 = typeof req.body?.line1 === 'string' ? req.body.line1.trim().slice(0, 200) : '';
  const city = typeof req.body?.city === 'string' ? req.body.city.trim().slice(0, 60) : '';
  const province = typeof req.body?.province === 'string' ? req.body.province.trim().slice(0, 60) : '';
  const postalCode = typeof req.body?.postalCode === 'string' ? req.body.postalCode.trim().slice(0, 20) : '';
  const isDefault = Boolean(req.body?.isDefault) || addresses.length === 0;

  if (!fullName || !phone || !line1 || !city || !province || !postalCode) {
    res.status(422).json({ success: false, message: 'All address fields are required' });
    return;
  }

  const nextAddresses = isDefault ? addresses.map((a) => ({ ...a, isDefault: false })) : addresses;
  const newAddr = {
    id: crypto.randomUUID(),
    label,
    fullName,
    phone,
    line1,
    city,
    province,
    postalCode,
    isDefault,
  };
  nextAddresses.push(newAddr);

  db.prepare('UPDATE users SET addresses = ?, updatedAt = ? WHERE id = ?').run(
    JSON.stringify(nextAddresses),
    new Date().toISOString(),
    userId
  );

  res.status(201).json({ success: true, data: { addresses: nextAddresses, address: newAddr }, message: 'Address saved' });
});

router.put('/users/addresses/:id', protect, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const addrId = req.params.id;
  const addresses = [...req.user!.addresses];
  const idx = addresses.findIndex((a) => a.id === addrId);
  if (idx === -1) {
    res.status(404).json({ success: false, message: 'Address not found' });
    return;
  }

  const updated = {
    ...addresses[idx],
    label: typeof req.body?.label === 'string' ? req.body.label.trim().slice(0, 30) : addresses[idx].label,
    fullName: typeof req.body?.fullName === 'string' ? req.body.fullName.trim().slice(0, 80) : addresses[idx].fullName,
    phone: typeof req.body?.phone === 'string' ? req.body.phone.trim().slice(0, 30) : addresses[idx].phone,
    line1: typeof req.body?.line1 === 'string' ? req.body.line1.trim().slice(0, 200) : addresses[idx].line1,
    city: typeof req.body?.city === 'string' ? req.body.city.trim().slice(0, 60) : addresses[idx].city,
    province: typeof req.body?.province === 'string' ? req.body.province.trim().slice(0, 60) : addresses[idx].province,
    postalCode: typeof req.body?.postalCode === 'string' ? req.body.postalCode.trim().slice(0, 20) : addresses[idx].postalCode,
    isDefault: req.body?.isDefault !== undefined ? Boolean(req.body.isDefault) : addresses[idx].isDefault,
  };

  if (
    !updated.label ||
    !updated.fullName ||
    !updated.phone ||
    !updated.line1 ||
    !updated.city ||
    !updated.province ||
    !updated.postalCode
  ) {
    res.status(422).json({ success: false, message: 'Address fields cannot be empty' });
    return;
  }

  const nextAddresses = addresses.map((a, i) => {
    if (i === idx) return updated;
    return updated.isDefault ? { ...a, isDefault: false } : a;
  });

  db.prepare('UPDATE users SET addresses = ?, updatedAt = ? WHERE id = ?').run(
    JSON.stringify(nextAddresses),
    new Date().toISOString(),
    userId
  );

  res.json({ success: true, data: { addresses: nextAddresses }, message: 'Address updated' });
});

router.delete('/users/addresses/:id', protect, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const addrId = req.params.id;
  const remaining = req.user!.addresses.filter((a) => a.id !== addrId);
  if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
    remaining[0].isDefault = true;
  }
  db.prepare('UPDATE users SET addresses = ?, updatedAt = ? WHERE id = ?').run(
    JSON.stringify(remaining),
    new Date().toISOString(),
    userId
  );
  res.json({ success: true, data: { addresses: remaining }, message: 'Address removed' });
});

// ==================== PRODUCTS & REVIEWS ====================

router.get('/products/featured', (_req, res) => {
  const trending = db
    .prepare('SELECT * FROM products WHERE isActive = 1 ORDER BY isFeatured DESC, soldCount DESC LIMIT 4')
    .all() as Array<Record<string, unknown>>;
  const dealProduct =
    (db
      .prepare("SELECT * FROM products WHERE isActive = 1 AND slug = 'anker-30w-nano-gan-charger-kit' LIMIT 1")
      .get() as Record<string, unknown> | undefined) ??
    (db
      .prepare('SELECT * FROM products WHERE isActive = 1 AND comparePrice > price ORDER BY soldCount DESC LIMIT 1')
      .get() as Record<string, unknown> | undefined);

  res.json({
    success: true,
    data: {
      trending: trending.map(parseProduct),
      dealProduct: dealProduct ? parseProduct(dealProduct) : null,
    },
  });
});

router.get('/products/suggestions', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
  if (!q) {
    res.json({ success: true, data: [] });
    return;
  }
  const like = `%${escapeLikePattern(q)}%`;
  const rows = db
    .prepare(
      `SELECT id, name, slug, brand, category, price, comparePrice, images, avgRating
       FROM products
       WHERE isActive = 1 AND (name LIKE ? ESCAPE '\\' OR brand LIKE ? ESCAPE '\\' OR tags LIKE ? ESCAPE '\\' OR category LIKE ? ESCAPE '\\')
       ORDER BY soldCount DESC
       LIMIT 5`
    )
    .all(like, like, like, like) as Array<Record<string, unknown>>;

  res.json({ success: true, data: rows.map(parseProduct) });
});

router.get('/products', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const minPrice = Number(req.query.minPrice);
  const maxPrice = Number(req.query.maxPrice);
  const rating = Number(req.query.rating);
  const inStock = req.query.inStock === 'true';
  const onSale = req.query.onSale === 'true';
  const sort = typeof req.query.sort === 'string' ? req.query.sort : 'newest';
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));

  const where: string[] = ['isActive = 1'];
  const params: Array<string | number> = [];

  if (q) {
    where.push("(name LIKE ? ESCAPE '\\' OR brand LIKE ? ESCAPE '\\' OR tags LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\')");
    const like = `%${escapeLikePattern(q)}%`;
    params.push(like, like, like, like);
  }
  if (category && CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
    where.push('category = ?');
    params.push(category);
  }
  if (!Number.isNaN(minPrice) && minPrice > 0) {
    where.push('price >= ?');
    params.push(minPrice);
  }
  if (!Number.isNaN(maxPrice) && maxPrice > 0) {
    where.push('price <= ?');
    params.push(maxPrice);
  }
  if (!Number.isNaN(rating) && rating > 0) {
    where.push('avgRating >= ?');
    params.push(rating);
  }
  if (inStock) {
    where.push('stock > 0');
  }
  if (onSale) {
    where.push('comparePrice IS NOT NULL AND comparePrice > price');
  }

  const whereClause = where.join(' AND ');

  let orderBy = 'createdAt DESC, soldCount DESC';
  if (sort === 'price_asc') orderBy = 'price ASC';
  else if (sort === 'price_desc') orderBy = 'price DESC';
  else if (sort === 'rating') orderBy = 'avgRating DESC, numReviews DESC';
  else if (sort === 'discount') orderBy = 'CASE WHEN comparePrice > price THEN (comparePrice - price) * 1.0 / comparePrice ELSE 0 END DESC';
  else if (sort === 'trending') orderBy = 'soldCount DESC';

  const countRow = db.prepare(`SELECT COUNT(*) as total FROM products WHERE ${whereClause}`).get(...params) as {
    total: number;
  };

  const offset = (page - 1) * limit;
  const rows = db
    .prepare(`SELECT * FROM products WHERE ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`)
    .all(...params, limit, offset) as Array<Record<string, unknown>>;

  res.json({
    success: true,
    data: {
      products: rows.map(parseProduct),
      total: countRow.total,
      page,
      pages: Math.max(1, Math.ceil(countRow.total / limit)),
      limit,
    },
  });
});

router.get('/products/:idOrSlug', (req, res) => {
  const idOrSlug = req.params.idOrSlug;
  const row = db
    .prepare('SELECT * FROM products WHERE isActive = 1 AND (id = ? OR slug = ?) LIMIT 1')
    .get(idOrSlug, idOrSlug) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ success: false, message: 'Product not found' });
    return;
  }

  const product = parseProduct(row);
  const related = db
    .prepare('SELECT * FROM products WHERE isActive = 1 AND category = ? AND id != ? ORDER BY soldCount DESC LIMIT 4')
    .all(row.category as string, row.id as string) as Array<Record<string, unknown>>;

  const reviews = db
    .prepare('SELECT * FROM reviews WHERE productId = ? ORDER BY createdAt DESC LIMIT 50')
    .all(row.id as string);

  res.json({
    success: true,
    data: {
      product,
      related: related.map(parseProduct),
      reviews,
    },
  });
});

router.post('/products', protect, authorize('admin'), (req: AuthRequest, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 160) : '';
  const description = typeof req.body?.description === 'string' ? req.body.description.trim().slice(0, 4000) : '';
  const rawBrand = typeof req.body?.brand === 'string' ? req.body.brand.trim().slice(0, 80) : '';
  const brand = rawBrand || 'Bloop';
  const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
  const price = Number(req.body?.price);
  const hasComparePrice =
    req.body?.comparePrice !== null &&
    req.body?.comparePrice !== undefined &&
    String(req.body.comparePrice).trim() !== '';
  const comparePrice = hasComparePrice ? Number(req.body.comparePrice) : null;
  const stock = Number(req.body?.stock);
  const lowStockThreshold = req.body?.lowStockThreshold ? Math.max(0, Math.floor(Number(req.body.lowStockThreshold))) : 5;
  const isFeatured = Boolean(req.body?.isFeatured);
  const tags = Array.isArray(req.body?.tags)
    ? req.body.tags
        .filter((t: unknown) => typeof t === 'string' && t.trim())
        .map((t: string) => t.trim().slice(0, 40))
        .slice(0, 20)
    : [];

  const rawImages = Array.isArray(req.body?.images) ? req.body.images : [];
  const trimmedImages = rawImages
    .filter((u: unknown): u is string => typeof u === 'string' && u.trim().length > 0)
    .map((u: string) => u.trim());
  const invalidImage = trimmedImages.find((u: string) => !isSafeImageUrl(u));
  if (invalidImage) {
    res.status(422).json({
      success: false,
      message: 'Image URLs must start with https://, /uploads/, or /product-images/',
    });
    return;
  }
  const images = trimmedImages.slice(0, 5);

  if (name.length < 2 || description.length < 5 || !CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
    res.status(422).json({ success: false, message: 'Valid name, description, and category are required' });
    return;
  }
  if (!Number.isFinite(price) || price < 0 || !Number.isFinite(stock) || stock < 0 || !Number.isInteger(stock)) {
    res.status(422).json({ success: false, message: 'Valid price and integer stock >= 0 are required' });
    return;
  }
  if (images.length === 0) {
    images.push('/src/assets/images/prod_flagship_phone_1796670006500.jpg');
  }

  let baseSlug = slugify(name);
  if (!baseSlug) baseSlug = 'product';
  const slugConflict = db.prepare('SELECT id FROM products WHERE slug = ?').get(baseSlug);
  const slug = slugConflict ? `${baseSlug}-${crypto.randomBytes(2).toString('hex')}` : baseSlug;

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO products (
      id, name, slug, description, brand, category, price, comparePrice,
      stock, lowStockThreshold, images, tags, avgRating, numReviews,
      soldCount, isFeatured, isActive, createdAt, updatedAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, ?, 1, ?, ?)`
  ).run(
    id,
    name,
    slug,
    description,
    brand,
    category,
    Math.round(price * 100) / 100,
    comparePrice && Number.isFinite(comparePrice) && comparePrice > price ? Math.round(comparePrice * 100) / 100 : null,
    stock,
    lowStockThreshold,
    JSON.stringify(images),
    JSON.stringify(tags),
    isFeatured ? 1 : 0,
    now,
    now
  );

  const created = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown>;
  res.status(201).json({ success: true, data: { product: parseProduct(created) }, message: 'Product created' });
});

router.put('/products/:id', protect, authorize('admin'), (req: AuthRequest, res) => {
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ success: false, message: 'Product not found' });
    return;
  }

  const name =
    typeof req.body?.name === 'string' && req.body.name.trim()
      ? req.body.name.trim().slice(0, 160)
      : (existing.name as string);
  const description =
    typeof req.body?.description === 'string' && req.body.description.trim()
      ? req.body.description.trim().slice(0, 4000)
      : (existing.description as string);
  const brand =
    typeof req.body?.brand === 'string' ? req.body.brand.trim().slice(0, 80) : (existing.brand as string);
  const category =
    typeof req.body?.category === 'string' && CATEGORIES.includes(req.body.category as (typeof CATEGORIES)[number])
      ? req.body.category
      : (existing.category as string);
  const price = req.body?.price !== undefined ? Number(req.body.price) : (existing.price as number);
  const comparePrice =
    req.body?.comparePrice !== undefined
      ? req.body.comparePrice
        ? Number(req.body.comparePrice)
        : null
      : (existing.comparePrice as number | null);
  const stock = req.body?.stock !== undefined ? Number(req.body.stock) : (existing.stock as number);
  const isFeatured = req.body?.isFeatured !== undefined ? Boolean(req.body.isFeatured) : Boolean(existing.isFeatured);
  const isActive = req.body?.isActive !== undefined ? Boolean(req.body.isActive) : Boolean(existing.isActive);

  if (!Number.isFinite(price) || price < 0 || !Number.isFinite(stock) || stock < 0 || !Number.isInteger(stock)) {
    res.status(422).json({ success: false, message: 'Price and stock must be valid non-negative numbers' });
    return;
  }

  let images = JSON.parse((existing.images as string) || '[]');
  if (Array.isArray(req.body?.images)) {
    const trimmedImages = req.body.images
      .filter((u: unknown): u is string => typeof u === 'string' && u.trim().length > 0)
      .map((u: string) => u.trim());
    const invalidImage = trimmedImages.find((u: string) => !isSafeImageUrl(u));
    if (invalidImage) {
      res.status(422).json({
        success: false,
        message: 'Image URLs must start with https://, /uploads/, or /product-images/',
      });
      return;
    }
    if (trimmedImages.length > 0) images = trimmedImages.slice(0, 5);
  }

  let tags = JSON.parse((existing.tags as string) || '[]');
  if (Array.isArray(req.body?.tags)) {
    tags = req.body.tags
      .filter((t: unknown) => typeof t === 'string' && t.trim())
      .map((t: string) => t.trim().slice(0, 40))
      .slice(0, 20);
  }

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE products SET name = ?, description = ?, brand = ?, category = ?, price = ?, comparePrice = ?,
     stock = ?, images = ?, tags = ?, isFeatured = ?, isActive = ?, updatedAt = ? WHERE id = ?`
  ).run(
    name,
    description,
    brand,
    category,
    price,
    comparePrice && comparePrice > price ? comparePrice : null,
    stock,
    JSON.stringify(images),
    JSON.stringify(tags),
    isFeatured ? 1 : 0,
    isActive ? 1 : 0,
    now,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as Record<string, unknown>;
  res.json({ success: true, data: { product: parseProduct(updated) }, message: 'Product updated' });
});

router.delete('/products/:id', protect, authorize('admin'), (req: AuthRequest, res) => {
  const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ success: false, message: 'Product not found' });
    return;
  }
  db.prepare('UPDATE products SET isActive = 0, updatedAt = ? WHERE id = ?').run(
    new Date().toISOString(),
    req.params.id
  );
  res.json({ success: true, data: null, message: 'Product deactivated' });
});

// ==================== IMAGE UPLOADS ====================

router.post('/uploads/image', protect, authRateLimit(30), upload.single('image'), (req: AuthRequest, res) => {
  if (!req.file || !req.file.buffer) {
    res.status(400).json({ success: false, message: 'No image file provided' });
    return;
  }
  const verifiedExt = detectImageFormatFromBuffer(req.file.buffer);
  if (!verifiedExt) {
    res.status(422).json({
      success: false,
      message: 'File content is not a valid JPG, PNG, WEBP, AVIF, BMP, or GIF image.',
    });
    return;
  }
  const filename = `${crypto.randomUUID()}${verifiedExt}`;
  const targetPath = path.resolve(uploadsDir, filename);
  if (!targetPath.startsWith(uploadsDir + path.sep)) {
    res.status(400).json({ success: false, message: 'Invalid file path' });
    return;
  }
  fs.writeFileSync(targetPath, req.file.buffer);
  res.status(201).json({
    success: true,
    data: { url: `/uploads/${filename}`, publicId: filename },
    message: 'Image uploaded',
  });
});

// ==================== REVIEWS ====================

router.get('/products/:id/reviews', (req, res) => {
  const reviews = db
    .prepare('SELECT * FROM reviews WHERE productId = ? ORDER BY createdAt DESC LIMIT 50')
    .all(req.params.id);
  res.json({ success: true, data: reviews });
});

router.post('/products/:id/reviews', protect, (req: AuthRequest, res) => {
  const productId = req.params.id;
  const userId = req.user!.id;
  const rating = Number(req.body?.rating);
  const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 100) : '';
  const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim().slice(0, 1000) : '';

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    res.status(422).json({ success: false, message: 'Rating must be an integer between 1 and 5' });
    return;
  }

  const product = db.prepare('SELECT id FROM products WHERE id = ? AND isActive = 1').get(productId);
  if (!product) {
    res.status(404).json({ success: false, message: 'Product not found' });
    return;
  }

  // Verify user has a Delivered order containing this product
  const deliveredOrders = db
    .prepare("SELECT items FROM orders WHERE userId = ? AND status = 'Delivered'")
    .all(userId) as Array<{ items: string }>;
  const hasPurchased = deliveredOrders.some((o) => {
    const items = JSON.parse(o.items || '[]') as Array<{ product: string }>;
    return items.some((i) => i.product === productId);
  });

  if (!hasPurchased) {
    res.status(403).json({
      success: false,
      message: 'Only customers with a delivered order for this product can leave a review',
    });
    return;
  }

  const existing = db.prepare('SELECT id FROM reviews WHERE userId = ? AND productId = ?').get(userId, productId);
  if (existing) {
    res.status(409).json({ success: false, message: 'You have already reviewed this product' });
    return;
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO reviews (id, userId, productId, userName, rating, title, comment, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, userId, productId, req.user!.name, rating, title, comment, now, now);

  recalculateProductRating(productId);
  const created = db.prepare('SELECT * FROM reviews WHERE id = ?').get(id);
  res.status(201).json({ success: true, data: { review: created }, message: 'Review published' });
});

router.put('/reviews/:id', protect, (req: AuthRequest, res) => {
  const existing = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id) as
    | { id: string; userId: string; productId: string; rating: number; title: string; comment: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ success: false, message: 'Review not found' });
    return;
  }
  if (existing.userId !== req.user!.id) {
    res.status(403).json({ success: false, message: 'You can only edit your own review' });
    return;
  }

  const rating = req.body?.rating !== undefined ? Number(req.body.rating) : existing.rating;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    res.status(422).json({ success: false, message: 'Rating must be between 1 and 5' });
    return;
  }
  const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 100) : existing.title;
  const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim().slice(0, 1000) : existing.comment;

  db.prepare('UPDATE reviews SET rating = ?, title = ?, comment = ?, updatedAt = ? WHERE id = ?').run(
    rating,
    title,
    comment,
    new Date().toISOString(),
    existing.id
  );
  recalculateProductRating(existing.productId);
  const updated = db.prepare('SELECT * FROM reviews WHERE id = ?').get(existing.id);
  res.json({ success: true, data: { review: updated }, message: 'Review updated' });
});

router.delete('/reviews/:id', protect, (req: AuthRequest, res) => {
  const existing = db.prepare('SELECT id, userId, productId FROM reviews WHERE id = ?').get(req.params.id) as
    | { id: string; userId: string; productId: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ success: false, message: 'Review not found' });
    return;
  }
  if (existing.userId !== req.user!.id && req.user!.role !== 'admin') {
    res.status(403).json({ success: false, message: 'Not authorized to delete this review' });
    return;
  }
  db.prepare('DELETE FROM reviews WHERE id = ?').run(existing.id);
  recalculateProductRating(existing.productId);
  res.json({ success: true, data: null, message: 'Review deleted' });
});

// ==================== CART & WISHLIST ====================

function getHydratedCart(userId: string) {
  const row = db.prepare('SELECT items FROM carts WHERE userId = ?').get(userId) as { items: string } | undefined;
  const rawItems: Array<{ productId: string; quantity: number }> = row ? JSON.parse(row.items || '[]') : [];
  const hydrated = [];
  const validStored: Array<{ productId: string; quantity: number }> = [];

  for (const item of rawItems) {
    const product = db
      .prepare('SELECT id, name, slug, brand, category, price, comparePrice, stock, images, isActive FROM products WHERE id = ?')
      .get(item.productId) as Record<string, unknown> | undefined;
    if (!product || !product.isActive || (product.stock as number) <= 0) continue;
    const cappedQty = Math.min(Math.max(1, item.quantity), Math.min(product.stock as number, 10));
    validStored.push({ productId: item.productId, quantity: cappedQty });
    hydrated.push({
      productId: item.productId,
      quantity: cappedQty,
      product: parseProduct(product),
    });
  }

  if (validStored.length !== rawItems.length) {
    db.prepare('INSERT OR REPLACE INTO carts (userId, items, updatedAt) VALUES (?, ?, ?)').run(
      userId,
      JSON.stringify(validStored),
      new Date().toISOString()
    );
  }

  const itemsPrice = hydrated.reduce((sum, i) => sum + (i.product as unknown as { price: number }).price * i.quantity, 0);
  return {
    items: hydrated,
    summary: computeTotals(itemsPrice),
  };
}

router.get('/cart', protect, (req: AuthRequest, res) => {
  res.json({ success: true, data: getHydratedCart(req.user!.id) });
});

router.post('/cart/items', protect, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const productId = typeof req.body?.productId === 'string' ? req.body.productId : '';
  const quantity = Math.max(1, Math.min(10, Math.floor(Number(req.body?.quantity) || 1)));

  const product = db.prepare('SELECT id, stock, isActive FROM products WHERE id = ?').get(productId) as
    | { id: string; stock: number; isActive: number }
    | undefined;
  if (!product || !product.isActive) {
    res.status(404).json({ success: false, message: 'Product is unavailable' });
    return;
  }
  if (product.stock <= 0) {
    res.status(400).json({ success: false, message: 'Product is out of stock' });
    return;
  }

  const row = db.prepare('SELECT items FROM carts WHERE userId = ?').get(userId) as { items: string } | undefined;
  const items: Array<{ productId: string; quantity: number }> = row ? JSON.parse(row.items || '[]') : [];
  const existingIdx = items.findIndex((i) => i.productId === productId);
  const maxAllowed = Math.min(product.stock, 10);

  if (existingIdx >= 0) {
    items[existingIdx].quantity = Math.min(maxAllowed, items[existingIdx].quantity + quantity);
  } else {
    items.push({ productId, quantity: Math.min(maxAllowed, quantity) });
  }

  db.prepare('INSERT OR REPLACE INTO carts (userId, items, updatedAt) VALUES (?, ?, ?)').run(
    userId,
    JSON.stringify(items),
    new Date().toISOString()
  );

  res.json({ success: true, data: getHydratedCart(userId), message: 'Added to your Bloop cart' });
});

router.put('/cart/items/:productId', protect, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const productId = req.params.productId;
  const quantity = Math.floor(Number(req.body?.quantity));

  if (Number.isNaN(quantity) || quantity < 1) {
    res.status(422).json({ success: false, message: 'Quantity must be at least 1' });
    return;
  }

  const product = db.prepare('SELECT stock, isActive FROM products WHERE id = ?').get(productId) as
    | { stock: number; isActive: number }
    | undefined;
  if (!product || !product.isActive || product.stock <= 0) {
    res.status(400).json({ success: false, message: 'Product is no longer available' });
    return;
  }

  const row = db.prepare('SELECT items FROM carts WHERE userId = ?').get(userId) as { items: string } | undefined;
  const items: Array<{ productId: string; quantity: number }> = row ? JSON.parse(row.items || '[]') : [];
  const idx = items.findIndex((i) => i.productId === productId);
  if (idx === -1) {
    res.status(404).json({ success: false, message: 'Item not in cart' });
    return;
  }

  const maxAllowed = Math.min(product.stock, 10);
  items[idx].quantity = Math.min(maxAllowed, quantity);

  db.prepare('INSERT OR REPLACE INTO carts (userId, items, updatedAt) VALUES (?, ?, ?)').run(
    userId,
    JSON.stringify(items),
    new Date().toISOString()
  );

  res.json({ success: true, data: getHydratedCart(userId), message: 'Cart updated' });
});

router.delete('/cart/items/:productId', protect, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const row = db.prepare('SELECT items FROM carts WHERE userId = ?').get(userId) as { items: string } | undefined;
  const items: Array<{ productId: string; quantity: number }> = row ? JSON.parse(row.items || '[]') : [];
  const filtered = items.filter((i) => i.productId !== req.params.productId);

  db.prepare('INSERT OR REPLACE INTO carts (userId, items, updatedAt) VALUES (?, ?, ?)').run(
    userId,
    JSON.stringify(filtered),
    new Date().toISOString()
  );

  res.json({ success: true, data: getHydratedCart(userId), message: 'Item removed' });
});

router.delete('/cart', protect, (req: AuthRequest, res) => {
  db.prepare('INSERT OR REPLACE INTO carts (userId, items, updatedAt) VALUES (?, ?, ?)').run(
    req.user!.id,
    '[]',
    new Date().toISOString()
  );
  res.json({ success: true, data: getHydratedCart(req.user!.id), message: 'Cart cleared' });
});

router.post('/cart/merge', protect, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const guestItems = Array.isArray(req.body?.items) ? req.body.items.slice(0, 50) : [];
  const row = db.prepare('SELECT items FROM carts WHERE userId = ?').get(userId) as { items: string } | undefined;
  const merged: Array<{ productId: string; quantity: number }> = row ? JSON.parse(row.items || '[]') : [];

  for (const g of guestItems) {
    if (!g || typeof g.productId !== 'string') continue;
    const qty = Math.max(1, Math.min(10, Math.floor(Number(g.quantity) || 1)));
    const product = db.prepare('SELECT stock, isActive FROM products WHERE id = ?').get(g.productId) as
      | { stock: number; isActive: number }
      | undefined;
    if (!product || !product.isActive || product.stock <= 0) continue;
    const maxAllowed = Math.min(product.stock, 10);

    const idx = merged.findIndex((m) => m.productId === g.productId);
    if (idx >= 0) {
      merged[idx].quantity = Math.min(maxAllowed, merged[idx].quantity + qty);
    } else {
      merged.push({ productId: g.productId, quantity: Math.min(maxAllowed, qty) });
    }
  }

  db.prepare('INSERT OR REPLACE INTO carts (userId, items, updatedAt) VALUES (?, ?, ?)').run(
    userId,
    JSON.stringify(merged),
    new Date().toISOString()
  );

  res.json({ success: true, data: getHydratedCart(userId), message: 'Cart merged' });
});

router.get('/wishlist', protect, (req: AuthRequest, res) => {
  const row = db.prepare('SELECT productIds FROM wishlists WHERE userId = ?').get(req.user!.id) as
    | { productIds: string }
    | undefined;
  const ids: string[] = row ? JSON.parse(row.productIds || '[]') : [];
  const products = ids
    .map((id) => db.prepare('SELECT * FROM products WHERE id = ? AND isActive = 1').get(id) as Record<string, unknown> | undefined)
    .filter((p): p is Record<string, unknown> => Boolean(p))
    .map(parseProduct);

  res.json({ success: true, data: { products, productIds: products.map((p) => (p as Record<string, unknown>).id) } });
});

router.post('/wishlist/:productId', protect, (req: AuthRequest, res) => {
  const productId = req.params.productId;
  const product = db.prepare('SELECT id FROM products WHERE id = ? AND isActive = 1').get(productId);
  if (!product) {
    res.status(404).json({ success: false, message: 'Product not found' });
    return;
  }
  const row = db.prepare('SELECT productIds FROM wishlists WHERE userId = ?').get(req.user!.id) as
    | { productIds: string }
    | undefined;
  const ids: string[] = row ? JSON.parse(row.productIds || '[]') : [];
  if (!ids.includes(productId)) ids.push(productId);

  db.prepare('INSERT OR REPLACE INTO wishlists (userId, productIds, updatedAt) VALUES (?, ?, ?)').run(
    req.user!.id,
    JSON.stringify(ids),
    new Date().toISOString()
  );

  res.json({ success: true, data: { productIds: ids }, message: 'Saved to Wishlist' });
});

router.delete('/wishlist/:productId', protect, (req: AuthRequest, res) => {
  const row = db.prepare('SELECT productIds FROM wishlists WHERE userId = ?').get(req.user!.id) as
    | { productIds: string }
    | undefined;
  const ids: string[] = row ? JSON.parse(row.productIds || '[]') : [];
  const nextIds = ids.filter((id) => id !== req.params.productId);

  db.prepare('INSERT OR REPLACE INTO wishlists (userId, productIds, updatedAt) VALUES (?, ?, ?)').run(
    req.user!.id,
    JSON.stringify(nextIds),
    new Date().toISOString()
  );

  res.json({ success: true, data: { productIds: nextIds }, message: 'Removed from Wishlist' });
});

// ==================== ORDERS & DEMO CARD PAYMENT ====================

router.post('/orders/summary', protect, (req: AuthRequest, res) => {
  const cart = getHydratedCart(req.user!.id);
  res.json({ success: true, data: cart.summary });
});

router.post('/payments/fake-card', protect, (req: AuthRequest, res) => {
  const holder = typeof req.body?.cardHolder === 'string' ? req.body.cardHolder.trim() : '';
  const number = typeof req.body?.cardNumber === 'string' ? req.body.cardNumber.replace(/\s+/g, '') : '';
  const expiry = typeof req.body?.expiry === 'string' ? req.body.expiry.trim() : '';
  const cvv = typeof req.body?.cvv === 'string' ? req.body.cvv.trim() : '';

  if (holder.length < 2) {
    res.status(422).json({ success: false, message: 'Card holder name is required' });
    return;
  }
  if (!/^\d{13,19}$/.test(number) || !luhnCheck(number)) {
    res.status(422).json({ success: false, message: 'Invalid card number' });
    return;
  }
  const expMatch = expiry.match(/^(\d{2})\/(\d{2})$/);
  if (!expMatch) {
    res.status(422).json({ success: false, message: 'Expiry must be in MM/YY format' });
    return;
  }
  const expMonth = Number(expMatch[1]);
  const expYear = 2000 + Number(expMatch[2]);
  const now = new Date();
  if (expMonth < 1 || expMonth > 12 || expYear < now.getFullYear() || (expYear === now.getFullYear() && expMonth < now.getMonth() + 1)) {
    res.status(422).json({ success: false, message: 'Card is expired' });
    return;
  }
  if (!/^\d{3}$/.test(cvv)) {
    res.status(422).json({ success: false, message: 'CVV must be 3 digits' });
    return;
  }

  // Test declined card per PRD FR-ORD-03
  if (number === '4000000000000002') {
    res.status(402).json({
      success: false,
      message: 'Card declined by demo issuer. Please try another card or Cash on Delivery.',
    });
    return;
  }

  const brand = number.startsWith('5') ? 'Mastercard' : 'Visa';
  res.json({
    success: true,
    data: {
      status: 'paid',
      cardBrand: brand,
      last4: number.slice(-4),
      transactionId: `TXN-DEMO-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    },
    message: 'Demo card authorized',
  });
});

router.post('/orders', protect, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const paymentMethod = req.body?.paymentMethod === 'CARD' ? 'CARD' : 'COD';
  const addr = req.body?.shippingAddress;
  const saveAddress = Boolean(req.body?.saveAddress);

  if (
    !addr ||
    typeof addr.fullName !== 'string' ||
    !addr.fullName.trim() ||
    typeof addr.phone !== 'string' ||
    !addr.phone.trim() ||
    typeof addr.line1 !== 'string' ||
    !addr.line1.trim() ||
    typeof addr.city !== 'string' ||
    !addr.city.trim() ||
    typeof addr.province !== 'string' ||
    !addr.province.trim() ||
    typeof addr.postalCode !== 'string' ||
    !addr.postalCode.trim()
  ) {
    res.status(422).json({ success: false, message: 'Complete shipping address is required' });
    return;
  }

  const cleanAddress = {
    fullName: addr.fullName.trim().slice(0, 80),
    phone: addr.phone.trim().slice(0, 30),
    line1: addr.line1.trim().slice(0, 200),
    city: addr.city.trim().slice(0, 60),
    province: addr.province.trim().slice(0, 60),
    postalCode: addr.postalCode.trim().slice(0, 20),
  };

  let paymentResult: Record<string, unknown> = { status: 'pending' };
  let isPaid = 0;
  let paidAt: string | null = null;

  if (paymentMethod === 'CARD') {
    const card = req.body?.cardDetails;
    const number = typeof card?.cardNumber === 'string' ? card.cardNumber.replace(/\s+/g, '') : '';
    const holder = typeof card?.cardHolder === 'string' ? card.cardHolder.trim() : '';
    const expiry = typeof card?.expiry === 'string' ? card.expiry.trim() : '';
    const cvv = typeof card?.cvv === 'string' ? card.cvv.trim() : '';

    if (holder.length < 2 || !luhnCheck(number) || !/^\d{3}$/.test(cvv)) {
      res.status(422).json({ success: false, message: 'Valid demo card details are required' });
      return;
    }
    const expMatch = expiry.match(/^(\d{2})\/(\d{2})$/);
    if (!expMatch) {
      res.status(422).json({ success: false, message: 'Valid expiry MM/YY is required' });
      return;
    }
    const expMonth = Number(expMatch[1]);
    const expYear = 2000 + Number(expMatch[2]);
    const nowD = new Date();
    if (expMonth < 1 || expMonth > 12 || expYear < nowD.getFullYear() || (expYear === nowD.getFullYear() && expMonth < nowD.getMonth() + 1)) {
      res.status(422).json({ success: false, message: 'Card is expired' });
      return;
    }
    if (number === '4000000000000002') {
      res.status(402).json({
        success: false,
        message: 'Card declined by demo issuer. No order was placed.',
      });
      return;
    }

    const brand = number.startsWith('5') ? 'Mastercard' : 'Visa';
    isPaid = 1;
    paidAt = new Date().toISOString();
    paymentResult = {
      status: 'paid',
      cardBrand: brand,
      last4: number.slice(-4),
      transactionId: `TXN-DEMO-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    };
  }

  const placeOrderTx = db.transaction(() => {
    const cartRow = db.prepare('SELECT items FROM carts WHERE userId = ?').get(userId) as { items: string } | undefined;
    const cartItems: Array<{ productId: string; quantity: number }> = cartRow ? JSON.parse(cartRow.items || '[]') : [];
    if (cartItems.length === 0) {
      return { error: 'Your cart is empty', status: 400 } as const;
    }

    const orderItems = [];
    let itemsPrice = 0;

    for (const ci of cartItems) {
      const product = db
        .prepare('SELECT id, name, price, stock, images, isActive FROM products WHERE id = ?')
        .get(ci.productId) as
        | { id: string; name: string; price: number; stock: number; images: string; isActive: number }
        | undefined;

      if (!product || !product.isActive) {
        return { error: `An item in your cart is no longer available`, status: 400 } as const;
      }
      if (product.stock < ci.quantity) {
        return {
          error: `"${product.name}" only has ${product.stock} left in stock. Please adjust your cart.`,
          status: 409,
        } as const;
      }

      const updateResult = db
        .prepare('UPDATE products SET stock = stock - ?, soldCount = soldCount + ?, updatedAt = ? WHERE id = ? AND stock >= ?')
        .run(ci.quantity, ci.quantity, new Date().toISOString(), product.id, ci.quantity);

      if (updateResult.changes === 0) {
        return { error: `Insufficient stock for "${product.name}"`, status: 409 } as const;
      }

      const imgs = JSON.parse(product.images || '[]');
      orderItems.push({
        product: product.id,
        name: product.name,
        image: imgs[0] || 'svg:smartphone-azure',
        price: product.price,
        quantity: ci.quantity,
      });
      itemsPrice += product.price * ci.quantity;
    }

    const totals = computeTotals(itemsPrice);
    const orderId = crypto.randomUUID();
    const orderNumber = generateOrderNumber();
    const now = new Date().toISOString();
    const statusHistory = [{ status: 'Pending', changedBy: userId, at: now }];

    db.prepare(
      `INSERT INTO orders (
        id, orderNumber, userId, items, shippingAddress, paymentMethod, paymentResult,
        itemsPrice, shippingPrice, taxPrice, totalPrice, status, statusHistory,
        isPaid, paidAt, deliveredAt, cancelledAt, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?, NULL, NULL, ?, ?)`
    ).run(
      orderId,
      orderNumber,
      userId,
      JSON.stringify(orderItems),
      JSON.stringify(cleanAddress),
      paymentMethod,
      JSON.stringify(paymentResult),
      totals.itemsPrice,
      totals.shippingPrice,
      totals.taxPrice,
      totals.totalPrice,
      JSON.stringify(statusHistory),
      isPaid,
      paidAt,
      now,
      now
    );

    // Clear user's cart
    db.prepare('INSERT OR REPLACE INTO carts (userId, items, updatedAt) VALUES (?, ?, ?)').run(userId, '[]', now);

    // Optionally save shipping address to profile
    if (saveAddress) {
      const userAddresses = [...req.user!.addresses];
      if (userAddresses.length < 5) {
        const exists = userAddresses.some(
          (a) => a.line1.toLowerCase() === cleanAddress.line1.toLowerCase() && a.postalCode === cleanAddress.postalCode
        );
        if (!exists) {
          userAddresses.push({
            id: crypto.randomUUID(),
            label: 'Saved',
            ...cleanAddress,
            isDefault: userAddresses.length === 0,
          });
          db.prepare('UPDATE users SET addresses = ?, updatedAt = ? WHERE id = ?').run(
            JSON.stringify(userAddresses),
            now,
            userId
          );
        }
      }
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Record<string, unknown>;
    return { order: parseOrder(order) } as const;
  });

  const result = placeOrderTx();
  if ('error' in result) {
    res.status(result.status ?? 400).json({ success: false, message: result.error });
    return;
  }

  res.status(201).json({ success: true, data: { order: result.order }, message: 'Order placed successfully!' });
});

router.get('/orders/my', protect, (req: AuthRequest, res) => {
  const rows = db
    .prepare('SELECT * FROM orders WHERE userId = ? ORDER BY createdAt DESC LIMIT 50')
    .all(req.user!.id) as Array<Record<string, unknown>>;
  res.json({ success: true, data: { orders: rows.map(parseOrder) } });
});

router.get('/orders/:id', protect, (req: AuthRequest, res) => {
  const row = db
    .prepare('SELECT * FROM orders WHERE id = ? OR orderNumber = ? LIMIT 1')
    .get(req.params.id, req.params.id) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ success: false, message: 'Order not found' });
    return;
  }
  if (row.userId !== req.user!.id && req.user!.role !== 'admin') {
    res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    return;
  }

  const customer = db.prepare('SELECT name, email, phone FROM users WHERE id = ?').get(row.userId as string) as
    | { name: string; email: string; phone: string }
    | undefined;

  // Check which products the user has already reviewed
  const userReviews = db
    .prepare('SELECT productId FROM reviews WHERE userId = ?')
    .all(row.userId as string) as Array<{ productId: string }>;

  res.json({
    success: true,
    data: {
      order: parseOrder(row),
      customer: customer || null,
      reviewedProductIds: userReviews.map((r) => r.productId),
    },
  });
});

router.put('/orders/:id/cancel', protect, (req: AuthRequest, res) => {
  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id) as
    | Record<string, unknown>
    | undefined;
  if (!row) {
    res.status(404).json({ success: false, message: 'Order not found' });
    return;
  }
  if (row.userId !== req.user!.id) {
    res.status(403).json({ success: false, message: 'Not authorized to cancel this order' });
    return;
  }
  if (row.status !== 'Pending') {
    res.status(400).json({ success: false, message: 'Only Pending orders can be cancelled' });
    return;
  }

  const cancelTx = db.transaction(() => {
    const now = new Date().toISOString();
    const items = JSON.parse((row.items as string) || '[]') as Array<{ product: string; quantity: number }>;
    for (const item of items) {
      db.prepare('UPDATE products SET stock = stock + ?, soldCount = MAX(0, soldCount - ?), updatedAt = ? WHERE id = ?').run(
        item.quantity,
        item.quantity,
        now,
        item.product
      );
    }
    const history = JSON.parse((row.statusHistory as string) || '[]');
    history.push({ status: 'Cancelled', changedBy: req.user!.id, at: now });
    db.prepare("UPDATE orders SET status = 'Cancelled', statusHistory = ?, cancelledAt = ?, updatedAt = ? WHERE id = ?").run(
      JSON.stringify(history),
      now,
      now,
      row.id
    );
  });

  cancelTx();
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(row.id) as Record<string, unknown>;
  res.json({ success: true, data: { order: parseOrder(updated) }, message: 'Order cancelled and stock restored' });
});

// ==================== ADMIN ENDPOINTS ====================

router.get('/admin/stats', protect, authorize('admin'), (req: AuthRequest, res) => {
  const days = req.query.range === '7' ? 7 : req.query.range === '30' ? 30 : 0;
  const dateCutoff = days > 0 ? new Date(Date.now() - days * 86400000).toISOString() : null;

  const ordersQuery = dateCutoff
    ? db.prepare('SELECT * FROM orders WHERE createdAt >= ? ORDER BY createdAt DESC').all(dateCutoff)
    : db.prepare('SELECT * FROM orders ORDER BY createdAt DESC').all();
  const orders = (ordersQuery as Array<Record<string, unknown>>).map(parseOrder);

  const nonCancelled = orders.filter((o) => (o as Record<string, unknown>).status !== 'Cancelled');
  const totalSales = nonCancelled.reduce((sum, o) => sum + ((o as Record<string, unknown>).totalPrice as number), 0);

  const totalUsersRow = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  const totalProductsRow = db.prepare('SELECT COUNT(*) as count FROM products WHERE isActive = 1').get() as {
    count: number;
  };
  const lowStockCountRow = db
    .prepare('SELECT COUNT(*) as count FROM products WHERE isActive = 1 AND stock <= lowStockThreshold')
    .get() as { count: number };

  // Sales last 7 days chart
  const salesLast7Days: Array<{ date: string; label: string; sales: number; orders: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const isoDay = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayOrders = nonCancelled.filter((o) => ((o as Record<string, unknown>).createdAt as string).slice(0, 10) === isoDay);
    salesLast7Days.push({
      date: isoDay,
      label,
      sales: dayOrders.reduce((s, o) => s + ((o as Record<string, unknown>).totalPrice as number), 0),
      orders: dayOrders.length,
    });
  }

  // Orders by status
  const statusCounts: Record<string, number> = { Pending: 0, Processing: 0, Shipped: 0, Delivered: 0, Cancelled: 0 };
  for (const o of orders) {
    const st = (o as Record<string, unknown>).status as string;
    statusCounts[st] = (statusCounts[st] || 0) + 1;
  }

  const recentOrders = orders.slice(0, 5).map((o) => {
    const rec = o as Record<string, unknown>;
    const user = db.prepare('SELECT name, email FROM users WHERE id = ?').get(rec.userId as string) as
      | { name: string; email: string }
      | undefined;
    return { ...rec, customerName: user?.name || 'Customer', customerEmail: user?.email || '' };
  });

  const topProducts = (
    db.prepare('SELECT * FROM products WHERE isActive = 1 ORDER BY soldCount DESC LIMIT 5').all() as Array<
      Record<string, unknown>
    >
  ).map(parseProduct);

  res.json({
    success: true,
    data: {
      totalSales,
      totalOrders: orders.length,
      totalUsers: totalUsersRow.count,
      totalProducts: totalProductsRow.count,
      lowStockCount: lowStockCountRow.count,
      salesLast7Days,
      statusCounts,
      recentOrders,
      topProducts,
    },
  });
});

router.get('/admin/low-stock', protect, authorize('admin'), (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM products WHERE isActive = 1 AND stock <= lowStockThreshold ORDER BY stock ASC')
    .all() as Array<Record<string, unknown>>;
  res.json({ success: true, data: { products: rows.map(parseProduct) } });
});

router.get('/admin/products/:id', protect, authorize('admin'), (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ success: false, message: 'Product not found' });
    return;
  }
  res.json({ success: true, data: { product: parseProduct(row) } });
});

router.get('/admin/products', protect, authorize('admin'), (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const where: string[] = ['1=1'];
  const params: Array<string> = [];

  if (q) {
    where.push("(name LIKE ? ESCAPE '\\' OR brand LIKE ? ESCAPE '\\')");
    const like = `%${escapeLikePattern(q)}%`;
    params.push(like, like);
  }
  if (category && CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
    where.push('category = ?');
    params.push(category);
  }

  const rows = db
    .prepare(`SELECT * FROM products WHERE ${where.join(' AND ')} ORDER BY createdAt DESC, soldCount DESC LIMIT 500`)
    .all(...params) as Array<Record<string, unknown>>;

  res.json({ success: true, data: { products: rows.map(parseProduct), total: rows.length } });
});

router.get('/admin/orders', protect, authorize('admin'), (req, res) => {
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100).toLowerCase() : '';
  const rows = db
    .prepare(
      `SELECT o.*, u.name as customerName, u.email as customerEmail
       FROM orders o LEFT JOIN users u ON o.userId = u.id
       ORDER BY o.createdAt DESC LIMIT 50`
    )
    .all() as Array<Record<string, unknown>>;

  let filtered = rows.map((r) => ({ ...parseOrder(r), customerName: r.customerName, customerEmail: r.customerEmail }));
  if (status && status !== 'All') {
    filtered = filtered.filter((o) => (o as Record<string, unknown>).status === status);
  }
  if (q) {
    filtered = filtered.filter((o) => {
      const rec = o as Record<string, unknown>;
      return (
        String(rec.orderNumber || '').toLowerCase().includes(q) ||
        String(rec.customerName || '').toLowerCase().includes(q) ||
        String(rec.customerEmail || '').toLowerCase().includes(q)
      );
    });
  }

  res.json({ success: true, data: { orders: filtered } });
});

router.put('/admin/orders/:id/status', protect, authorize('admin'), (req: AuthRequest, res) => {
  const nextStatus = typeof req.body?.status === 'string' ? req.body.status.trim() : '';
  if (!VALID_ORDER_STATUSES.includes(nextStatus as (typeof VALID_ORDER_STATUSES)[number])) {
    res.status(400).json({
      success: false,
      message: `Invalid order status "${nextStatus}"`,
    });
    return;
  }

  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id) as
    | Record<string, unknown>
    | undefined;
  if (!row) {
    res.status(404).json({ success: false, message: 'Order not found' });
    return;
  }

  const currentStatus = row.status as string;
  if (currentStatus === nextStatus) {
    res.json({ success: true, data: { order: parseOrder(row) }, message: `Order is already ${nextStatus}` });
    return;
  }

  const updateTx = db.transaction(() => {
    const now = new Date().toISOString();
    const history = JSON.parse((row.statusHistory as string) || '[]');
    history.push({ status: nextStatus, changedBy: req.user!.id, at: now });

    let isPaid = row.isPaid as number;
    let paidAt = row.paidAt as string | null;
    let deliveredAt = row.deliveredAt as string | null;
    let cancelledAt = row.cancelledAt as string | null;
    const paymentResult = JSON.parse((row.paymentResult as string) || '{}');
    const items = JSON.parse((row.items as string) || '[]') as Array<{ product: string; quantity: number }>;

    if (nextStatus === 'Delivered') {
      deliveredAt = now;
      cancelledAt = null;
      if (row.paymentMethod === 'COD' && !isPaid) {
        isPaid = 1;
        paidAt = now;
        paymentResult.status = 'paid';
      }
    } else if (nextStatus === 'Cancelled') {
      cancelledAt = now;
      deliveredAt = null;
      if (currentStatus !== 'Cancelled') {
        for (const item of items) {
          db.prepare(
            'UPDATE products SET stock = stock + ?, soldCount = MAX(0, soldCount - ?), updatedAt = ? WHERE id = ?'
          ).run(item.quantity, item.quantity, now, item.product);
        }
      }
    } else {
      deliveredAt = null;
      if (currentStatus === 'Cancelled') {
        cancelledAt = null;
        for (const item of items) {
          db.prepare(
            'UPDATE products SET stock = MAX(0, stock - ?), soldCount = soldCount + ?, updatedAt = ? WHERE id = ?'
          ).run(item.quantity, item.quantity, now, item.product);
        }
      }
    }

    db.prepare(
      `UPDATE orders SET status = ?, statusHistory = ?, isPaid = ?, paidAt = ?, deliveredAt = ?, cancelledAt = ?, paymentResult = ?, updatedAt = ? WHERE id = ?`
    ).run(
      nextStatus,
      JSON.stringify(history),
      isPaid,
      paidAt,
      deliveredAt,
      cancelledAt,
      JSON.stringify(paymentResult),
      now,
      row.id
    );
  });

  updateTx();
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(row.id) as Record<string, unknown>;
  res.json({ success: true, data: { order: parseOrder(updated) }, message: `Order marked as ${nextStatus}` });
});

router.get('/admin/users', protect, authorize('admin'), (_req, res) => {
  const rows = db
    .prepare('SELECT id, name, email, role, phone, isActive, createdAt FROM users ORDER BY createdAt DESC LIMIT 50')
    .all() as Array<Record<string, unknown>>;

  res.json({
    success: true,
    data: {
      users: rows.map((u) => ({ ...u, isActive: Boolean(u.isActive) })),
    },
  });
});

router.put('/admin/users/:id', protect, authorize('admin'), (req: AuthRequest, res) => {
  const targetId = req.params.id;
  if (targetId === req.user!.id) {
    res.status(400).json({ success: false, message: 'You cannot change your own role or deactivate yourself' });
    return;
  }

  const target = db.prepare('SELECT id, role, isActive FROM users WHERE id = ?').get(targetId) as
    | { id: string; role: 'customer' | 'admin'; isActive: number }
    | undefined;
  if (!target) {
    res.status(404).json({ success: false, message: 'User not found' });
    return;
  }

  if (req.body?.role !== undefined && req.body.role !== 'admin' && req.body.role !== 'customer') {
    res.status(422).json({ success: false, message: 'Role must be "admin" or "customer"' });
    return;
  }
  if (req.body?.isActive !== undefined && typeof req.body.isActive !== 'boolean') {
    res.status(422).json({ success: false, message: 'isActive must be a boolean' });
    return;
  }

  const nextRole = req.body?.role !== undefined ? req.body.role : target.role;
  const nextActive = req.body?.isActive !== undefined ? (req.body.isActive ? 1 : 0) : target.isActive;

  db.prepare('UPDATE users SET role = ?, isActive = ?, updatedAt = ? WHERE id = ?').run(
    nextRole,
    nextActive,
    new Date().toISOString(),
    targetId
  );

  const updated = db
    .prepare('SELECT id, name, email, role, phone, isActive, createdAt FROM users WHERE id = ?')
    .get(targetId) as Record<string, unknown>;
  res.json({
    success: true,
    data: { user: { ...updated, isActive: Boolean(updated.isActive) } },
    message: 'User updated',
  });
});

export default router;
