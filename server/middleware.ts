import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import db from './db.js';

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

export function getJwtSecret(): string {
  const envSecret = process.env.JWT_SECRET?.trim();
  return envSecret && envSecret.length >= 16 ? envSecret : EPHEMERAL_SECRET;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  phone: string;
  avatarUrl: string;
  addresses: Array<{
    id: string;
    label: string;
    fullName: string;
    phone: string;
    line1: string;
    city: string;
    province: string;
    postalCode: string;
    isDefault: boolean;
  }>;
  isActive: boolean;
  createdAt: string;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export function signToken(userId: string, role: string): string {
  return jwt.sign({ sub: userId, role }, getJwtSecret(), { expiresIn: '7d', algorithm: 'HS256' });
}

export function setAuthCookie(res: Response, token: string): void {
  res.cookie('bloop_token', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie('bloop_token', {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    path: '/',
  });
}

export function verifyMutationOrigin(req: Request, res: Response, next: NextFunction): void {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    next();
    return;
  }
  const hasCookie = Boolean(req.cookies?.bloop_token);
  if (!hasCookie) {
    next();
    return;
  }
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().split(',')[0].trim();
  const origin = req.headers.origin;
  if (origin) {
    try {
      if (host && new URL(origin).host === host) {
        next();
        return;
      }
    } catch {
      // malformed origin -> reject
    }
    res.status(403).json({ success: false, message: 'Request origin verification failed' });
    return;
  }

  const referer = req.headers.referer;
  if (referer) {
    try {
      if (host && new URL(referer).host === host) {
        next();
        return;
      }
    } catch {
      // malformed referer -> reject
    }
    res.status(403).json({ success: false, message: 'Request origin verification failed' });
    return;
  }

  if (req.headers['x-requested-with'] === 'XMLHttpRequest') {
    next();
    return;
  }
  res.status(403).json({ success: false, message: 'Request origin verification failed' });
}

export function protect(req: AuthRequest, res: Response, next: NextFunction): void {
  let token = req.cookies?.bloop_token as string | undefined;
  const authHeader = req.headers.authorization;
  if (!token && authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  }
  if (!token) {
    res.status(401).json({ success: false, message: 'Authentication required' });
    return;
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] }) as { sub: string };
    const row = db
      .prepare(
        'SELECT id, name, email, role, phone, avatarUrl, addresses, isActive, createdAt FROM users WHERE id = ?'
      )
      .get(decoded.sub) as
      | {
          id: string;
          name: string;
          email: string;
          role: 'customer' | 'admin';
          phone: string;
          avatarUrl: string;
          addresses: string;
          isActive: number;
          createdAt: string;
        }
      | undefined;

    if (!row || !row.isActive) {
      res.status(401).json({ success: false, message: 'Account inactive or not found' });
      return;
    }

    let parsedAddresses: AuthUser['addresses'] = [];
    try {
      parsedAddresses = JSON.parse(row.addresses || '[]');
    } catch {
      parsedAddresses = [];
    }

    req.user = {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      phone: row.phone || '',
      avatarUrl: row.avatarUrl || '',
      addresses: parsedAddresses,
      isActive: Boolean(row.isActive),
      createdAt: row.createdAt,
    };
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Session expired or invalid' });
  }
}

export function authorize(...roles: Array<'customer' | 'admin'>) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ success: false, message: 'Forbidden: admin access required' });
      return;
    }
    next();
  };
}

const rateWindows = new Map<string, { count: number; resetAt: number }>();

function pruneExpiredRateWindows(now: number) {
  if (rateWindows.size <= 500) return;
  for (const [key, value] of rateWindows.entries()) {
    if (now > value.resetAt) {
      rateWindows.delete(key);
    }
  }
}

export function authRateLimit(maxAttempts = 20, windowMs = 15 * 60 * 1000) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const routeKey = req.route?.path ? String(req.route.path) : req.path.slice(0, 64);
    const key = `${routeKey}:${ip}`;
    const now = Date.now();
    pruneExpiredRateWindows(now);
    const record = rateWindows.get(key);

    if (!record || now > record.resetAt) {
      rateWindows.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (record.count >= maxAttempts) {
      res.status(429).json({
        success: false,
        message: 'Too many attempts. Please wait a few minutes and try again.',
      });
      return;
    }

    record.count += 1;
    next();
  };
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.startsWith('fc') ||
    host.startsWith('fd') ||
    host.startsWith('fe80')
  ) {
    return true;
  }
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 192 && b === 168) ||
      (a === 172 && b >= 16 && b <= 31)
    ) {
      return true;
    }
  }
  return false;
}

export function isSafeImageUrl(url: string): boolean {
  if (typeof url !== 'string' || !url.trim() || url.length > 2048) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('svg:')) return /^svg:[a-z0-9-]+$/i.test(trimmed);
  if (
    trimmed.startsWith('/src/assets/images/') ||
    trimmed.startsWith('/product-images/') ||
    trimmed.startsWith('/uploads/')
  ) {
    return !trimmed.includes('..') && !trimmed.startsWith('//') && !trimmed.includes('\\');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && !isPrivateOrLocalHostname(parsed.hostname);
  } catch {
    return false;
  }
}
