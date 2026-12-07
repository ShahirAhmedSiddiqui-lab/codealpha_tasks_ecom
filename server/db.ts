import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const dataDir = path.resolve(process.cwd(), 'data');
fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, 'bloop.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('customer', 'admin')),
    phone TEXT DEFAULT '',
    avatarUrl TEXT DEFAULT '',
    addresses TEXT NOT NULL DEFAULT '[]',
    isActive INTEGER NOT NULL DEFAULT 1,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    brand TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL CHECK(category IN ('Mobiles', 'Electronics', 'Fashion', 'Home & Living', 'Beauty', 'Groceries')),
    price REAL NOT NULL CHECK(price >= 0),
    comparePrice REAL,
    stock INTEGER NOT NULL DEFAULT 0 CHECK(stock >= 0),
    lowStockThreshold INTEGER NOT NULL DEFAULT 5,
    images TEXT NOT NULL DEFAULT '[]',
    tags TEXT NOT NULL DEFAULT '[]',
    avgRating REAL NOT NULL DEFAULT 0,
    numReviews INTEGER NOT NULL DEFAULT 0,
    soldCount INTEGER NOT NULL DEFAULT 0,
    isFeatured INTEGER NOT NULL DEFAULT 0,
    isActive INTEGER NOT NULL DEFAULT 1,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_products_category_price ON products(category, price);
  CREATE INDEX IF NOT EXISTS idx_products_active ON products(isActive);
  CREATE INDEX IF NOT EXISTS idx_products_active_sold ON products(isActive, soldCount DESC);
  CREATE INDEX IF NOT EXISTS idx_products_active_featured ON products(isActive, isFeatured DESC, soldCount DESC);

  CREATE TABLE IF NOT EXISTS carts (
    userId TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    items TEXT NOT NULL DEFAULT '[]',
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS wishlists (
    userId TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    productIds TEXT NOT NULL DEFAULT '[]',
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    orderNumber TEXT NOT NULL UNIQUE,
    userId TEXT NOT NULL REFERENCES users(id),
    items TEXT NOT NULL,
    shippingAddress TEXT NOT NULL,
    paymentMethod TEXT NOT NULL CHECK(paymentMethod IN ('COD', 'CARD')),
    paymentResult TEXT NOT NULL,
    itemsPrice REAL NOT NULL,
    shippingPrice REAL NOT NULL,
    taxPrice REAL NOT NULL,
    totalPrice REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled')),
    statusHistory TEXT NOT NULL,
    isPaid INTEGER NOT NULL DEFAULT 0,
    paidAt TEXT,
    deliveredAt TEXT,
    cancelledAt TEXT,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_orders_user_created ON orders(userId, createdAt);
  CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    productId TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    userName TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
    title TEXT DEFAULT '',
    comment TEXT DEFAULT '',
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL,
    UNIQUE(userId, productId)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

export default db;
