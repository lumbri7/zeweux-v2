export type Product = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  status: 'active' | 'inactive';
  description: string;
  images: { id: string; url: string; color?: string }[];
  price: number;
  originalPrice: number;
  cost?: number;
  category: { id: string; name: string };
  subCategory?: { id: string; name: string };
  stock: number;
  productType: 'normal' | 'pod' | 'limited edition';
  gsm?: number;
  baseFabric?: string;
  sizes: string[];
  colors: string[];
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  image: string;
  description: string;
  subCategories: SubCategory[];
};

export type SubCategory = {
  id: string;
  name: string;
  slug: string;
};

export type CartItem = {
  product: Product;
  quantity: number;
  size: string;
  color: string;
};

export type OrderStatus = 'Pending' | 'Confirmed' | 'Shipped' | 'Out for delivery' | 'Delivered' | 'Cancelled' | 'Cancel Requested' | 'Return requested' | 'Returned' | 'Refunded';

export type Order = {
  id: string;
  customer: {
    id: string;
    name: string;
    email: string;
  };
  items: CartItem[];
  total: number;
  status: OrderStatus;
  paymentMode: 'COD' | 'Online';
  shippingAddress: Address;
  createdAt: string;
  sku: string;
  productType: 'normal' | 'pod' | 'limited edition';
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalOrders: number;
  totalSpend: number;
  isGuest: boolean;
  addresses: Address[];
  lastLogin?: string;
};

export type Address = {
  id: string;
  name?: string;
  phone?: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  isDefault: boolean;
};

export type Discount = {
  id: string;
  name: string;
  type: 'percentage' | 'fixed';
  value: number;
  appliesTo: 'all' | 'category' | 'product';
  categoryId?: string;
  productIds?: string[];
  startsAt: Date;
  endsAt: Date;
  status: 'active' | 'scheduled' | 'expired' | 'disabled';
};

export type Coupon = {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  expiresAt: Date;
  usageCount: number;
  usageLimit?: number;
  status: 'active' | 'expired' | 'disabled' | 'scheduled';
};

export type TicketStatus = 'Open' | 'In Progress' | 'Closed' | 'On Hold';
export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type Ticket = {
  id: string;
  orderId?: string;
  subject: string;
  description?: string;
  customer: {
    id: string;
    name: string;
    email: string;
  };
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
  updatedAt: string;
  agent?: {
    id: string;
    name: string;
  };
};

export type ProductTag = {
  id: string;
  text: string;
  backgroundColor: string;
  textColor: string;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  animation: 'none' | 'pulse' | 'bounce';
  appliesTo: 'all' | 'specific-products' | 'specific-categories';
  productIds?: string[];
  categoryIds?: string[];
};

export type Offer = {
  id: string;
  name: string;
  type: 'bxgy'; // Buy X Get Y
  buyQuantity: number;
  getQuantity: number;
  appliesTo: 'all' | 'categories' | 'products';
  categoryIds?: string[];
  productIds?: string[];
  startsAt: Date;
  endsAt: Date;
  status: 'active' | 'scheduled' | 'expired' | 'disabled';
};

export type HeroLink = {
  enabled: boolean;
  text: string;
  linkType: 'url' | 'product' | 'category' | 'new-arrivals' | 'trending' | 'categories-page';
  linkValue: string;
};

export type HeroSlide = {
  id: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  description: string;
  imageHint: string;
  link: HeroLink;
};

export type HomepageContent = {
  heroSlides: HeroSlide[];
  featuredCategoriesTitle: string;
  featuredCategoriesSubtitle: string;
}
