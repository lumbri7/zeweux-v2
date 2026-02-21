/**
 * =======================================================================================
 * API ABSTRACTION LAYER (PRODUCTION READY)
 * =======================================================================================
 * Major changes: getProducts/getProductById/getProductBySlug wired to /api/public/products;
 * getOrders to /api/admin/orders; placeOrder to POST /api/orders; getMyOrders to GET /api/orders;
 * createProduct + uploadProductImage for admin product creation. Mappers normalize backend
 * product/order shape to frontend Product/Order types. Error handling and non-JSON response handling added.
 */
import type { Product, Category, Customer, Order, Discount, Coupon, Ticket, ProductTag, Offer, HomepageContent, Address, CartItem } from './types';
import { type User } from '@/hooks/useAuth';

// --- API FETCH HELPER (PRODUCTION READY) ---

/** Base URL for API: env set => use it; browser + no env => /api (proxied to backend in dev). */
function getBaseUrl(): string {
  if (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_URL) return process.env.NEXT_PUBLIC_API_URL;
  if (typeof window !== 'undefined') return '/api'; // same-origin; Next.js rewrites proxy to backend
  return 'http://localhost:5000/api';
}

async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const BASE_URL = getBaseUrl();
  
  // Get token from localStorage if available
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  // Add authorization header if token exists
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('authToken');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    return { success: false, message: response.statusText || 'Invalid response' };
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    return { success: false, message: 'Invalid JSON response from server' };
  }

  // Return response as-is; callers must check success/status for errors
  return data;
}

/** Map backend product (public API shape) to frontend Product type. */
function mapBackendProduct(p: {
  id: string;
  name: string;
  description?: string;
  sku: string;
  status?: string;
  sellingPrice: number;
  originalPrice?: number | null;
  discountPercent?: number | null;
  images?: unknown;
  colors?: unknown;
  sizes?: unknown;
  stock?: number | null;
  isPOD?: boolean;
  gsm?: number | null;
  baseFabric?: string | null;
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  subCategory?: {
    id: string;
    name: string;
    slug: string;
  };
}): Product {
  const slug = p.sku || p.id;
  const cat = p.category ? p.category.name : 'Uncategorized';
  const images = Array.isArray(p.images) ? p.images as { id?: string; url: string; color?: string }[] : [];
  const imageList = images.map((img, i) => ({
    id: (typeof img === 'object' && img?.id) ? String(img.id) : `img-${i}`,
    url: typeof img === 'object' && img?.url ? String(img.url) : String(img),
    color: typeof img === 'object' && img?.color ? String(img.color) : undefined,
  }));
  
  return {
    id: p.id,
    name: p.name,
    slug,
    sku: p.sku,
    status: (p.status === 'active' || p.status === 'inactive') ? p.status as 'active' | 'inactive' : 'active' as const,
    description: p.description ?? '',
    images: imageList,
    price: Number(p.sellingPrice),
    originalPrice: p.originalPrice != null ? Number(p.originalPrice) : Number(p.sellingPrice),
    category: p.category ? { id: p.category.id, name: p.category.name } : { id: 'uncategorized', name: 'Uncategorized' },
    stock: p.stock != null ? Number(p.stock) : 0,
    productType: (p.isPOD ? 'pod' : 'normal') as 'pod' | 'normal' | 'limited edition',
    gsm: p.gsm ?? undefined,
    baseFabric: p.baseFabric ?? undefined,
    sizes: Array.isArray(p.sizes) ? p.sizes as string[] : [],
    colors: Array.isArray(p.colors) ? p.colors as string[] : [],
  };
}

