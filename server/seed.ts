import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import db from './db.js';

interface SeedProduct {
  name: string;
  slug: string;
  brand: string;
  category: 'Mobiles' | 'Electronics' | 'Fashion' | 'Home & Living' | 'Beauty' | 'Groceries';
  price: number;
  comparePrice: number | null;
  stock: number;
  lowStockThreshold?: number;
  images: string[];
  tags: string[];
  avgRating: number;
  numReviews: number;
  soldCount: number;
  isFeatured: number;
  description: string;
}

export const SEED_PRODUCTS: SeedProduct[] = [
  // ==================== TOP FEATURED & DEAL OF THE DAY ====================
  {
    name: 'Apple AirPods Pro (2nd Gen, USB-C)',
    slug: 'apple-airpods-pro-2nd-gen-usbc',
    brand: 'Apple',
    category: 'Electronics',
    price: 58999,
    comparePrice: 68999,
    stock: 24,
    images: ['/product-images/apple-airpods-pro-2nd-gen-usbc.webp'],
    tags: ['earbuds', 'apple', 'anc', 'wireless', 'audio'],
    avgRating: 4.9,
    numReviews: 1240,
    soldCount: 620,
    isFeatured: 1,
    description:
      'Powered by the Apple H2 chip with up to 2x more Active Noise Cancellation, Adaptive Transparency, Personalized Spatial Audio, and a MagSafe USB-C charging case delivering up to 30 hours of listening.',
  },
  {
    name: 'Samsung Galaxy Watch6 Classic 47mm',
    slug: 'samsung-galaxy-watch6-classic-47mm',
    brand: 'Samsung',
    category: 'Electronics',
    price: 64999,
    comparePrice: 79999,
    stock: 15,
    images: ['/product-images/samsung-galaxy-watch6-classic-47mm.webp'],
    tags: ['smartwatch', 'samsung', 'wearable', 'fitness', 'amoled'],
    avgRating: 4.7,
    numReviews: 980,
    soldCount: 445,
    isFeatured: 1,
    description:
      'Stainless steel rotating bezel paired with a sapphire crystal Super AMOLED display, body composition analysis, advanced sleep coaching, and 5ATM + IP68 durability.',
  },
  {
    name: 'JBL Flip 6 Portable Bluetooth Speaker',
    slug: 'jbl-flip-6-portable-speaker',
    brand: 'JBL',
    category: 'Electronics',
    price: 26499,
    comparePrice: 32999,
    stock: 30,
    images: ['/product-images/jbl-flip-6-portable-speaker.webp'],
    tags: ['speaker', 'jbl', 'bluetooth', 'portable', 'waterproof'],
    avgRating: 4.8,
    numReviews: 2100,
    soldCount: 540,
    isFeatured: 1,
    description:
      '2-way speaker system with racetrack-shaped woofer, separate tweeter, and dual passive radiators for punchy bass. IP67 waterproof and dustproof with 12 hours of playtime.',
  },
  {
    name: 'Spigen Ultra Hybrid MagFit iPhone 15 Pro Case',
    slug: 'spigen-ultra-hybrid-magfit-case',
    brand: 'Spigen',
    category: 'Mobiles',
    price: 4499,
    comparePrice: 5999,
    stock: 48,
    images: ['/product-images/spigen-ultra-hybrid-magfit-case.webp'],
    tags: ['case', 'spigen', 'magsafe', 'iphone', 'protection'],
    avgRating: 4.7,
    numReviews: 543,
    soldCount: 410,
    isFeatured: 1,
    description:
      'Hybrid polycarbonate back and flexible TPU bumper engineered with Air Cushion Technology, raised camera lip protection, and integrated MagSafe magnetic alignment ring.',
  },
  {
    name: 'Anker 30W Nano 3 GaN USB-C Fast Charger Kit',
    slug: 'anker-30w-nano-gan-charger-kit',
    brand: 'Anker',
    category: 'Mobiles',
    price: 4299,
    comparePrice: 5899,
    stock: 38,
    images: ['/product-images/anker-30w-nano-gan-charger-kit.webp'],
    tags: ['charger', 'anker', 'usb-c', 'gan', 'fast-charge', 'deal'],
    avgRating: 4.8,
    numReviews: 615,
    soldCount: 495,
    isFeatured: 1,
    description:
      'Compact PowerIQ 3.0 GaN wall charger bundled with an Anker PowerLine III 6ft USB-C to USB-C braided cable. Charges iPhone 15 Pro and Galaxy S24 up to 3x faster with ActiveShield 2.0 temperature protection.',
  },

  // ==================== MOBILES (16 MORE = 18 TOTAL) ====================
  {
    name: 'Apple iPhone 15 Pro Max 256GB PTA Approved',
    slug: 'apple-iphone-15-pro-max-256gb',
    brand: 'Apple',
    category: 'Mobiles',
    price: 424999,
    comparePrice: 449999,
    stock: 7,
    images: ['/product-images/apple-iphone-15-pro-max-256gb.webp'],
    tags: ['iphone', 'apple', '5g', 'smartphone', 'titanium'],
    avgRating: 4.9,
    numReviews: 412,
    soldCount: 168,
    isFeatured: 1,
    description:
      'Aerospace-grade titanium design, A17 Pro chip, 6.7-inch Super Retina XDR ProMotion display, 5x Telephoto camera, Action button, and USB-C with USB 3 speeds.',
  },
  {
    name: 'Samsung Galaxy S24 Ultra 512GB Titanium Gray',
    slug: 'samsung-galaxy-s24-ultra-512gb',
    brand: 'Samsung',
    category: 'Mobiles',
    price: 369999,
    comparePrice: 399999,
    stock: 9,
    images: ['/product-images/samsung-galaxy-s24-ultra-512gb.webp'],
    tags: ['samsung', 'galaxy', 's24', 'smartphone', 'spen'],
    avgRating: 4.9,
    numReviews: 328,
    soldCount: 152,
    isFeatured: 1,
    description:
      '6.8-inch QHD+ Dynamic AMOLED 2X anti-reflective display, Snapdragon 8 Gen 3, 200MP quad telephoto system, integrated S Pen, and built-in Galaxy AI tools.',
  },
  {
    name: 'Google Pixel 8 Pro 256GB Obsidian',
    slug: 'google-pixel-8-pro-256gb',
    brand: 'Google',
    category: 'Mobiles',
    price: 234999,
    comparePrice: 259999,
    stock: 6,
    images: ['/product-images/google-pixel-8-pro-256gb.webp'],
    tags: ['google', 'pixel', 'camera', 'android', '5g'],
    avgRating: 4.8,
    numReviews: 196,
    soldCount: 84,
    isFeatured: 0,
    description:
      'Google Tensor G3 processor, 6.7-inch Super Actua 120Hz LTPO OLED display, 50MP main + 48MP 5x telephoto pro camera controls, and 7 years of OS updates.',
  },
  {
    name: 'Xiaomi 14 5G 12GB/512GB Leica Edition',
    slug: 'xiaomi-14-5g-512gb-leica',
    brand: 'Xiaomi',
    category: 'Mobiles',
    price: 214999,
    comparePrice: 234999,
    stock: 11,
    images: ['/product-images/xiaomi-14-5g-512gb-leica.webp'],
    tags: ['xiaomi', 'leica', '5g', 'smartphone'],
    avgRating: 4.7,
    numReviews: 145,
    soldCount: 91,
    isFeatured: 0,
    description:
      'Co-engineered with Leica Summilux optics, Snapdragon 8 Gen 3, compact 6.36-inch CrystalRes AMOLED 120Hz display, and 90W HyperCharge.',
  },
  {
    name: 'OnePlus 12 5G 16GB/512GB Flowy Emerald',
    slug: 'oneplus-12-5g-512gb',
    brand: 'OnePlus',
    category: 'Mobiles',
    price: 229999,
    comparePrice: 249999,
    stock: 8,
    images: ['/product-images/oneplus-12-5g-512gb.webp'],
    tags: ['oneplus', '5g', 'hasselblad', 'fast-charge'],
    avgRating: 4.8,
    numReviews: 173,
    soldCount: 103,
    isFeatured: 0,
    description:
      '4th Gen Hasselblad Camera for Mobile, 5400mAh battery with 100W SUPERVOOC charging, 2K 120Hz ProXDR display, and Aqua Touch technology.',
  },
  {
    name: 'Samsung Galaxy A55 5G 8GB/256GB Awesome Navy',
    slug: 'samsung-galaxy-a55-5g-256gb',
    brand: 'Samsung',
    category: 'Mobiles',
    price: 118999,
    comparePrice: 129999,
    stock: 19,
    images: ['/product-images/samsung-galaxy-a55-5g-256gb.webp'],
    tags: ['samsung', 'midrange', '5g', 'amoled'],
    avgRating: 4.6,
    numReviews: 264,
    soldCount: 192,
    isFeatured: 0,
    description:
      'Brushed metal frame with Gorilla Glass Victus+, 6.6-inch 120Hz Super AMOLED display, 50MP OIS Nightography camera, and IP67 water resistance.',
  },
  {
    name: 'Xiaomi Redmi Note 13 Pro+ 5G 12GB/512GB',
    slug: 'xiaomi-redmi-note-13-pro-plus',
    brand: 'Xiaomi',
    category: 'Mobiles',
    price: 112999,
    comparePrice: 124999,
    stock: 22,
    images: ['/product-images/xiaomi-redmi-note-13-pro-plus.webp'],
    tags: ['redmi', 'xiaomi', '200mp', '120w'],
    avgRating: 4.7,
    numReviews: 318,
    soldCount: 248,
    isFeatured: 0,
    description:
      '200MP OIS flagship sensor, curved 1.5K 120Hz AMOLED screen, IP68 dust and water protection, and 120W HyperCharge adapter included in the box.',
  },
  {
    name: 'Nothing Phone (2a) 12GB/256GB Black',
    slug: 'nothing-phone-2a-256gb',
    brand: 'Nothing',
    category: 'Mobiles',
    price: 94999,
    comparePrice: 104999,
    stock: 14,
    images: ['/product-images/nothing-phone-2a-256gb.webp'],
    tags: ['nothing', 'glyph', 'android', '5g'],
    avgRating: 4.6,
    numReviews: 182,
    soldCount: 134,
    isFeatured: 0,
    description:
      'Signature transparent Glyph Interface back, custom Dimensity 7200 Pro chipset, clean Nothing OS 2.5, and dual 50MP rear cameras.',
  },
  {
    name: 'Infinix Note 40 Pro 256GB Vintage Green',
    slug: 'infinix-note-40-pro-256gb',
    brand: 'Infinix',
    category: 'Mobiles',
    price: 68999,
    comparePrice: 74999,
    stock: 26,
    images: ['/product-images/infinix-note-40-pro-256gb.webp'],
    tags: ['infinix', 'magsafe', 'amoled', 'smartphone'],
    avgRating: 4.5,
    numReviews: 294,
    soldCount: 276,
    isFeatured: 0,
    description:
      '3D-curved 120Hz AMOLED display, 108MP OIS Super-Zoom camera, 70W All-Round FastCharge 2.0, and 20W Wireless MagCharge pad included.',
  },
  {
    name: 'Tecno Camon 30 Premier 5G 512GB',
    slug: 'tecno-camon-30-premier-5g',
    brand: 'Tecno',
    category: 'Mobiles',
    price: 129999,
    comparePrice: 144999,
    stock: 10,
    images: ['/product-images/tecno-camon-30-premier-5g.webp'],
    tags: ['tecno', 'camon', 'camera', '5g'],
    avgRating: 4.5,
    numReviews: 112,
    soldCount: 74,
    isFeatured: 0,
    description:
      'Triple 50MP Sony IMX890 & periscope telephoto lenses with PolarAce imaging chip, LTPO 1.5K AMOLED screen, and 70W ultra charge.',
  },
  {
    name: 'Vivo V30 5G 12GB/256GB Aura Light',
    slug: 'vivo-v30-5g-256gb',
    brand: 'Vivo',
    category: 'Mobiles',
    price: 119999,
    comparePrice: 134999,
    stock: 12,
    images: ['/product-images/vivo-v30-5g-256gb.webp'],
    tags: ['vivo', 'portrait', '5g', 'slim'],
    avgRating: 4.6,
    numReviews: 158,
    soldCount: 119,
    isFeatured: 0,
    description:
      'Ultra-slim 7.45mm body housing a 5000mAh BlueVolt battery, Studio-Quality Aura Light Portrait system, and Snapdragon 7 Gen 3 processor.',
  },
  {
    name: 'Realme 12 Pro+ 5G 12GB/512GB Submarine Blue',
    slug: 'realme-12-pro-plus-512gb',
    brand: 'Realme',
    category: 'Mobiles',
    price: 124999,
    comparePrice: 139999,
    stock: 4,
    lowStockThreshold: 5,
    images: ['/product-images/realme-12-pro-plus-512gb.webp'],
    tags: ['realme', 'periscope', '5g', 'vegan-leather'],
    avgRating: 4.6,
    numReviews: 139,
    soldCount: 95,
    isFeatured: 0,
    description:
      'Luxury watch-inspired vegan leather back, 64MP 3x optical periscope portrait camera, 120Hz curved vision display, and 67W SUPERVOOC.',
  },
  {
    name: 'Anker 737 Power Bank 24,000mAh 140W PD 3.1',
    slug: 'anker-737-powerbank-24000mah-140w',
    brand: 'Anker',
    category: 'Mobiles',
    price: 28999,
    comparePrice: 34999,
    stock: 16,
    images: ['/product-images/anker-737-powerbank-24000mah-140w.webp'],
    tags: ['powerbank', 'anker', '140w', 'laptop-charging'],
    avgRating: 4.9,
    numReviews: 340,
    soldCount: 215,
    isFeatured: 0,
    description:
      'Bi-directional 140W USB-C Power Delivery capable of fast-charging laptops and smartphones simultaneously, featuring a crisp smart digital OLED readout.',
  },
  {
    name: 'Belkin BoostCharge Pro 3-in-1 MagSafe Pad',
    slug: 'belkin-boostcharge-pro-3in1-magsafe',
    brand: 'Belkin',
    category: 'Mobiles',
    price: 24999,
    comparePrice: 29999,
    stock: 11,
    images: ['/product-images/belkin-boostcharge-pro-3in1-magsafe.webp'],
    tags: ['belkin', 'magsafe', 'wireless-charger', 'apple'],
    avgRating: 4.7,
    numReviews: 124,
    soldCount: 88,
    isFeatured: 0,
    description:
      'Official Qi2 / MagSafe 15W fast wireless charging pad for iPhone, Apple Watch fast charge module, and dedicated AirPods charging spot.',
  },
  {
    name: 'UGREEN Nexode 65W 3-Port GaN Wall Charger',
    slug: 'ugreen-nexode-65w-gan-charger',
    brand: 'UGREEN',
    category: 'Mobiles',
    price: 6899,
    comparePrice: 8999,
    stock: 34,
    images: ['/product-images/ugreen-nexode-65w-gan-charger.webp'],
    tags: ['ugreen', '65w', 'gan', 'charger', 'usbc'],
    avgRating: 4.8,
    numReviews: 486,
    soldCount: 365,
    isFeatured: 0,
    description:
      'Dual USB-C + single USB-A GaN II power adapter capable of powering a MacBook Air and two mobile devices at once with thermal guard monitoring.',
  },
  {
    name: 'ESR Armorite Screen Protector (2-Pack) iPhone 15',
    slug: 'esr-armorite-tempered-glass-iphone-15',
    brand: 'ESR',
    category: 'Mobiles',
    price: 2499,
    comparePrice: 3299,
    stock: 54,
    images: ['/product-images/esr-armorite-tempered-glass-iphone-15.webp'],
    tags: ['screen-protector', 'esr', 'tempered-glass', 'iphone'],
    avgRating: 4.6,
    numReviews: 280,
    soldCount: 230,
    isFeatured: 0,
    description:
      'Ultra-tough tempered glass tested to 110 lb impact resistance with bubble-free UltraFit alignment tray and anti-fingerprint oleophobic coat.',
  },
  {
    name: 'Apple Clear Case with MagSafe for iPhone 15 Pro',
    slug: 'apple-clear-case-magsafe-iphone-15-pro',
    brand: 'Apple',
    category: 'Mobiles',
    price: 11999,
    comparePrice: 13999,
    stock: 20,
    images: ['/product-images/apple-clear-case-magsafe-iphone-15-pro.webp'],
    tags: ['apple', 'case', 'magsafe', 'clear'],
    avgRating: 4.5,
    numReviews: 175,
    soldCount: 118,
    isFeatured: 0,
    description:
      'Optically clear polycarbonate and flexible materials treated with scratch-resistant anti-yellowing coating and built-in MagSafe magnets.',
  },
  {
    name: 'Baseus Magnetic Wireless Car Charger Mount 15W',
    slug: 'baseus-magnetic-car-charger-15w',
    brand: 'Baseus',
    category: 'Mobiles',
    price: 4999,
    comparePrice: 6499,
    stock: 3,
    lowStockThreshold: 5,
    images: ['/product-images/baseus-magnetic-car-charger-15w.webp'],
    tags: ['car-mount', 'baseus', 'magsafe', 'wireless'],
    avgRating: 4.5,
    numReviews: 162,
    soldCount: 129,
    isFeatured: 0,
    description:
      '16 N52 neodymium magnets keep your phone rock-steady on bumpy roads while delivering up to 15W wireless charging via vent or dashboard mount.',
  },

  // ==================== ELECTRONICS (15 MORE = 18 TOTAL) ====================
  {
    name: 'Sony WH-1000XM5 Wireless ANC Headphones',
    slug: 'sony-wh-1000xm5-anc-headphones',
    brand: 'Sony',
    category: 'Electronics',
    price: 89999,
    comparePrice: 104999,
    stock: 12,
    images: ['/product-images/sony-wh-1000xm5-anc-headphones.webp'],
    tags: ['sony', 'headphones', 'anc', 'wireless', 'studio'],
    avgRating: 4.9,
    numReviews: 642,
    soldCount: 310,
    isFeatured: 1,
    description:
      'Industry-leading noise cancellation powered by 8 microphones and dual processors, 30mm carbon fiber drivers, LDAC Hi-Res Audio, and 30-hour battery.',
  },
  {
    name: 'Apple MacBook Air 13" M3 8GB/256GB Midnight',
    slug: 'apple-macbook-air-13-m3-256gb',
    brand: 'Apple',
    category: 'Electronics',
    price: 319999,
    comparePrice: 344999,
    stock: 6,
    images: ['/product-images/apple-macbook-air-13-m3-256gb.webp'],
    tags: ['macbook', 'apple', 'laptop', 'm3', 'ultrabook'],
    avgRating: 4.9,
    numReviews: 230,
    soldCount: 96,
    isFeatured: 0,
    description:
      'Supercharged by the M3 8-core CPU and 8-core GPU with up to 18 hours of battery life, 13.6-inch Liquid Retina display, MagSafe 3, and fanless silent chassis.',
  },
  {
    name: 'Apple iPad Air 11" M2 128GB Wi-Fi Space Gray',
    slug: 'apple-ipad-air-11-m2-128gb',
    brand: 'Apple',
    category: 'Electronics',
    price: 169999,
    comparePrice: 184999,
    stock: 10,
    images: ['/product-images/apple-ipad-air-11-m2-128gb.webp'],
    tags: ['ipad', 'apple', 'tablet', 'm2'],
    avgRating: 4.8,
    numReviews: 184,
    soldCount: 112,
    isFeatured: 0,
    description:
      'M2 chip performance, landscape 12MP Ultra Wide front camera with Center Stage, Wi-Fi 6E, and support for Apple Pencil Pro.',
  },
  {
    name: 'Bose QuietComfort Ultra Wireless Earbuds',
    slug: 'bose-quietcomfort-ultra-earbuds',
    brand: 'Bose',
    category: 'Electronics',
    price: 69999,
    comparePrice: 79999,
    stock: 9,
    images: ['/product-images/bose-quietcomfort-ultra-earbuds.webp'],
    tags: ['bose', 'earbuds', 'anc', 'spatial-audio'],
    avgRating: 4.7,
    numReviews: 215,
    soldCount: 128,
    isFeatured: 0,
    description:
      'CustomTune technology calibrates noise cancellation and Immersive Audio to your ear shape for lifelike acoustic depth and silence.',
  },
  {
    name: 'Samsung Galaxy Buds2 Pro Graphite',
    slug: 'samsung-galaxy-buds2-pro-graphite',
    brand: 'Samsung',
    category: 'Electronics',
    price: 29999,
    comparePrice: 37999,
    stock: 25,
    images: ['/product-images/samsung-galaxy-buds2-pro-graphite.webp'],
    tags: ['samsung', 'earbuds', '24bit', 'anc'],
    avgRating: 4.7,
    numReviews: 492,
    soldCount: 318,
    isFeatured: 0,
    description:
      '24-bit Hi-Fi coaxial 2-way speakers, Intelligent Active Noise Cancellation, 360 Audio, and ergonomic IPX7 sweat-resistant fit.',
  },
  {
    name: 'Anker Soundcore Liberty 4 NC Wireless Earbuds',
    slug: 'anker-soundcore-liberty-4-nc',
    brand: 'Soundcore',
    category: 'Electronics',
    price: 19999,
    comparePrice: 24999,
    stock: 31,
    images: ['/product-images/anker-soundcore-liberty-4-nc.webp'],
    tags: ['soundcore', 'anker', 'earbuds', 'ldac', 'anc'],
    avgRating: 4.7,
    numReviews: 530,
    soldCount: 405,
    isFeatured: 0,
    description:
      'Adaptive ANC 2.0 reduces noise by up to 98.5% with 11mm custom-tuned drivers, Hi-Res LDAC streaming, and 50 hours of total playtime.',
  },
  {
    name: 'Apple Watch Series 9 GPS 45mm Midnight',
    slug: 'apple-watch-series-9-45mm',
    brand: 'Apple',
    category: 'Electronics',
    price: 112999,
    comparePrice: 124999,
    stock: 11,
    images: ['/product-images/apple-watch-series-9-45mm.webp'],
    tags: ['apple-watch', 'smartwatch', 'fitness', 'ecg'],
    avgRating: 4.9,
    numReviews: 312,
    soldCount: 185,
    isFeatured: 0,
    description:
      'S9 SiP dual-core processor enabling Double Tap gesture, 2000-nit Always-On Retina display, Blood Oxygen, ECG, and Crash Detection.',
  },
  {
    name: 'Garmin Venu 3 AMOLED Fitness Smartwatch',
    slug: 'garmin-venu-3-amoled-smartwatch',
    brand: 'Garmin',
    category: 'Electronics',
    price: 119999,
    comparePrice: 132999,
    stock: 7,
    images: ['/product-images/garmin-venu-3-amoled-smartwatch.webp'],
    tags: ['garmin', 'running', 'gps', 'smartwatch'],
    avgRating: 4.8,
    numReviews: 148,
    soldCount: 74,
    isFeatured: 0,
    description:
      'Up to 14 days of battery life in smartwatch mode, built-in speaker & mic for calls, Nap Detection, Body Battery insights, and 30+ sports apps.',
  },
  {
    name: 'Amazfit GTR 4 Superspeed Black Smartwatch',
    slug: 'amazfit-gtr-4-smartwatch',
    brand: 'Amazfit',
    category: 'Electronics',
    price: 38999,
    comparePrice: 45999,
    stock: 18,
    images: ['/product-images/amazfit-gtr-4-smartwatch.webp'],
    tags: ['amazfit', 'gps', 'amoled', 'smartwatch'],
    avgRating: 4.6,
    numReviews: 289,
    soldCount: 224,
    isFeatured: 0,
    description:
      'Dual-band circularly polarized GPS antenna, 1.43-inch anti-glare AMOLED screen, Bluetooth phone calls, and 14-day battery autonomy.',
  },
  {
    name: 'Marshall Emberton II Compact Portable Speaker',
    slug: 'marshall-emberton-ii-speaker',
    brand: 'Marshall',
    category: 'Electronics',
    price: 41999,
    comparePrice: 48999,
    stock: 13,
    images: ['/product-images/marshall-emberton-ii-speaker.webp'],
    tags: ['marshall', 'speaker', 'bluetooth', '360-audio'],
    avgRating: 4.8,
    numReviews: 267,
    soldCount: 158,
    isFeatured: 0,
    description:
      'True Stereophonic multi-directional sound with iconic textured silicone sleeve, brass control knob, IP67 rating, and 30+ hours of portable play.',
  },
  {
    name: 'Sony SRS-XB100 Compact Wireless Speaker',
    slug: 'sony-srs-xb100-wireless-speaker',
    brand: 'Sony',
    category: 'Electronics',
    price: 13999,
    comparePrice: 16999,
    stock: 29,
    images: ['/product-images/sony-srs-xb100-wireless-speaker.webp'],
    tags: ['sony', 'speaker', 'extra-bass', 'compact'],
    avgRating: 4.6,
    numReviews: 194,
    soldCount: 172,
    isFeatured: 0,
    description:
      'Sound Diffusion Processor expands surround feel in a palm-sized IP67 waterproof body with multiway strap and 16-hour battery.',
  },
  {
    name: 'Logitech MX Master 3S Wireless Performance Mouse',
    slug: 'logitech-mx-master-3s-mouse',
    brand: 'Logitech',
    category: 'Electronics',
    price: 25999,
    comparePrice: 29999,
    stock: 21,
    images: ['/product-images/logitech-mx-master-3s-mouse.webp'],
    tags: ['logitech', 'mouse', 'ergonomic', 'productivity'],
    avgRating: 4.9,
    numReviews: 480,
    soldCount: 312,
    isFeatured: 0,
    description:
      '8000 DPI track-on-glass Darkfield sensor, Quiet Click switches, MagSpeed electromagnetic scroll wheel, and multi-device Flow pairing.',
  },
  {
    name: 'Keychron K2 Pro QMK/VIA Mechanical Keyboard',
    slug: 'keychron-k2-pro-mechanical-keyboard',
    brand: 'Keychron',
    category: 'Electronics',
    price: 27999,
    comparePrice: 32999,
    stock: 12,
    images: ['/product-images/keychron-k2-pro-mechanical-keyboard.webp'],
    tags: ['keychron', 'mechanical', 'keyboard', 'wireless'],
    avgRating: 4.8,
    numReviews: 210,
    soldCount: 145,
    isFeatured: 0,
    description:
      '75% layout wireless custom mechanical keyboard with OSA profile double-shot PBT keycaps, hot-swappable switches, and Mac/Windows support.',
  },
  {
    name: 'Samsung T7 Shield 1TB Portable Rugged SSD',
    slug: 'samsung-t7-shield-1tb-ssd',
    brand: 'Samsung',
    category: 'Electronics',
    price: 29499,
    comparePrice: 34999,
    stock: 17,
    images: ['/product-images/samsung-t7-shield-1tb-ssd.webp'],
    tags: ['samsung', 'ssd', 'storage', '1tb', 'usb-c'],
    avgRating: 4.9,
    numReviews: 356,
    soldCount: 240,
    isFeatured: 0,
    description:
      'USB 3.2 Gen 2 NVMe external SSD delivering up to 1,050 MB/s read speeds inside an IP65 dust, water, and 3-meter drop-resistant elastomer shell.',
  },
  {
    name: 'Anker 555 8-in-1 USB-C Hub (4K60 HDMI & 100W PD)',
    slug: 'anker-555-8in1-usbc-hub',
    brand: 'Anker',
    category: 'Electronics',
    price: 14999,
    comparePrice: 18499,
    stock: 2,
    lowStockThreshold: 5,
    images: ['/product-images/anker-555-8in1-usbc-hub.webp'],
    tags: ['anker', 'usb-c', 'hub', 'hdmi', 'adapter'],
    avgRating: 4.7,
    numReviews: 189,
    soldCount: 144,
    isFeatured: 0,
    description:
      'Expands a single laptop USB-C port into 10Gbps USB-C/A data ports, 4K@60Hz HDMI, 85W pass-through charging, microSD/SD, and Gigabit Ethernet.',
  },

  // ==================== FASHION (18 PRODUCTS) ====================
  {
    name: "Nike Air Force 1 '07 Low White/Black",
    slug: 'nike-air-force-1-07-low',
    brand: 'Nike',
    category: 'Fashion',
    price: 27999,
    comparePrice: 32999,
    stock: 18,
    images: ['/product-images/nike-air-force-1-07-low.webp'],
    tags: ['nike', 'sneakers', 'air-force-1', 'footwear'],
    avgRating: 4.9,
    numReviews: 685,
    soldCount: 412,
    isFeatured: 1,
    description:
      'Crisp leather overlays, perforated toe box, Nike Air cushioning midsole, and heritage pivot-circle rubber outsole for timeless everyday wear.',
  },
  {
    name: 'Adidas Ultraboost Light Running Shoes',
    slug: 'adidas-ultraboost-light-running',
    brand: 'Adidas',
    category: 'Fashion',
    price: 34999,
    comparePrice: 41999,
    stock: 14,
    images: ['/product-images/adidas-ultraboost-light-running.webp'],
    tags: ['adidas', 'running', 'ultraboost', 'shoes'],
    avgRating: 4.8,
    numReviews: 342,
    soldCount: 226,
    isFeatured: 0,
    description:
      '30% lighter Light BOOST energy-return midsole paired with a breathable PRIMEKNIT+ upper and Continental Better Rubber traction outsole.',
  },
  {
    name: 'New Balance 550 Vintage Basketball Sneakers',
    slug: 'new-balance-550-vintage-sneakers',
    brand: 'New Balance',
    category: 'Fashion',
    price: 29999,
    comparePrice: 34999,
    stock: 11,
    images: ['/product-images/new-balance-550-vintage-sneakers.webp'],
    tags: ['new-balance', '550', 'sneakers', 'retro'],
    avgRating: 4.8,
    numReviews: 274,
    soldCount: 194,
    isFeatured: 0,
    description:
      '1989 court silhouette crafted from premium perforated leather and suede accents with cushioned EVA footbed and durable non-marking cupsole.',
  },
  {
    name: 'Puma RS-X Efekt Selflove Trainers',
    slug: 'puma-rs-x-efekt-trainers',
    brand: 'Puma',
    category: 'Fashion',
    price: 22999,
    comparePrice: 27999,
    stock: 16,
    images: ['/product-images/puma-rs-x-efekt-trainers.webp'],
    tags: ['puma', 'rs-x', 'sneakers', 'streetwear'],
    avgRating: 4.6,
    numReviews: 164,
    soldCount: 138,
    isFeatured: 0,
    description:
      'Chunky Running System cushioning fused with breathable mesh base, nubuck overlays, and grippy sculpted rubber tread.',
  },
  {
    name: 'Converse Chuck 70 Classic High-Top Canvas',
    slug: 'converse-chuck-70-classic-high-top',
    brand: 'Converse',
    category: 'Fashion',
    price: 16999,
    comparePrice: 19999,
    stock: 24,
    images: ['/product-images/converse-chuck-70-classic-high-top.webp'],
    tags: ['converse', 'chuck-70', 'canvas', 'shoes'],
    avgRating: 4.8,
    numReviews: 418,
    soldCount: 295,
    isFeatured: 0,
    description:
      'Heavyweight 12oz organic canvas upper, OrthoLite cushioning insole, vintage glossy egret foxing tape, and iconic stitched star ankle patch.',
  },
  {
    name: 'Vans Old Skool Suede & Canvas Skate Shoes',
    slug: 'vans-old-skool-classic-black',
    brand: 'Vans',
    category: 'Fashion',
    price: 15999,
    comparePrice: 18999,
    stock: 21,
    images: ['/product-images/vans-old-skool-classic-black.webp'],
    tags: ['vans', 'old-skool', 'skate', 'sneakers'],
    avgRating: 4.7,
    numReviews: 312,
    soldCount: 248,
    isFeatured: 0,
    description:
      'Low-top lace-up featuring signature Sidestripe, reinforced suede toe caps, supportive padded collars, and classic rubber waffle outsoles.',
  },
  {
    name: 'Skechers Arch Fit 2.0 Everyday Walking Sneakers',
    slug: 'skechers-arch-fit-2-walking',
    brand: 'Skechers',
    category: 'Fashion',
    price: 19499,
    comparePrice: 23999,
    stock: 20,
    images: ['/product-images/skechers-arch-fit-2-walking.webp'],
    tags: ['skechers', 'walking', 'arch-fit', 'comfort'],
    avgRating: 4.7,
    numReviews: 256,
    soldCount: 214,
    isFeatured: 0,
    description:
      'Podiatrist-certified arch support removable insole paired with breathable engineered mesh knit and shock-absorbing flexible midsole.',
  },
  {
    name: 'Fjällräven Kånken 16L Classic Daypack',
    slug: 'fjallraven-kanken-16l-daypack',
    brand: 'Fjällräven',
    category: 'Fashion',
    price: 21999,
    comparePrice: 25999,
    stock: 15,
    images: ['/product-images/fjallraven-kanken-16l-daypack.webp'],
    tags: ['fjallraven', 'backpack', 'vinylon', 'travel'],
    avgRating: 4.9,
    numReviews: 388,
    soldCount: 264,
    isFeatured: 0,
    description:
      'Hard-wearing water-resistant Vinylon F fabric with zip-around main compartment, removable PE foam seat pad, and reflective logo.',
  },
  {
    name: 'Herschel Little America 30L Laptop Backpack',
    slug: 'herschel-little-america-30l-backpack',
    brand: 'Herschel Supply Co.',
    category: 'Fashion',
    price: 24999,
    comparePrice: 29999,
    stock: 13,
    images: ['/product-images/herschel-little-america-30l-backpack.webp'],
    tags: ['herschel', 'backpack', 'laptop', 'campus'],
    avgRating: 4.8,
    numReviews: 294,
    soldCount: 210,
    isFeatured: 0,
    description:
      'Mountaineering silhouette built from 100% recycled EcoSystem 600D fabric with fleece-lined 16-inch laptop sleeve and magnetic strap closures.',
  },
  {
    name: 'Samsonite Xenon 3.0 Business Laptop Backpack',
    slug: 'samsonite-xenon-3-business-backpack',
    brand: 'Samsonite',
    category: 'Fashion',
    price: 26499,
    comparePrice: 31999,
    stock: 10,
    images: ['/product-images/samsonite-xenon-3-business-backpack.webp'],
    tags: ['samsonite', 'business', 'backpack', 'travel'],
    avgRating: 4.7,
    numReviews: 178,
    soldCount: 136,
    isFeatured: 0,
    description:
      '1680D ballistic polyester work pack with Checkpoint-Friendly 15.6" laptop compartment, air-channel padded back, and luggage SmartSleeve.',
  },
  {
    name: 'Ray-Ban Classic Wayfarer RB2140 Polarized',
    slug: 'ray-ban-classic-wayfarer-polarized',
    brand: 'Ray-Ban',
    category: 'Fashion',
    price: 38999,
    comparePrice: 44999,
    stock: 0,
    images: ['/product-images/ray-ban-classic-wayfarer-polarized.webp'],
    tags: ['ray-ban', 'sunglasses', 'polarized', 'eyewear'],
    avgRating: 4.8,
    numReviews: 215,
    soldCount: 142,
    isFeatured: 0,
    description:
      'Iconic hand-finished acetate frame fitted with G-15 crystal green polarized lenses blocking 99% of reflected glare and 100% UVA/UVB.',
  },
  {
    name: 'Casio G-Shock GA-2100-1A1 "CasiOak" Watch',
    slug: 'casio-g-shock-ga2100-casioak',
    brand: 'Casio',
    category: 'Fashion',
    price: 26999,
    comparePrice: 31500,
    stock: 17,
    images: ['/product-images/casio-g-shock-ga2100-casioak.webp'],
    tags: ['casio', 'g-shock', 'watch', 'analog-digital'],
    avgRating: 4.9,
    numReviews: 465,
    soldCount: 332,
    isFeatured: 0,
    description:
      'Carbon Core Guard octagonal bezel, 200-meter water resistance, shock-resistant resin strap, world time, and dual Super Illuminator LEDs.',
  },
  {
    name: "Levi's 511 Slim Fit Stretch Denim Jeans",
    slug: 'levis-511-slim-fit-denim-jeans',
    brand: "Levi's",
    category: 'Fashion',
    price: 11999,
    comparePrice: 14500,
    stock: 32,
    images: ['/product-images/levis-511-slim-fit-denim-jeans.webp'],
    tags: ['levis', 'jeans', 'denim', 'menswear'],
    avgRating: 4.6,
    numReviews: 340,
    soldCount: 280,
    isFeatured: 0,
    description:
      'Modern slim fit sitting below the waist with Levi’s Flex Eco Performance 2-way stretch cotton denim and signature Arcuate stitching.',
  },
  {
    name: 'Nike Sportswear Club Fleece Pullover Hoodie',
    slug: 'nike-sportswear-club-fleece-hoodie',
    brand: 'Nike',
    category: 'Fashion',
    price: 13499,
    comparePrice: 16499,
    stock: 26,
    images: ['/product-images/nike-sportswear-club-fleece-hoodie.webp'],
    tags: ['nike', 'hoodie', 'fleece', 'streetwear'],
    avgRating: 4.8,
    numReviews: 392,
    soldCount: 298,
    isFeatured: 0,
    description:
      'Brushed-back cotton-poly fleece for cloud-soft warmth, adjustable drawstring 3-panel hood, kangaroo pocket, and ribbed cuffs.',
  },
  {
    name: 'J. Junaid Jamshed Signature Wash & Wear Kurta',
    slug: 'j-signature-wash-wear-kurta',
    brand: 'J.',
    category: 'Fashion',
    price: 6490,
    comparePrice: 7990,
    stock: 28,
    images: ['/product-images/j-signature-wash-wear-kurta.webp'],
    tags: ['kurta', 'jdot', 'menswear', 'eastern'],
    avgRating: 4.7,
    numReviews: 265,
    soldCount: 242,
    isFeatured: 0,
    description:
      'Crease-resistant blended cotton kurta tailored with classic ban collar, concealed placket, and breathable regular fit for daily & festive wear.',
  },
  {
    name: 'Khaadi 3-Piece Embroidered Lawn Unstitched Suit',
    slug: 'khaadi-3pc-embroidered-lawn-suit',
    brand: 'Khaadi',
    category: 'Fashion',
    price: 7490,
    comparePrice: 8990,
    stock: 22,
    images: ['/product-images/khaadi-3pc-embroidered-lawn-suit.webp'],
    tags: ['khaadi', 'lawn', 'womenswear', 'embroidered'],
    avgRating: 4.7,
    numReviews: 318,
    soldCount: 265,
    isFeatured: 0,
    description:
      'Breathable summer lawn shirt featuring fine thread embroidery paired with printed chiffon dupatta and dyed cotton cambric trouser.',
  },
  {
    name: 'Bellroy Classic Slim Leather Bifold Wallet',
    slug: 'bellroy-slim-leather-wallet',
    brand: 'Bellroy',
    category: 'Fashion',
    price: 16999,
    comparePrice: 19999,
    stock: 14,
    images: ['/product-images/bellroy-slim-leather-wallet.webp'],
    tags: ['bellroy', 'wallet', 'leather', 'rfid'],
    avgRating: 4.8,
    numReviews: 146,
    soldCount: 108,
    isFeatured: 0,
    description:
      'Environmentally certified full-grain leather with RFID protection, flat bill compartment, and pull-tab storage for up to 11 cards.',
  },
  {
    name: 'Uniqlo AIRism Cotton Oversized Crew Tee',
    slug: 'uniqlo-airism-oversized-crew-tee',
    brand: 'Uniqlo',
    category: 'Fashion',
    price: 4999,
    comparePrice: 5999,
    stock: 44,
    images: ['/product-images/uniqlo-airism-oversized-crew-tee.webp'],
    tags: ['uniqlo', 'tshirt', 'airism', 'cotton'],
    avgRating: 4.7,
    numReviews: 274,
    soldCount: 256,
    isFeatured: 0,
    description:
      'Smooth AIRism interior cools against the skin while the crisp cotton-look outer knit holds an effortless dropped-shoulder drape.',
  },

  // ==================== HOME & LIVING (18 PRODUCTS) ====================
  {
    name: "De'Longhi Dedica Arte EC885 Espresso Machine",
    slug: 'delonghi-dedica-arte-espresso-machine',
    brand: "De'Longhi",
    category: 'Home & Living',
    price: 74999,
    comparePrice: 89999,
    stock: 9,
    images: ['/product-images/delonghi-dedica-arte-espresso-machine.webp'],
    tags: ['delonghi', 'espresso', 'coffee', 'kitchen'],
    avgRating: 4.9,
    numReviews: 312,
    soldCount: 164,
    isFeatured: 1,
    description:
      '15-bar professional Thermoblock espresso maker in an ultra-slim 15cm brushed stainless steel body with My LatteArt steam wand and commercial tamper.',
  },
  {
    name: 'Philips Essential Air Fryer XL 6.2L Digital',
    slug: 'philips-essential-air-fryer-xl-62l',
    brand: 'Philips',
    category: 'Home & Living',
    price: 44999,
    comparePrice: 54999,
    stock: 16,
    images: ['/product-images/philips-essential-air-fryer-xl-62l.webp'],
    tags: ['philips', 'airfryer', 'kitchen', 'appliance'],
    avgRating: 4.8,
    numReviews: 498,
    soldCount: 342,
    isFeatured: 0,
    description:
      'Rapid Air starfish design crisps food with up to 90% less fat; 7 touchscreen presets, keep-warm mode, and dishwasher-safe QuickClean basket.',
  },
  {
    name: 'Nespresso Essenza Mini Capsule Coffee Maker',
    slug: 'nespresso-essenza-mini-coffee-maker',
    brand: 'Nespresso',
    category: 'Home & Living',
    price: 42999,
    comparePrice: 49999,
    stock: 12,
    images: ['/product-images/nespresso-essenza-mini-coffee-maker.webp'],
    tags: ['nespresso', 'coffee', 'capsule', 'espresso'],
    avgRating: 4.7,
    numReviews: 245,
    soldCount: 178,
    isFeatured: 0,
    description:
      '19-bar high-pressure pump with 25-second heat-up time, programmable Espresso (40ml) and Lungo (110ml) buttons, and energy-saving eco mode.',
  },
  {
    name: 'Fellow Stagg EKG Electric Pour-Over Kettle',
    slug: 'fellow-stagg-ekg-electric-kettle',
    brand: 'Fellow',
    category: 'Home & Living',
    price: 38999,
    comparePrice: 45999,
    stock: 8,
    images: ['/product-images/fellow-stagg-ekg-electric-kettle.webp'],
    tags: ['fellow', 'kettle', 'pour-over', 'coffee'],
    avgRating: 4.9,
    numReviews: 152,
    soldCount: 94,
    isFeatured: 0,
    description:
      'Precision gooseneck spout with variable PID temperature control from 57°C to 100°C, 60-minute hold toggle, and built-in brew stopwatch.',
  },
  {
    name: 'Breville Barista Express BES870 Espresso Station',
    slug: 'breville-barista-express-bes870',
    brand: 'Breville',
    category: 'Home & Living',
    price: 189999,
    comparePrice: 214999,
    stock: 4,
    lowStockThreshold: 5,
    images: ['/product-images/breville-barista-express-bes870.webp'],
    tags: ['breville', 'espresso', 'grinder', 'barista'],
    avgRating: 4.9,
    numReviews: 210,
    soldCount: 82,
    isFeatured: 0,
    description:
      'Integrated conical burr grinder with dose-control grinding, digital PID temperature control, and manual microfoam milk texturing wand.',
  },
  {
    name: 'Dyson V12 Detect Slim Cordless Vacuum Cleaner',
    slug: 'dyson-v12-detect-slim-vacuum',
    brand: 'Dyson',
    category: 'Home & Living',
    price: 194999,
    comparePrice: 219999,
    stock: 5,
    images: ['/product-images/dyson-v12-detect-slim-vacuum.webp'],
    tags: ['dyson', 'vacuum', 'cordless', 'home'],
    avgRating: 4.9,
    numReviews: 188,
    soldCount: 76,
    isFeatured: 0,
    description:
      'Fluffy Optic cleaner head reveals invisible floor dust while piezo sensor counts particles and automatically adapts 150AW suction power.',
  },
  {
    name: 'Xiaomi Smart Air Purifier 4 (HEPA True H13)',
    slug: 'xiaomi-smart-air-purifier-4',
    brand: 'Xiaomi',
    category: 'Home & Living',
    price: 49999,
    comparePrice: 57999,
    stock: 14,
    images: ['/product-images/xiaomi-smart-air-purifier-4.webp'],
    tags: ['xiaomi', 'air-purifier', 'hepa', 'smarthome'],
    avgRating: 4.8,
    numReviews: 334,
    soldCount: 248,
    isFeatured: 0,
    description:
      '400 m³/h CADR removes 99.97% of 0.3µm smog, pollen, and pet dander across 48m² rooms with OLED PM2.5 readout and negative ion generator.',
  },
  {
    name: 'Stanley Quencher H2.0 FlowState Tumbler 40oz',
    slug: 'stanley-quencher-h2o-40oz-tumbler',
    brand: 'Stanley',
    category: 'Home & Living',
    price: 11499,
    comparePrice: 13999,
    stock: 36,
    images: ['/product-images/stanley-quencher-h2o-40oz-tumbler.webp'],
    tags: ['stanley', 'tumbler', 'insulated', 'bottle'],
    avgRating: 4.8,
    numReviews: 540,
    soldCount: 420,
    isFeatured: 0,
    description:
      '90% recycled 18/8 stainless steel double-wall vacuum insulation keeps drinks iced for 48 hours; cup-holder friendly base and 3-position rotating lid.',
  },
  {
    name: 'Instant Pot Duo 7-in-1 Electric Pressure Cooker 6Qt',
    slug: 'instant-pot-duo-7in1-6qt',
    brand: 'Instant Pot',
    category: 'Home & Living',
    price: 36999,
    comparePrice: 43999,
    stock: 11,
    images: ['/product-images/instant-pot-duo-7in1-6qt.webp'],
    tags: ['instant-pot', 'pressure-cooker', 'kitchen', 'slow-cooker'],
    avgRating: 4.8,
    numReviews: 288,
    soldCount: 194,
    isFeatured: 0,
    description:
      'Replaces 7 appliances—pressure cooker, slow cooker, rice maker, yogurt maker, steamer, sauté pan, and food warmer with 13 one-touch programs.',
  },
  {
    name: 'Bodum Chambord 8-Cup Borosilicate French Press',
    slug: 'bodum-chambord-8cup-french-press',
    brand: 'Bodum',
    category: 'Home & Living',
    price: 9499,
    comparePrice: 11999,
    stock: 22,
    images: ['/product-images/bodum-chambord-8cup-french-press.webp'],
    tags: ['bodum', 'french-press', 'coffee', 'glass'],
    avgRating: 4.7,
    numReviews: 196,
    soldCount: 158,
    isFeatured: 0,
    description:
      'Classic 1.0L German borosilicate carafe encased in stainless steel frame with matte polypropylene handle and stainless mesh plunger.',
  },
  {
    name: 'Tefal Unlimited Non-Stick Induction Frypan 28cm',
    slug: 'tefal-unlimited-nonstick-frypan-28cm',
    brand: 'Tefal',
    category: 'Home & Living',
    price: 10999,
    comparePrice: 13499,
    stock: 25,
    images: ['/product-images/tefal-unlimited-nonstick-frypan-28cm.webp'],
    tags: ['tefal', 'cookware', 'pan', 'kitchen'],
    avgRating: 4.7,
    numReviews: 164,
    soldCount: 142,
    isFeatured: 0,
    description:
      'Titanium 6X anti-scratch coating lasts 6x longer than standard coatings, with Thermo-Signal heat indicator and full induction base.',
  },
  {
    name: 'Nishat Linen 400TC Egyptian Cotton King Bedding Set',
    slug: 'nishat-linen-400tc-king-bedding-set',
    brand: 'Nishat Linen',
    category: 'Home & Living',
    price: 12990,
    comparePrice: 15990,
    stock: 17,
    images: ['/product-images/nishat-linen-400tc-king-bedding-set.webp'],
    tags: ['nishat', 'bedsheet', 'cotton', 'bedroom'],
    avgRating: 4.8,
    numReviews: 215,
    soldCount: 189,
    isFeatured: 0,
    description:
      '400-thread-count combed cotton sateen king bedsheet set with 2 tailored pillowcases and matching quilt cover in breathable cool mist.',
  },
  {
    name: 'BenQ ScreenBar LED Monitor Task Light',
    slug: 'benq-screenbar-led-monitor-lamp',
    brand: 'BenQ',
    category: 'Home & Living',
    price: 29999,
    comparePrice: 34999,
    stock: 10,
    images: ['/product-images/benq-screenbar-led-monitor-lamp.webp'],
    tags: ['benq', 'desk-lamp', 'led', 'workspace'],
    avgRating: 4.9,
    numReviews: 142,
    soldCount: 88,
    isFeatured: 0,
    description:
      'Asymmetric optical design illuminates your desk without creating screen glare; auto-dimming ambient light sensor and USB powered counterweight clip.',
  },
  {
    name: 'Anker Eufy RoboVac G30 Edge Smart Vacuum',
    slug: 'eufy-robovac-g30-smart-vacuum',
    brand: 'Eufy',
    category: 'Home & Living',
    price: 62999,
    comparePrice: 74999,
    stock: 8,
    images: ['/product-images/eufy-robovac-g30-smart-vacuum.webp'],
    tags: ['eufy', 'robot-vacuum', 'smarthome', 'cleaning'],
    avgRating: 4.6,
    numReviews: 175,
    soldCount: 104,
    isFeatured: 0,
    description:
      'Smart Dynamic Navigation 2.0 with 2000Pa BoostIQ suction, boundary strips for room zoning, and ultra-slim 2.85-inch body.',
  },
  {
    name: 'Bosch CleverMixx 600W Stainless Hand Blender',
    slug: 'bosch-clevermixx-600w-hand-blender',
    brand: 'Bosch',
    category: 'Home & Living',
    price: 15999,
    comparePrice: 18999,
    stock: 19,
    images: ['/product-images/bosch-clevermixx-600w-hand-blender.webp'],
    tags: ['bosch', 'blender', 'kitchen', 'appliance'],
    avgRating: 4.7,
    numReviews: 138,
    soldCount: 112,
    isFeatured: 0,
    description:
      'Ergonomic 600W motor with QuattroBlade anti-splash stainless mixing foot, calibrated beaker, and mini chopper attachment.',
  },
  {
    name: 'Philips Hue White & Color Ambiance Starter Kit',
    slug: 'philips-hue-color-starter-kit',
    brand: 'Philips Hue',
    category: 'Home & Living',
    price: 39999,
    comparePrice: 46999,
    stock: 11,
    images: ['/product-images/philips-hue-color-starter-kit.webp'],
    tags: ['philips-hue', 'smart-bulb', 'lighting', 'rgb'],
    avgRating: 4.8,
    numReviews: 162,
    soldCount: 98,
    isFeatured: 0,
    description:
      'Includes Hue Bridge and 3 E27 1100-lumen smart bulbs with 16 million colors, warm-to-cool white presets, and Alexa/HomeKit sync.',
  },
  {
    name: 'Braun TexStyle 7 Pro 3000W Steam Iron',
    slug: 'braun-texstyle-7-pro-steam-iron',
    brand: 'Braun',
    category: 'Home & Living',
    price: 22499,
    comparePrice: 26999,
    stock: 15,
    images: ['/product-images/braun-texstyle-7-pro-steam-iron.webp'],
    tags: ['braun', 'steam-iron', 'laundry', 'home'],
    avgRating: 4.7,
    numReviews: 190,
    soldCount: 156,
    isFeatured: 0,
    description:
      'World’s first FreeGlide 3D EloxalPlus soleplate glides backward over buttons and pockets with 220g/min precision steam shot.',
  },
  {
    name: 'Joseph Joseph Nest 9-Piece Mixing Bowl Set',
    slug: 'joseph-joseph-nest-9pc-bowl-set',
    brand: 'Joseph Joseph',
    category: 'Home & Living',
    price: 13499,
    comparePrice: 15999,
    stock: 20,
    images: ['/product-images/joseph-joseph-nest-9pc-bowl-set.webp'],
    tags: ['joseph-joseph', 'kitchen', 'organizer', 'baking'],
    avgRating: 4.8,
    numReviews: 124,
    soldCount: 105,
    isFeatured: 0,
    description:
      'Space-saving stackable food prep set including 2 non-slip mixing bowls, stainless mesh sieve, colander, and 5 measuring cups.',
  },

  // ==================== BEAUTY (18 PRODUCTS) ====================
  {
    name: 'The Ordinary Niacinamide 10% + Zinc 1% (30ml)',
    slug: 'the-ordinary-niacinamide-10-zinc-1',
    brand: 'The Ordinary',
    category: 'Beauty',
    price: 2899,
    comparePrice: 3699,
    stock: 46,
    images: ['/product-images/the-ordinary-niacinamide-10-zinc-1.webp'],
    tags: ['the-ordinary', 'niacinamide', 'serum', 'skincare'],
    avgRating: 4.8,
    numReviews: 890,
    soldCount: 720,
    isFeatured: 1,
    description:
      'Universal water-based brightening serum targeting visible blemishes, enlarged pores, and uneven skin texture while balancing excess sebum.',
  },
  {
    name: 'CeraVe Foaming Facial Cleanser (473ml Value)',
    slug: 'cerave-foaming-facial-cleanser-473ml',
    brand: 'CeraVe',
    category: 'Beauty',
    price: 5499,
    comparePrice: 6699,
    stock: 34,
    images: ['/product-images/cerave-foaming-facial-cleanser-473ml.webp'],
    tags: ['cerave', 'cleanser', 'ceramides', 'skincare'],
    avgRating: 4.9,
    numReviews: 640,
    soldCount: 510,
    isFeatured: 0,
    description:
      'Developed with dermatologists using 3 essential ceramides, niacinamide, and hyaluronic acid to cleanse normal-to-oily skin without stripping moisture.',
  },
  {
    name: 'La Roche-Posay Anthelios UVmune 400 SPF 50+ Fluid',
    slug: 'la-roche-posay-anthelios-spf50-fluid',
    brand: 'La Roche-Posay',
    category: 'Beauty',
    price: 6299,
    comparePrice: 7499,
    stock: 28,
    images: ['/product-images/la-roche-posay-anthelios-spf50-fluid.webp'],
    tags: ['sunscreen', 'spf50', 'la-roche-posay', 'skincare'],
    avgRating: 4.9,
    numReviews: 512,
    soldCount: 418,
    isFeatured: 0,
    description:
      'Ultra-light invisible fluid with Mexoryl 400 filter defending against ultra-long UVA rays. Sweat-resistant, zero white cast, non-comedogenic.',
  },
  {
    name: 'COSRX Advanced Snail 96 Mucin Power Essence',
    slug: 'cosrx-snail-96-mucin-essence',
    brand: 'COSRX',
    category: 'Beauty',
    price: 4499,
    comparePrice: 5499,
    stock: 39,
    images: ['/product-images/cosrx-snail-96-mucin-essence.webp'],
    tags: ['cosrx', 'k-beauty', 'snail-mucin', 'hydration'],
    avgRating: 4.8,
    numReviews: 576,
    soldCount: 465,
    isFeatured: 0,
    description:
      'Formulated with 96.3% Snail Secretion Filtrate to deeply hydrate, repair compromised skin barriers, and deliver plump glass-skin radiance.',
  },
  {
    name: "Paula's Choice Skin Perfecting 2% BHA Liquid Exfoliant",
    slug: 'paulas-choice-2-bha-exfoliant',
    brand: "Paula's Choice",
    category: 'Beauty',
    price: 9499,
    comparePrice: 11200,
    stock: 19,
    images: ['/product-images/paulas-choice-2-bha-exfoliant.webp'],
    tags: ['bha', 'salicylic-acid', 'exfoliant', 'pores'],
    avgRating: 4.9,
    numReviews: 410,
    soldCount: 294,
    isFeatured: 0,
    description:
      'Cult-favorite leave-on salicylic acid toner that unclogs congested pores, smooths fine lines, and brightens skin tone overnight.',
  },
  {
    name: 'The Ordinary Hyaluronic Acid 2% + B5 Hydrating Serum',
    slug: 'the-ordinary-hyaluronic-acid-2-b5',
    brand: 'The Ordinary',
    category: 'Beauty',
    price: 3299,
    comparePrice: 3999,
    stock: 33,
    images: ['/product-images/the-ordinary-hyaluronic-acid-2-b5.webp'],
    tags: ['hyaluronic-acid', 'serum', 'hydration', 'b5'],
    avgRating: 4.7,
    numReviews: 445,
    soldCount: 368,
    isFeatured: 0,
    description:
      'Multi-molecular hyaluronic complexes enhanced with Vitamin B5 and ceramides for instant multi-depth hydration and bouncy skin texture.',
  },
  {
    name: 'Bioderma Sensibio H2O Micellar Water (500ml)',
    slug: 'bioderma-sensibio-h2o-micellar-500ml',
    brand: 'Bioderma',
    category: 'Beauty',
    price: 4199,
    comparePrice: 4999,
    stock: 30,
    images: ['/product-images/bioderma-sensibio-h2o-micellar-500ml.webp'],
    tags: ['bioderma', 'micellar', 'makeup-remover', 'sensitive'],
    avgRating: 4.9,
    numReviews: 382,
    soldCount: 312,
    isFeatured: 0,
    description:
      'Dermatological physiological-pH micellar cleansing water that removes waterproof makeup and urban pollutants gently without rinsing.',
  },
  {
    name: 'Garnier Vitamin C Brightening Serum (30ml)',
    slug: 'garnier-vitamin-c-brightening-serum',
    brand: 'Garnier',
    category: 'Beauty',
    price: 2299,
    comparePrice: 2899,
    stock: 42,
    images: ['/product-images/garnier-vitamin-c-brightening-serum.webp'],
    tags: ['garnier', 'vitamin-c', 'dark-spots', 'serum'],
    avgRating: 4.6,
    numReviews: 396,
    soldCount: 354,
    isFeatured: 0,
    description:
      'Concentrated 3.5% Vitamin C, Niacinamide, and Salicylic Acid formula visibly fading dark spots and boosting glow in 6 days.',
  },
  {
    name: 'Beauty of Joseon Relief Sun: Rice + Probiotics SPF50+',
    slug: 'beauty-of-joseon-relief-sun-spf50',
    brand: 'Beauty of Joseon',
    category: 'Beauty',
    price: 4299,
    comparePrice: 5199,
    stock: 4,
    lowStockThreshold: 5,
    images: ['/product-images/beauty-of-joseon-relief-sun-spf50.webp'],
    tags: ['k-beauty', 'sunscreen', 'rice-extract', 'spf50'],
    avgRating: 4.9,
    numReviews: 618,
    soldCount: 492,
    isFeatured: 0,
    description:
      'Weightless organic moisturizer-like sunscreen enriched with 30% rice extract and grain fermented extracts for dewy, zero-pilling daily wear.',
  },
  {
    name: 'CeraVe Moisturizing Cream with Pump (454g)',
    slug: 'cerave-moisturizing-cream-pump-454g',
    brand: 'CeraVe',
    category: 'Beauty',
    price: 5999,
    comparePrice: 7200,
    stock: 23,
    images: ['/product-images/cerave-moisturizing-cream-pump-454g.webp'],
    tags: ['cerave', 'moisturizer', 'dry-skin', 'ceramides'],
    avgRating: 4.8,
    numReviews: 420,
    soldCount: 315,
    isFeatured: 0,
    description:
      'Rich, non-greasy MVE-delivery barrier cream offering 24-hour hydration for dry to very dry skin on both face and body.',
  },
  {
    name: 'Maybelline Sky High Lash Sensational Mascara',
    slug: 'maybelline-sky-high-mascara',
    brand: 'Maybelline',
    category: 'Beauty',
    price: 2999,
    comparePrice: 3699,
    stock: 35,
    images: ['/product-images/maybelline-sky-high-mascara.webp'],
    tags: ['maybelline', 'mascara', 'makeup', 'lashes'],
    avgRating: 4.7,
    numReviews: 510,
    soldCount: 428,
    isFeatured: 0,
    description:
      'Bamboo extract and fiber-infused lengthening formula paired with the Flex Tower brush that coats every lash from root to tip.',
  },
  {
    name: 'MAC Retro Matte Lipstick — Ruby Woo',
    slug: 'mac-retro-matte-lipstick-ruby-woo',
    brand: 'MAC Cosmetics',
    category: 'Beauty',
    price: 6899,
    comparePrice: 7999,
    stock: 18,
    images: ['/product-images/mac-retro-matte-lipstick-ruby-woo.webp'],
    tags: ['mac', 'lipstick', 'matte', 'ruby-woo'],
    avgRating: 4.8,
    numReviews: 295,
    soldCount: 214,
    isFeatured: 0,
    description:
      'Iconic vivid blue-red ultra-matte lipstick delivering 8-hour color-true pigment payoff with zero feathering.',
  },
  {
    name: 'L’Oréal Paris Revitalift Glycolic Bright Day Cream',
    slug: 'loreal-glycolic-bright-day-cream',
    brand: "L'Oréal Paris",
    category: 'Beauty',
    price: 2799,
    comparePrice: 3499,
    stock: 27,
    images: ['/product-images/loreal-glycolic-bright-day-cream.webp'],
    tags: ['loreal', 'glycolic', 'day-cream', 'spf17'],
    avgRating: 4.6,
    numReviews: 230,
    soldCount: 186,
    isFeatured: 0,
    description:
      'Formulated with brightening glycolic acid and SPF 17 protection to smooth dullness and promote even luminous skin tone.',
  },
  {
    name: 'Olaplex No. 3 Hair Perfector Repair Treatment (100ml)',
    slug: 'olaplex-no3-hair-perfector-100ml',
    brand: 'Olaplex',
    category: 'Beauty',
    price: 7999,
    comparePrice: 9499,
    stock: 16,
    images: ['/product-images/olaplex-no3-hair-perfector-100ml.webp'],
    tags: ['olaplex', 'haircare', 'bond-repair', 'treatment'],
    avgRating: 4.8,
    numReviews: 342,
    soldCount: 238,
    isFeatured: 0,
    description:
      'Patented bond-building pre-shampoo treatment that visibly strengthens damaged, bleached, and heat-styled hair from the inside out.',
  },
  {
    name: 'Moroccanoil Treatment Original Hair Oil (100ml)',
    slug: 'moroccanoil-treatment-original-100ml',
    brand: 'Moroccanoil',
    category: 'Beauty',
    price: 11499,
    comparePrice: 13499,
    stock: 12,
    images: ['/product-images/moroccanoil-treatment-original-100ml.webp'],
    tags: ['moroccanoil', 'argan-oil', 'haircare', 'shine'],
    avgRating: 4.9,
    numReviews: 276,
    soldCount: 192,
    isFeatured: 0,
    description:
      'Antioxidant-rich argan oil elixir detangling frizz, speeding up blow-dry time, and imparting weightless silky shine.',
  },
  {
    name: 'Dior Sauvage Eau de Parfum (100ml)',
    slug: 'dior-sauvage-eau-de-parfum-100ml',
    brand: 'Dior',
    category: 'Beauty',
    price: 38999,
    comparePrice: 43999,
    stock: 9,
    images: ['/product-images/dior-sauvage-eau-de-parfum-100ml.webp'],
    tags: ['dior', 'perfume', 'fragrance', 'mens'],
    avgRating: 4.9,
    numReviews: 384,
    soldCount: 245,
    isFeatured: 0,
    description:
      'Crisp Calabrian bergamot wrapped in smoky Papua New Guinean vanilla, Sichuan pepper, and warm ambroxan trails.',
  },
  {
    name: 'LANEIGE Lip Sleeping Mask Berry (20g)',
    slug: 'laneige-lip-sleeping-mask-berry',
    brand: 'LANEIGE',
    category: 'Beauty',
    price: 4999,
    comparePrice: 5999,
    stock: 26,
    images: ['/product-images/laneige-lip-sleeping-mask-berry.webp'],
    tags: ['laneige', 'lip-mask', 'k-beauty', 'overnight'],
    avgRating: 4.8,
    numReviews: 468,
    soldCount: 382,
    isFeatured: 0,
    description:
      'Leave-on overnight lip balm powered by Berry Fruit Complex, Vitamin C, and shea butter to lock in moisture until morning.',
  },
  {
    name: 'Philips OneBlade Face + Body Hybrid Trimmer',
    slug: 'philips-oneblade-face-body-trimmer',
    brand: 'Philips',
    category: 'Beauty',
    price: 11999,
    comparePrice: 14499,
    stock: 21,
    images: ['/product-images/philips-oneblade-face-body-trimmer.webp'],
    tags: ['philips', 'trimmer', 'grooming', 'waterproof'],
    avgRating: 4.7,
    numReviews: 315,
    soldCount: 262,
    isFeatured: 0,
    description:
      'Dual-sided blade moves 12,000 times per minute to trim, edge, and shave any hair length comfortably wet or dry with 5-in-1 adjustable comb.',
  },

  // ==================== GROCERIES (18 PRODUCTS) ====================
  {
    name: 'Davidoff Café Rich Aroma Instant Coffee (100g)',
    slug: 'davidoff-cafe-rich-aroma-100g',
    brand: 'Davidoff',
    category: 'Groceries',
    price: 2599,
    comparePrice: 3199,
    stock: 38,
    images: ['/product-images/davidoff-cafe-rich-aroma-100g.webp'],
    tags: ['davidoff', 'coffee', 'arabica', 'instant'],
    avgRating: 4.9,
    numReviews: 445,
    soldCount: 392,
    isFeatured: 1,
    description:
      '100% South American and East African Arabica beans roasted for a vibrant, full-bodied aromatic cup with delicate spicy notes.',
  },
  {
    name: 'Lavazza Qualità Oro 100% Arabica Whole Beans (1kg)',
    slug: 'lavazza-qualita-oro-1kg-beans',
    brand: 'Lavazza',
    category: 'Groceries',
    price: 6899,
    comparePrice: 8299,
    stock: 19,
    images: ['/product-images/lavazza-qualita-oro-1kg-beans.webp'],
    tags: ['lavazza', 'coffee-beans', 'espresso', 'arabica'],
    avgRating: 4.8,
    numReviews: 268,
    soldCount: 198,
    isFeatured: 0,
    description:
      'Italian medium-roast symphony of six Central and South American Arabica varieties delivering floral fragrance and honey-sweet crema.',
  },
  {
    name: 'Nescafé Gold Blend Smooth Instant Coffee (200g)',
    slug: 'nescafe-gold-blend-200g',
    brand: 'Nescafé',
    category: 'Groceries',
    price: 3499,
    comparePrice: 4199,
    stock: 42,
    images: ['/product-images/nescafe-gold-blend-200g.webp'],
    tags: ['nescafe', 'coffee', 'pantry', 'breakfast'],
    avgRating: 4.7,
    numReviews: 392,
    soldCount: 340,
    isFeatured: 0,
    description:
      'Mountain-grown Arabica and Robusta beans golden-roasted and freeze-dried to preserve smooth crema and balanced aroma.',
  },
  {
    name: 'Borges Extra Virgin Olive Oil Glass Bottle (1L)',
    slug: 'borges-extra-virgin-olive-oil-1l',
    brand: 'Borges',
    category: 'Groceries',
    price: 4299,
    comparePrice: 4999,
    stock: 27,
    images: ['/product-images/borges-extra-virgin-olive-oil-1l.webp'],
    tags: ['borges', 'olive-oil', 'cooking', 'mediterranean'],
    avgRating: 4.8,
    numReviews: 312,
    soldCount: 254,
    isFeatured: 0,
    description:
      'First cold-pressed Spanish extra virgin olive oil rich in antioxidants, ideal for salads, dressings, and everyday wholesome cooking.',
  },
  {
    name: 'Nutella Hazelnut Spread with Cocoa (750g Jar)',
    slug: 'nutella-hazelnut-spread-750g',
    brand: 'Ferrero',
    category: 'Groceries',
    price: 2499,
    comparePrice: 2999,
    stock: 34,
    images: ['/product-images/nutella-hazelnut-spread-750g.webp'],
    tags: ['nutella', 'chocolate', 'spread', 'breakfast'],
    avgRating: 4.9,
    numReviews: 580,
    soldCount: 490,
    isFeatured: 0,
    description:
      'Original creamy roasted hazelnut and rich cocoa breakfast spread crafted with zero artificial preservatives or colorings.',
  },
  {
    name: 'Tapal Danedar Black Tea Family Pack (900g)',
    slug: 'tapal-danedar-black-tea-900g',
    brand: 'Tapal',
    category: 'Groceries',
    price: 1899,
    comparePrice: 2150,
    stock: 56,
    images: ['/product-images/tapal-danedar-black-tea-900g.webp'],
    tags: ['tapal', 'chai', 'tea', 'pantry'],
    avgRating: 4.8,
    numReviews: 645,
    soldCount: 590,
    isFeatured: 0,
    description:
      'Kenya-sourced fine granular tea leaves blended for brisk color, malty richness, and classic Pakistani doodh patti & breakfast chai.',
  },
  {
    name: 'Lipton Yellow Label Black Tea Jar (800g)',
    slug: 'lipton-yellow-label-tea-800g',
    brand: 'Lipton',
    category: 'Groceries',
    price: 1799,
    comparePrice: 2050,
    stock: 48,
    images: ['/product-images/lipton-yellow-label-tea-800g.webp'],
    tags: ['lipton', 'tea', 'chai', 'breakfast'],
    avgRating: 4.7,
    numReviews: 412,
    soldCount: 378,
    isFeatured: 0,
    description:
      'Sun-ripened tea leaves picked at peak freshness and sealed in an airtight jar for crisp golden flavor every morning.',
  },
  {
    name: 'Langnese Pure Wildflower Blossom Honey (500g)',
    slug: 'langnese-wildflower-honey-500g',
    brand: 'Langnese',
    category: 'Groceries',
    price: 2799,
    comparePrice: 3299,
    stock: 22,
    images: ['/product-images/langnese-wildflower-honey-500g.webp'],
    tags: ['langnese', 'honey', 'natural', 'breakfast'],
    avgRating: 4.8,
    numReviews: 214,
    soldCount: 168,
    isFeatured: 0,
    description:
      'Pure German-bottled golden blossom honey gently harvested without pasteurization damage for natural floral sweetness.',
  },
  {
    name: 'Guard Ultimate Long-Grain Basmati Rice (5kg)',
    slug: 'guard-ultimate-basmati-rice-5kg',
    brand: 'Guard',
    category: 'Groceries',
    price: 2450,
    comparePrice: 2799,
    stock: 40,
    images: ['/product-images/guard-ultimate-basmati-rice-5kg.webp'],
    tags: ['guard', 'basmati', 'rice', 'staple'],
    avgRating: 4.7,
    numReviews: 356,
    soldCount: 325,
    isFeatured: 0,
    description:
      'Aged Super Kernel extra-long grain basmati rice delivering fluffy separation and traditional aroma for biryani and pulao.',
  },
  {
    name: "Kellogg's Crunchy Almond & Honey Granola (380g)",
    slug: 'kelloggs-almond-honey-granola-380g',
    brand: "Kellogg's",
    category: 'Groceries',
    price: 1599,
    comparePrice: 1899,
    stock: 29,
    images: ['/product-images/kelloggs-almond-honey-granola-380g.webp'],
    tags: ['kelloggs', 'granola', 'cereal', 'oats'],
    avgRating: 4.6,
    numReviews: 188,
    soldCount: 156,
    isFeatured: 0,
    description:
      'Oven-toasted whole grain oat clusters baked with sliced roasted almonds and pure honey—high in dietary fiber.',
  },
  {
    name: 'Lindt Excellence 70% Cocoa Dark Chocolate (100g)',
    slug: 'lindt-excellence-70-cocoa-100g',
    brand: 'Lindt',
    category: 'Groceries',
    price: 1199,
    comparePrice: 1450,
    stock: 45,
    images: ['/product-images/lindt-excellence-70-cocoa-100g.webp'],
    tags: ['lindt', 'chocolate', 'dark-chocolate', 'snacks'],
    avgRating: 4.9,
    numReviews: 342,
    soldCount: 310,
    isFeatured: 0,
    description:
      'Swiss master chocolatiers craft this fine thin bar with balanced cocoa intensity, subtle vanilla notes, and silky snap.',
  },
  {
    name: 'National Himalayan Pink Salt Grinder (200g)',
    slug: 'national-himalayan-pink-salt-200g',
    brand: 'National Foods',
    category: 'Groceries',
    price: 549,
    comparePrice: 699,
    stock: 64,
    images: ['/product-images/national-himalayan-pink-salt-200g.webp'],
    tags: ['salt', 'spices', 'national', 'kitchen'],
    avgRating: 4.6,
    numReviews: 230,
    soldCount: 280,
    isFeatured: 0,
    description:
      'Unrefined Khewra pink rock salt rich in natural trace minerals packed in a reusable coarse-to-fine ceramic grinder.',
  },
  {
    name: 'Shan Signature Biryani & Karahi Combo (6-Pack)',
    slug: 'shan-biryani-karahi-masala-combo',
    brand: 'Shan Foods',
    category: 'Groceries',
    price: 899,
    comparePrice: 1080,
    stock: 52,
    images: ['/product-images/shan-biryani-karahi-masala-combo.webp'],
    tags: ['shan', 'spices', 'masala', 'biryani'],
    avgRating: 4.8,
    numReviews: 315,
    soldCount: 390,
    isFeatured: 0,
    description:
      'Six classic spice mixes—Sindhi Biryani, Bombay Biryani, Chicken Karahi, Nihari, Chicken Tikka, and Qorma—for authentic home meals.',
  },
  {
    name: 'Quaker Old Fashioned Wholegrain Rolled Oats (1kg)',
    slug: 'quaker-wholegrain-rolled-oats-1kg',
    brand: 'Quaker',
    category: 'Groceries',
    price: 1399,
    comparePrice: 1699,
    stock: 36,
    images: ['/product-images/quaker-wholegrain-rolled-oats-1kg.webp'],
    tags: ['quaker', 'oats', 'breakfast', 'healthy'],
    avgRating: 4.7,
    numReviews: 248,
    soldCount: 215,
    isFeatured: 0,
    description:
      '100% wholegrain heart-healthy rolled oats packed with soluble beta-glucan fiber for warm porridge, overnight oats, or smoothies.',
  },
  {
    name: 'Skippy Super Chunk Peanut Butter (462g)',
    slug: 'skippy-super-chunk-peanut-butter-462g',
    brand: 'Skippy',
    category: 'Groceries',
    price: 1649,
    comparePrice: 1999,
    stock: 28,
    images: ['/product-images/skippy-super-chunk-peanut-butter-462g.webp'],
    tags: ['skippy', 'peanut-butter', 'protein', 'spread'],
    avgRating: 4.7,
    numReviews: 205,
    soldCount: 184,
    isFeatured: 0,
    description:
      '7g of protein per serving blended with real roasted peanut crunch—zero trans fats and ready for toast, shakes, and baking.',
  },
  {
    name: 'Monini Classico Extra Virgin Olive Oil (750ml)',
    slug: 'monini-classico-olive-oil-750ml',
    brand: 'Monini',
    category: 'Groceries',
    price: 3699,
    comparePrice: 4399,
    stock: 20,
    images: ['/product-images/monini-classico-olive-oil-750ml.webp'],
    tags: ['monini', 'olive-oil', 'italian', 'cooking'],
    avgRating: 4.8,
    numReviews: 142,
    soldCount: 120,
    isFeatured: 0,
    description:
      'Balanced Italian cold-extracted extra virgin olive oil with fresh cut-grass aroma and smooth peppery finish.',
  },
  {
    name: 'Twinings Pure Peppermint & Green Tea Duo (50 Bags)',
    slug: 'twinings-peppermint-green-tea-duo',
    brand: 'Twinings',
    category: 'Groceries',
    price: 1999,
    comparePrice: 2399,
    stock: 0,
    images: ['/product-images/twinings-peppermint-green-tea-duo.webp'],
    tags: ['twinings', 'green-tea', 'herbal', 'tea'],
    avgRating: 4.7,
    numReviews: 164,
    soldCount: 142,
    isFeatured: 0,
    description:
      'Two 25-bag foil-sealed boxes pairing refreshing caffeine-free Pure Peppermint with smooth Pure Green Tea.',
  },
  {
    name: 'Lotte Choco Pie Marshmallow Snack Box (12-Pack)',
    slug: 'lotte-choco-pie-12pack',
    brand: 'Lotte',
    category: 'Groceries',
    price: 949,
    comparePrice: 1150,
    stock: 45,
    images: ['/product-images/lotte-choco-pie-12pack.webp'],
    tags: ['lotte', 'snacks', 'chocolate', 'biscuits'],
    avgRating: 4.7,
    numReviews: 290,
    soldCount: 310,
    isFeatured: 0,
    description:
      'Twelve individually wrapped soft sponge cakes filled with fluffy marshmallow cream and coated in rich milk chocolate.',
  },
];

