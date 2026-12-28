export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'installed'
  | 'delivered'
  | 'cancelled';

export type QuoteStatus = 'new' | 'reviewing' | 'quoted' | 'approved' | 'rejected';

export type CustomerType = 'individual' | 'business';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductDimensions {
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  weightKg?: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  nameEn: string;
  description: string;
  imageUrl: string;
  order: number;
  subcategories: string[];
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  nameEn: string;
  categoryId: string;
  subcategory: string;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
  description: string;
  materials: string;
  deliveryDays: string;
  installationAvailable: boolean;
  installationFee: number;
  featured: boolean;
  bestSeller: boolean;
  isNew: boolean;
  b2bEligible: boolean;
  minWholesaleQty?: number;
  images: string[];
  imagePosition?: string;
  colors: ProductColor[];
  dimensions: ProductDimensions;
  specs: ProductSpec[];
  seoTitle?: string;
  seoDescription?: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  sku: string;
  name: string;
  price: number;
  image: string;
  color: string;
  qty: number;
  installationAvailable: boolean;
  installationFee: number;
}

export interface ShippingZone {
  id: string;
  region: string;
  cities: string[];
  baseFee: number;
  deliveryWindow: string;
  installationMultiplier: number;
}

export interface BannerSlide {
  id: string;
  title: string;
  subtitle: string;
  buttonText: string;
  link: string;
  imageUrl: string;
}

export interface Coupon {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrder: number;
  active: boolean;
}

export interface PaymentMethodOption {
  id: string;
  label: string;
  subtitle: string;
  enabled: boolean;
  integrationStatus: 'ready' | 'manual';
}

export interface StoreSettings {
  storeName: string;
  announcement: string;
  phone: string;
  whatsapp: string;
  email: string;
  city: string;
  vatRate: number;
  freeShippingThreshold: number;
  banners: BannerSlide[];
  shippingZones: ShippingZone[];
  paymentMethods: PaymentMethodOption[];
  analyticsIds: {
    googleAnalyticsId: string;
    metaPixelId: string;
    tiktokPixelId: string;
  };
}

export interface Order {
  id?: string;
  orderNumber: string;
  ownerId: string | null;
  customerType: CustomerType;
  customerName: string;
  phone: string;
  email: string;
  companyName?: string;
  taxNumber?: string;
  region: string;
  city: string;
  address: string;
  paymentMethod: string;
  needsInstallation: boolean;
  couponCode?: string;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  installationFee: number;
  vatAmount: number;
  total: number;
  status: OrderStatus;
  items: CartItem[];
  notes?: string;
  createdAt?: string;
}

export interface OrderTracking {
  orderNumber: string;
  phoneLast4: string;
  city: string;
  status: OrderStatus;
  total: number;
  itemCount: number;
  estimatedDelivery: string;
  updatedAt?: string;
}

export interface QuoteRequest {
  id?: string;
  quoteNumber: string;
  ownerId: string | null;
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  projectType: string;
  city: string;
  requestedProducts: string;
  quantities: string;
  attachmentName?: string;
  status: QuoteStatus;
  quotedTotal?: number | null;
  adminReply?: string;
  createdAt?: string;
}

export interface Review {
  id?: string;
  name: string;
  role: string;
  city: string;
  rating: number;
  comment: string;
  approved: boolean;
  createdAt?: string;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'بانتظار التأكيد',
  confirmed: 'تم التأكيد',
  preparing: 'جاري التجهيز',
  shipped: 'قيد الشحن',
  installed: 'جاهز للتسليم',
  delivered: 'تم التسليم',
  cancelled: 'ملغي',
};

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  new: 'طلب جديد',
  reviewing: 'قيد الدراسة',
  quoted: 'تم إرسال العرض',
  approved: 'معتمد',
  rejected: 'معتذر عنه',
};
