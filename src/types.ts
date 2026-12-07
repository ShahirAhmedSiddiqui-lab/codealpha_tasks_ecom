export type CategoryName =
  | 'Mobiles'
  | 'Electronics'
  | 'Fashion'
  | 'Home & Living'
  | 'Beauty'
  | 'Groceries';

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  province: string;
  postalCode: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  phone: string;
  avatarUrl: string;
  addresses: Address[];
  isActive: boolean;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  brand: string;
  category: CategoryName;
  price: number;
  comparePrice: number | null;
  stock: number;
  lowStockThreshold: number;
  images: string[];
  tags: string[];
  avgRating: number;
  numReviews: number;
  soldCount: number;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  product: Product;
}

export interface CartSummary {
  itemsPrice: number;
  shippingPrice: number;
  taxPrice: number;
  totalPrice: number;
  freeShippingThreshold: number;
}

export interface Review {
  id: string;
  userId: string;
  productId: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  product: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  items: OrderItem[];
  shippingAddress: Omit<Address, 'id' | 'label' | 'isDefault'>;
  paymentMethod: 'COD' | 'CARD';
  paymentResult: {
    status: string;
    cardBrand?: string;
    last4?: string;
    transactionId?: string;
  };
  itemsPrice: number;
  shippingPrice: number;
  taxPrice: number;
  totalPrice: number;
  status: OrderStatus;
  statusHistory: Array<{
    status: OrderStatus;
    changedBy?: string;
    at: string;
  }>;
  isPaid: boolean;
  paidAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  customerName?: string;
  customerEmail?: string;
}

export interface AdminStats {
  totalSales: number;
  totalOrders: number;
  totalUsers: number;
  totalProducts: number;
  lowStockCount: number;
  salesLast7Days: Array<{ date: string; label: string; sales: number; orders: number }>;
  statusCounts: Record<OrderStatus, number>;
  recentOrders: Order[];
  topProducts: Product[];
}