function insertProductsTx(items: SeedProduct[], now: string) {
  const insertProduct = db.prepare(`
    INSERT INTO products (
      id, name, slug, description, brand, category, price, comparePrice,
      stock, lowStockThreshold, images, tags, avgRating, numReviews,
      soldCount, isFeatured, isActive, createdAt, updatedAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `);

  for (const p of items) {
    insertProduct.run(
      crypto.randomUUID(),
      p.name,
      p.slug,
      p.description,
      p.brand,
      p.category,
      p.price,
      p.comparePrice,
      p.stock,
      p.lowStockThreshold ?? 5,
      JSON.stringify(p.images),
      JSON.stringify(p.tags),
      p.avgRating,
      p.numReviews,
      p.soldCount,
      p.isFeatured,
      now,
      now
    );
  }
}

export function seedDatabase(): void {
  const now = new Date().toISOString();

  // Set default Deal of the Day countdown target (always 8h 23m from first boot if not set)
  const existingDeal = db.prepare('SELECT value FROM settings WHERE key = ?').get('dealEndTime') as
    | { value: string }
    | undefined;
  if (!existingDeal) {
    const dealEnd = new Date(Date.now() + (8 * 3600 + 23 * 60 + 45) * 1000).toISOString();
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('dealEndTime', dealEnd);
  }

  const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
  const hasPlaceholderCatalog = db
    .prepare("SELECT id FROM products WHERE slug LIKE 'bloop-%' LIMIT 1")
    .get();

  if (productCount.count === 0) {
    db.transaction(() => {
      insertProductsTx(SEED_PRODUCTS, now);
    })();
  } else if (hasPlaceholderCatalog && productCount.count < 100) {
    // Idempotent upgrade from initial placeholder catalog to the 108-product real marketplace catalog
    db.transaction(() => {
      db.prepare('DELETE FROM products').run();
      insertProductsTx(SEED_PRODUCTS, now);

      const topProducts = db
        .prepare('SELECT id, name, price, images FROM products ORDER BY soldCount DESC LIMIT 4')
        .all() as Array<{ id: string; name: string; price: number; images: string }>;

      if (topProducts.length >= 4) {
        const p0 = { ...topProducts[0], img: JSON.parse(topProducts[0].images)[0] };
        const p1 = { ...topProducts[1], img: JSON.parse(topProducts[1].images)[0] };
        const p2 = { ...topProducts[2], img: JSON.parse(topProducts[2].images)[0] };
        const p3 = { ...topProducts[3], img: JSON.parse(topProducts[3].images)[0] };

        const existingOrders = db.prepare('SELECT id, orderNumber, items FROM orders').all() as Array<{
          id: string;
          orderNumber: string;
          items: string;
        }>;
        for (const ord of existingOrders) {
          let updatedItems: Array<{ product: string; name: string; image: string; price: number; quantity: number }> | null = null;
          if (ord.orderNumber === 'BLP-20261203-1042') {
            updatedItems = [{ product: p0.id, name: p0.name, image: p0.img, price: p0.price, quantity: 1 }];
          } else if (ord.orderNumber === 'BLP-20261205-2081') {
            updatedItems = [{ product: p1.id, name: p1.name, image: p1.img, price: p1.price, quantity: 1 }];
          } else if (ord.orderNumber === 'BLP-20261206-3190') {
            updatedItems = [
              { product: p2.id, name: p2.name, image: p2.img, price: p2.price, quantity: 1 },
              { product: p3.id, name: p3.name, image: p3.img, price: p3.price, quantity: 1 },
            ];
          }
          if (updatedItems) {
            db.prepare('UPDATE orders SET items = ?, updatedAt = ? WHERE id = ?').run(
              JSON.stringify(updatedItems),
              now,
              ord.id
            );
          }
        }

        // Update any orphaned reviews to reference the new AirPods Pro 2nd Gen product
        db.prepare('UPDATE reviews SET productId = ? WHERE productId NOT IN (SELECT id FROM products)').run(p0.id);
      }
    })();
  } else {
    // Sync any seeded products that still hold legacy shared images with their dedicated /product-images/ asset & description
    const needsImageSync = db
      .prepare(
        "SELECT slug FROM products WHERE images LIKE '%/src/assets/images/%' OR images LIKE '%svg:%' OR images LIKE '%/product-images/%.jpg%' OR images LIKE '%/product-images/%.png%' OR images LIKE '%/product-images/%.jpeg%' LIMIT 1"
      )
      .get();
    if (needsImageSync) {
      db.transaction(() => {
        const updateProd = db.prepare('UPDATE products SET images = ?, description = ?, updatedAt = ? WHERE slug = ?');
        for (const prod of SEED_PRODUCTS) {
          updateProd.run(JSON.stringify(prod.images), prod.description, now, prod.slug);
        }
        const prodImgById = new Map<string, string>();
        const rows = db.prepare('SELECT id, images FROM products').all() as Array<{ id: string; images: string }>;
        for (const r of rows) {
          const imgs = JSON.parse(r.images || '[]') as string[];
          if (imgs[0]) prodImgById.set(r.id, imgs[0]);
        }
        const orders = db.prepare('SELECT id, items FROM orders').all() as Array<{ id: string; items: string }>;
        for (const o of orders) {
          const items = JSON.parse(o.items || '[]') as Array<{ product: string; image: string }>;
          let changed = false;
          for (const item of items) {
            const fresh = prodImgById.get(item.product);
            if (fresh && fresh !== item.image) {
              item.image = fresh;
              changed = true;
            }
          }
          if (changed) {
            db.prepare('UPDATE orders SET items = ?, updatedAt = ? WHERE id = ?').run(JSON.stringify(items), now, o.id);
          }
        }
      })();
    }
  }

  // Seed sample customer records & orders for realistic store analytics if empty
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count === 0) {
    const ayeshaId = crypto.randomUUID();
    const aliId = crypto.randomUUID();
    // Placeholder non-loginable hash for display sample accounts unless user registers their own
    const sampleHash = bcrypt.hashSync(crypto.randomBytes(24).toString('hex'), 10);

    const insertUser = db.prepare(`
      INSERT INTO users (id, name, email, passwordHash, role, phone, avatarUrl, addresses, isActive, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, 'customer', ?, '', ?, 1, ?, ?)
    `);

    const ayeshaAddress = [
      {
        id: crypto.randomUUID(),
        label: 'Home',
        fullName: 'Ayesha Khan',
        phone: '0300-5550142',
        line1: 'House 14, Street 6, Gulberg III',
        city: 'Lahore',
        province: 'Punjab',
        postalCode: '54660',
        isDefault: true,
      },
    ];
    const aliAddress = [
      {
        id: crypto.randomUUID(),
        label: 'Office',
        fullName: 'Ali Raza',
        phone: '0321-5550199',
        line1: 'Plot 22, Clifton Block 4',
        city: 'Karachi',
        province: 'Sindh',
        postalCode: '75600',
        isDefault: true,
      },
    ];

    const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString();
    insertUser.run(ayeshaId, 'Ayesha Khan', 'ayesha.sample@bloop.pk', sampleHash, '0300-5550142', JSON.stringify(ayeshaAddress), daysAgo(6), daysAgo(6));
    insertUser.run(aliId, 'Ali Raza', 'ali.sample@bloop.pk', sampleHash, '0321-5550199', JSON.stringify(aliAddress), daysAgo(4), daysAgo(4));

    const firstProducts = db.prepare('SELECT id, name, price, images FROM products LIMIT 4').all() as Array<{
      id: string;
      name: string;
      price: number;
      images: string;
    }>;

    if (firstProducts.length >= 4) {
      const insertOrder = db.prepare(`
        INSERT INTO orders (
          id, orderNumber, userId, items, shippingAddress, paymentMethod, paymentResult,
          itemsPrice, shippingPrice, taxPrice, totalPrice, status, statusHistory,
          isPaid, paidAt, deliveredAt, cancelledAt, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)
      `);

      const p0Img = JSON.parse(firstProducts[0].images)[0];
      const p1Img = JSON.parse(firstProducts[1].images)[0];
      const p2Img = JSON.parse(firstProducts[2].images)[0];
      const p3Img = JSON.parse(firstProducts[3].images)[0];

      // Order 1: Delivered 4 days ago
      const d4 = daysAgo(4);
      insertOrder.run(
        crypto.randomUUID(),
        'BLP-20261203-1042',
        ayeshaId,
        JSON.stringify([{ product: firstProducts[0].id, name: firstProducts[0].name, image: p0Img, price: firstProducts[0].price, quantity: 1 }]),
        JSON.stringify(ayeshaAddress[0]),
        'COD',
        JSON.stringify({ status: 'paid' }),
        firstProducts[0].price,
        0,
        Math.round(firstProducts[0].price * 0.05),
        Math.round(firstProducts[0].price * 1.05),
        'Delivered',
        JSON.stringify([
          { status: 'Pending', at: daysAgo(5) },
          { status: 'Processing', at: daysAgo(5) },
          { status: 'Shipped', at: daysAgo(4) },
          { status: 'Delivered', at: d4 },
        ]),
        1,
        d4,
        d4,
        daysAgo(5),
        d4
      );

      // Order 2: Shipped 2 days ago
      const d2 = daysAgo(2);
      insertOrder.run(
        crypto.randomUUID(),
        'BLP-20261205-2081',
        aliId,
        JSON.stringify([{ product: firstProducts[1].id, name: firstProducts[1].name, image: p1Img, price: firstProducts[1].price, quantity: 1 }]),
        JSON.stringify(aliAddress[0]),
        'CARD',
        JSON.stringify({ status: 'paid', cardBrand: 'Visa', last4: '4242', transactionId: 'TXN-DEMO-88412' }),
        firstProducts[1].price,
        0,
        Math.round(firstProducts[1].price * 0.05),
        Math.round(firstProducts[1].price * 1.05),
        'Shipped',
        JSON.stringify([
          { status: 'Pending', at: daysAgo(3) },
          { status: 'Processing', at: daysAgo(2) },
          { status: 'Shipped', at: d2 },
        ]),
        1,
        daysAgo(3),
        null,
        daysAgo(3),
        d2
      );

      // Order 3: Processing 1 day ago
      const d1 = daysAgo(1);
      const ord3Sub = firstProducts[2].price + firstProducts[3].price;
      insertOrder.run(
        crypto.randomUUID(),
        'BLP-20261206-3190',
        ayeshaId,
        JSON.stringify([
          { product: firstProducts[2].id, name: firstProducts[2].name, image: p2Img, price: firstProducts[2].price, quantity: 1 },
          { product: firstProducts[3].id, name: firstProducts[3].name, image: p3Img, price: firstProducts[3].price, quantity: 1 },
        ]),
        JSON.stringify(ayeshaAddress[0]),
        'COD',
        JSON.stringify({ status: 'pending' }),
        ord3Sub,
        0,
        Math.round(ord3Sub * 0.05),
        Math.round(ord3Sub * 1.05),
        'Processing',
        JSON.stringify([
          { status: 'Pending', at: d1 },
          { status: 'Processing', at: now },
        ]),
        0,
        null,
        null,
        d1,
        now
      );

      // Sample verified review
      db.prepare(`
        INSERT INTO reviews (id, userId, productId, userName, rating, title, comment, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, 5, ?, ?, ?, ?)
      `).run(
        crypto.randomUUID(),
        ayeshaId,
        firstProducts[0].id,
        'Ayesha Khan',
        'Crisp sound & authentic PTA sealed box',
        'Noise cancellation works really well on my daily commute and delivery arrived next day in Lahore.',
        d4,
        d4
      );
    }
  }
}