/** Map backend order (admin/list shape) to frontend Order type. */
function mapBackendOrder(o: {
  id: string;
  orderId: string;
  status: string;
  paymentMode: string;
  totalAmount: number;
  addressSnapshot?: unknown;
  createdAt: string;
  user?: { id: string; name: string | null; email: string | null } | null;
  items?: { quantity: number; size: string | null; color: string | null; product: unknown }[];
}): Order {
  const addr = (o.addressSnapshot && typeof o.addressSnapshot === 'object') ? o.addressSnapshot as Record<string, unknown> : {};
  const shippingAddress: Address = {
    id: '',
    street: [addr.address1, addr.address2].filter(Boolean).join(', '),
    city: String(addr.city ?? ''),
    state: String(addr.state ?? ''),
    zip: String(addr.pincode ?? addr.zip ?? ''),
    country: String(addr.country ?? ''),
    isDefault: false,
  };
  const items: CartItem[] = (Array.isArray(o.items) ? o.items : []).map((it) => ({
    product: mapBackendProduct(it.product as Parameters<typeof mapBackendProduct>[0]),
    quantity: it.quantity,
    size: it.size ?? '',
    color: it.color ?? '',
  }));
  const statusMap: Record<string, Order['status']> = {
    PENDING: 'Pending',
    CONFIRMED: 'Confirmed',
    SHIPPED: 'Shipped',
    OUT_FOR_DELIVERY: 'Out for delivery',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled',
    RETURN_REQUESTED: 'Return requested',
    RETURNED: 'Returned',
    REFUNDED: 'Refunded',
  };
  return {
    id: o.id,
    customer: o.user ? { id: o.user.id, name: o.user.name ?? '', email: o.user.email ?? '' } : { id: '', name: 'Guest', email: '' },
    items,
    total: Number(o.totalAmount),
    status: statusMap[o.status] ?? (o.status as Order['status']),
    paymentMode: o.paymentMode === 'PREPAID' ? 'Online' : 'COD',
    shippingAddress,
    createdAt: o.createdAt,
    sku: '',
    productType: 'normal',
  };
}


// --- AUTH FUNCTIONS (Connected to backend) ---

export async function signup(data: { fullName: string; email: string; password: string }): Promise<{ success: boolean; message: string }> {
  const response = await apiFetch('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({
      name: data.fullName,
      email: data.email,
      password: data.password,
    }),
  });
  return response as { success: boolean; message: string };
}

export async function verifySignupOtp(email: string, otp: string): Promise<{ success: boolean; message: string; token?: string; user?: User }> {
  const response = await apiFetch('/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ email, otp }),
  });
  return response as { success: boolean; message: string; token?: string; user?: User };
}

export async function loginWithEmailPassword(email: string, password: string): Promise<{ success: boolean; message: string; token?: string; user?: User }> {
  const response = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return response as { success: boolean; message: string; token?: string; user?: User };
}

export async function sendPasswordResetEmail(email: string): Promise<{ success: boolean; message: string }> {
  const response = await apiFetch('/auth/resend-otp', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
  return response as { success: boolean; message: string };
}


// --- DATA FETCHING & MUTATION FUNCTIONS ---
// BACKEND_REPLACE: The functions below should be replaced with API calls.

// --- CMS / SETTINGS / POD FUNCTIONS ---
export async function getProductTags(): Promise<ProductTag[]> {
  return Promise.resolve([]);
}

export async function setProductTags(tags: ProductTag[]) {
  return Promise.resolve();
}

export async function getHomepageContent(): Promise<HomepageContent> {
  return Promise.resolve({
    heroSlides: [],
    featuredCategoriesTitle: 'Featured Categories',
    featuredCategoriesSubtitle: 'Find your fit.',
  });
}

export async function setHomepageContent(content: Partial<HomepageContent>) {
  return Promise.resolve();
}

export async function getFeaturedCategories(): Promise<Category[]> {
    return Promise.resolve([]);
}

export async function setFeaturedCategoryIds(ids: string[]) {
    return Promise.resolve();
}

export async function getFeaturedProducts(): Promise<Product[]> {
    return Promise.resolve([]);
}

export async function setFeaturedProductIds(ids: string[]) {
    return Promise.resolve();
}

export async function getStoreSettings() {
    return Promise.resolve({
        storeName: 'zeweux',
        storeEmail: 'contact@zeweux.com',
        storePhone: '+91 98765 43210',
        storeAddress: '123 Fashion Street, Mumbai, Maharashtra, 400001',
        notifications: { newOrders: true, newTickets: true, lowStock: false },
        services: { pod: true },
    });
}

export async function updateStoreSettings(settings: any) {
    return Promise.resolve(settings);
}

export async function getAnnouncementSettings() {
    return Promise.resolve({
      enabled: true,
      text: 'Free shipping on all orders over ₹500!',
      link: '/products',
    });
}

export async function updateAnnouncementSettings(settings: any) {
    return Promise.resolve(settings);
}

export async function getLegalPages() {
    return Promise.resolve({
      privacy: 'This is the privacy policy content. Your data is safe with us...',
      termsAndConditions: 'These are the terms and conditions. Please read them carefully...',
      shipping: 'Here is our shipping policy. We ship nationwide...',
      podPolicy: 'This is the Print-on-Demand policy...',
      returnPolicy: 'This is the Return, Cancellation, and Refund policy...',
      contactUs: 'This is the Contact Us page content...',
      aboutUs: 'This is the About Us page content...',
      faq: 'This is the FAQ page content...',
      disclaimer: 'This is the disclaimer content...',
    });
}

export async function updateLegalPages(pages: any) {
    return Promise.resolve(pages);
}

export async function getSiteSettings() {
    return Promise.resolve({
      title: 'zeweux',
      description: 'Modern ecommerce for zeweux brand.',
      instagram: 'https://instagram.com/zeweux',
      facebook: 'https://facebook.com/zeweux',
      twitter: 'https://twitter.com/zeweux',
    });
}

export async function updateSiteSettings(settings: any) {
    return Promise.resolve(settings);
}

export async function getDashboardStats(): Promise<{ totalRevenue: string; customers: string; totalOrders: string; activeProducts: string; }> {
    const [orders, customers, products] = await Promise.all([
        getOrders(),
        getCustomers(),
        getProducts()
    ]);

    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const activeProductsCount = products.filter(p => p.status === 'active').length;

    return Promise.resolve({
        totalRevenue: `₹${totalRevenue.toLocaleString('en-IN')}`,
        customers: `+${customers.length.toLocaleString('en-IN')}`,
        totalOrders: orders.length.toLocaleString('en-IN'),
        activeProducts: activeProductsCount.toLocaleString('en-IN'),
    });
}

export async function getChartData(chartName: string) {
    return Promise.resolve([]);
}

export async function getSalesStats() {
    return Promise.resolve({ totalSales: '₹0', totalCost: '₹0' });
}

export async function getFaqs() {
    return Promise.resolve([]);
}

type PodProductOptions = { name: string; baseCost: number; colors: string[]; sizes: string[]; fibers: string[]; getImages: (color: string) => { front: string; back: string } };

export async function getPodProductOptions(): Promise<{ [key: string]: PodProductOptions }> {
    return Promise.resolve({});
}

export async function getPrintSizes(): Promise<{ name: string; cost: number; className: string; }[]> {
    return Promise.resolve([]);
}

export async function getPodPricing(productType: 'tshirt' | 'hoodie'): Promise<any> {
    return Promise.resolve({
        sizeCosts: [],
        printSizeCosts: [],
        shippingCost: 0,
        margin: 0,
        marginType: 'percentage',
        availableColors: [],
    });
}

export async function savePodPricing(productType: string, pricing: any): Promise<any> {
    return Promise.resolve();
}

// --- DATA-GRID FUNCTIONS (wired to backend) ---
export async function getProducts(options: {
  limit?: number;
  categorySlugs?: string[];
  subCategorySlugs?: string[];
  sizes?: string[];
  colors?: string[];
  sort?: 'trending' | 'price-asc' | 'price-desc' | 'newest';
  maxPrice?: number;
  isPOD?: boolean;
  hasDiscount?: boolean;
} = {}): Promise<Product[]> {
  try {
    const params = new URLSearchParams();
    if (options.limit != null) params.set('limit', String(options.limit));
    if (options.categorySlugs?.[0]) params.set('category', options.categorySlugs[0]);
    if (options.sort) params.set('sort', options.sort);
    const q = params.toString();
    const res = await apiFetch(`/public/products${q ? `?${q}` : ''}`) as { success?: boolean; data?: unknown[] };
    if (!res?.success || !Array.isArray(res.data)) return [];
    return res.data.map((p: unknown) => mapBackendProduct(p as Parameters<typeof mapBackendProduct>[0]));
  } catch {
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  if (!slug) return undefined;
  const res = await apiFetch(`/public/products/${encodeURIComponent(slug)}`) as { success?: boolean; data?: unknown };
  if (!res?.success || !res.data) return undefined;
  return mapBackendProduct(res.data as Parameters<typeof mapBackendProduct>[0]);
}

/** Admin: get product by ID for admin. Requires admin token. */
export async function getAdminProductById(id: string): Promise<Product | undefined> {
  if (!id) return undefined;
  const res = await apiFetch(`/admin/products/${id}`) as { success?: boolean; data?: unknown };
  if (!res?.success || !res.data) return undefined;
  return mapBackendProduct(res.data as Parameters<typeof mapBackendProduct>[0]);
}

export async function getProductById(id: string): Promise<Product | undefined> {
  if (!id) return undefined;
  const res = await apiFetch(`/public/products/${encodeURIComponent(id)}`) as { success?: boolean; data?: unknown };
  if (!res?.success || !res.data) return undefined;
  return mapBackendProduct(res.data as Parameters<typeof mapBackendProduct>[0]);
}

/** Admin: upload product image; returns URL. Requires admin token. */
export async function uploadProductImage(file: File): Promise<{ success: boolean; url?: string; message?: string }> {
  const BASE_URL = getBaseUrl();
  const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
  const formData = new FormData();
  formData.append('image', file);
  try {
    const res = await fetch(`${BASE_URL}/admin/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const text = await res.text();
    const data = (text ? JSON.parse(text) : {}) as { success?: boolean; url?: string; message?: string };
    if (res.ok && data?.success && data?.url) return { success: true, url: data.url };
    return { success: false, message: data?.message ?? 'Upload failed' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error';
    return { success: false, message: msg.includes('fetch') ? 'Cannot reach server. Is the backend running on port 5000?' : msg };
  }
}

/** Admin: get all products for admin. Requires admin token. */
export async function getAdminProducts(): Promise<Product[]> {
  try {
    const res = await apiFetch('/admin/products') as { success?: boolean; data?: unknown[] };
    if (!res?.success || !Array.isArray(res.data)) return [];
    return res.data.map((p: unknown) => mapBackendProduct(p as Parameters<typeof mapBackendProduct>[0]));
  } catch {
    return [];
  }
}

/** Admin: create product. Requires admin token. */
export async function createProduct(payload: {
  sku: string;
  name: string;
  description: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  originalPrice?: number;
  discountPercent?: number;
  stock: number;
  sizes: string[];
  colors: string[];
  images: string[];
  isPOD?: boolean;
  gsm?: number;
  baseFabric?: string;
}): Promise<{ success: boolean; message?: string; data?: unknown }> {
  const res = await apiFetch('/admin/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  }) as { success?: boolean; message?: string; data?: unknown };
  if (res?.success) return { success: true, message: res.message, data: res.data };
  return { success: false, message: (res as { message?: string }).message ?? 'Failed to create product' };
}

export async function createCategory(category: {
  name: string;
  slug: string;
  description?: string;
  image?: string;
  subCategories?: { name: string; slug: string; description?: string }[];
}): Promise<{ success: boolean; message?: string; data?: unknown }> {
  const res = await apiFetch('/admin/categories', {
    method: 'POST',
    body: JSON.stringify(category),
  }) as { success?: boolean; message?: string; data?: unknown };
  if (res?.success) return { success: true, message: res.message, data: res.data };
  return { success: false, message: (res as { message?: string }).message ?? 'Failed to create category' };
}

export async function getCategories(): Promise<Category[]> {
  try {
    const res = await apiFetch('/admin/categories') as { success?: boolean; data?: unknown[] };
    if (!res?.success || !Array.isArray(res.data)) return [];
    
    return res.data.map((cat: unknown) => {
      const category = cat as {
        id: string;
        name: string;
        slug: string;
        description?: string;
        image?: string;
        subCategories?: { id: string; name: string; slug: string }[];
      };
      
      return {
        id: category.id,
        name: category.name,
        slug: category.slug,
        image: category.image || '',
        description: category.description || '',
        subCategories: category.subCategories?.map(sub => ({
          id: sub.id,
          name: sub.name,
          slug: sub.slug
        })) || []
      };
    });
  } catch {
    return [];
  }
}

export async function getDiscounts(): Promise<(Discount & { categoryName?: string; productNames?: string[] })[]> {
  return Promise.resolve([]);
}

export async function getDiscountById(id: string): Promise<(Discount & { categoryName?: string; productNames?: string[] }) | undefined> {
  return Promise.resolve(undefined);
}

/** Admin: list all orders. Requires admin token. */
export async function getOrders(): Promise<Order[]> {
  try {
    const res = await apiFetch('/admin/orders') as { success?: boolean; data?: unknown[] };
    if (!res?.success || !Array.isArray(res.data)) return [];
    return res.data.map((o: unknown) => mapBackendOrder(o as Parameters<typeof mapBackendOrder>[0]));
  } catch {
    return [];
  }
}

export async function getOrderById(id: string): Promise<Order | undefined> {
  return Promise.resolve(undefined);
}

export async function getCustomers(): Promise<Customer[]> {
  return Promise.resolve([]);
}

export async function getCustomerById(id: string): Promise<Customer | undefined> {
  return Promise.resolve(undefined);
}

export async function getOrdersByCustomerId(customerId: string): Promise<Order[]> {
  return Promise.resolve([]);
}
  
export async function getCoupons(): Promise<Coupon[]> {
  return Promise.resolve([]);
}
  
export async function getCouponById(id: string): Promise<Coupon | undefined> {
  return Promise.resolve(undefined);
}

export async function getOffers(): Promise<(Offer & { categoryNames?: string[]; productNames?: string[] })[]> {
  return Promise.resolve([]);
}

export async function getOfferById(id: string): Promise<(Offer & { categoryNames?: string[]; productNames?: string[] }) | undefined> {
  return Promise.resolve(undefined);
}

export async function getApplicableOffersForProduct(productId: string, categoryId: string): Promise<Offer[]> {
  return Promise.resolve([]);
}
  
export async function getTickets(): Promise<Ticket[]> {
  return Promise.resolve([]);
}

export async function getTicketById(id: string): Promise<Ticket | undefined> {
  return Promise.resolve(undefined);
}

// --- ORDER MUTATIONS (wired to backend) ---
export async function placeOrder(orderData: {
  items: { productId?: string; product?: { id: string }; quantity: number; size?: string; color?: string }[];
  paymentMode: 'COD' | 'Online' | 'PREPAID';
  totalAmount: number;
  addressSnapshot?: { fullName: string; phone: string; address1: string; address2?: string; city: string; state: string; pincode: string; country: string };
  address?: Address & { name?: string; street?: string; zip?: string };
}): Promise<{ success: boolean; message: string }> {
  const address = orderData.addressSnapshot ?? orderData.address;
  if (!address) {
    return { success: false, message: 'Shipping address is required.' };
  }
  const addressSnapshot = {
    fullName: (address as { fullName?: string }).fullName ?? (address as { name?: string }).name ?? '',
    phone: (address as { phone?: string }).phone ?? '',
    address1: (address as { address1?: string }).address1 ?? (address as { street?: string }).street ?? '',
    address2: (address as { address2?: string }).address2,
    city: address.city ?? '',
    state: address.state ?? '',
    pincode: (address as { pincode?: string }).pincode ?? (address as { zip?: string }).zip ?? '',
    country: address.country ?? '',
  };
  const items = (orderData.items || []).map((it) => ({
    productId: it.productId ?? it.product?.id,
    quantity: it.quantity,
    size: it.size ?? undefined,
    color: it.color ?? undefined,
  }));
  const paymentMode = orderData.paymentMode === 'Online' ? 'PREPAID' : 'COD';
  const res = await apiFetch('/orders', {
    method: 'POST',
    body: JSON.stringify({
      items,
      paymentMode,
      totalAmount: orderData.totalAmount,
      addressSnapshot,
    }),
  }) as { success?: boolean; message?: string };
  if (res?.success) return { success: true, message: res.message ?? 'Order placed successfully.' };
  return { success: false, message: (res as { message?: string }).message ?? 'Failed to place order.' };
}

export async function getMyOrders(): Promise<{ success: boolean; data: Order[] }> {
  const res = await apiFetch('/orders') as { success?: boolean; data?: unknown[] };
  if (!res?.success || !Array.isArray(res.data)) return { success: true, data: [] };
  return { success: true, data: res.data.map((o: unknown) => mapBackendOrder(o as Parameters<typeof mapBackendOrder>[0])) };
}

export async function applyCoupon(code: string): Promise<{ success: boolean; message: string; coupon?: Coupon }> {
  return Promise.resolve({ success: false, message: 'Invalid or expired coupon code.' });
}

export async function getOnlineUsersCount(): Promise<number> {
    // BACKEND_REPLACE: Replace with your actual API call to get real-time user count.
    // This could involve a WebSocket connection or a frequent polling mechanism.
    // For now, it returns 0.
    return Promise.resolve(0);
}
