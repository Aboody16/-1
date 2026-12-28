import type { CartItem, Coupon, Product, ShippingZone } from './types';

export interface TotalsBreakdown {
  subtotal: number;
  discountAmount: number;
  taxableSubtotal: number;
  shippingFee: number;
  installationFee: number;
  vatAmount: number;
  total: number;
  freeShippingApplied: boolean;
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateDiscount(subtotal: number, coupon: Coupon | null): number {
  if (!coupon || !coupon.active || subtotal <= 0) return 0;
  if (subtotal < (coupon.minOrder || 0)) return 0;
  if (coupon.type === 'percent') {
    const pct = Math.min(Math.max(coupon.value, 0), 90);
    return roundCurrency((subtotal * pct) / 100);
  }
  return roundCurrency(Math.min(Math.max(coupon.value, 0), subtotal));
}

export function calculateOrderTotals(params: {
  items: CartItem[];
  shippingZone: ShippingZone | null;
  needsInstallation: boolean;
  coupon: Coupon | null;
  vatRate: number;
  freeShippingThreshold: number;
}): TotalsBreakdown {
  const { items, shippingZone, needsInstallation, coupon, vatRate, freeShippingThreshold } = params;

  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + Math.max(0, item.price) * Math.max(0, item.qty), 0)
  );
  const discountAmount = calculateDiscount(subtotal, coupon);
  const discountedGoods = Math.max(0, roundCurrency(subtotal - discountAmount));

  const freeShippingApplied =
    discountedGoods > 0 && freeShippingThreshold > 0 && discountedGoods >= freeShippingThreshold;

  const shippingFee =
    discountedGoods === 0
      ? 0
      : freeShippingApplied
        ? 0
        : shippingZone
          ? roundCurrency(shippingZone.baseFee)
          : 0;

  const rawInstallation = needsInstallation
    ? items.reduce(
        (sum, item) =>
          sum + (item.installationAvailable ? Math.max(0, item.installationFee) * item.qty : 0),
        0
      )
    : 0;

  const installationMultiplier = shippingZone ? shippingZone.installationMultiplier : 1;
  const installationFee = roundCurrency(rawInstallation * installationMultiplier);

  const taxableSubtotal = roundCurrency(discountedGoods + shippingFee + installationFee);
  const safeVatRate = Math.min(Math.max(vatRate, 0), 1);
  const vatAmount = roundCurrency(taxableSubtotal * safeVatRate);
  const total = roundCurrency(taxableSubtotal + vatAmount);

  return {
    subtotal,
    discountAmount,
    taxableSubtotal,
    shippingFee,
    installationFee,
    vatAmount,
    total,
    freeShippingApplied,
  };
}

export function formatSAR(amount: number): string {
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${formatted} ر.س`;
}

export function getDiscountPercent(price: number, compareAtPrice?: number | null): number {
  if (!compareAtPrice || compareAtPrice <= price || compareAtPrice <= 0) return 0;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export function filterProducts(
  products: Product[],
  opts: {
    query?: string;
    categoryId?: string;
    subcategory?: string;
    onlyOffers?: boolean;
    onlyB2B?: boolean;
    sort?: 'featured' | 'price-asc' | 'price-desc' | 'newest';
  }
): Product[] {
  const q = (opts.query || '').trim().toLowerCase();
  const filtered = products.filter((p) => {
    if (opts.categoryId && opts.categoryId !== 'all' && p.categoryId !== opts.categoryId) {
      return false;
    }
    if (opts.subcategory && opts.subcategory !== 'all' && p.subcategory !== opts.subcategory) {
      return false;
    }
    if (opts.onlyOffers && (!p.compareAtPrice || p.compareAtPrice <= p.price)) {
      return false;
    }
    if (opts.onlyB2B && !p.b2bEligible) {
      return false;
    }
    if (q) {
      const hay = `${p.name} ${p.nameEn} ${p.sku} ${p.subcategory} ${p.materials} ${p.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  switch (opts.sort) {
    case 'price-asc':
      return [...filtered].sort((a, b) => a.price - b.price);
    case 'price-desc':
      return [...filtered].sort((a, b) => b.price - a.price);
    case 'newest':
      return [...filtered].sort((a, b) => Number(b.isNew) - Number(a.isNew));
    default:
      return [...filtered].sort(
        (a, b) => Number(b.featured) + Number(b.bestSeller) - (Number(a.featured) + Number(a.bestSeller))
      );
  }
}

export function generateReferenceCode(prefix: 'ZWY' | 'HMX' | 'QTE'): string {
  const stamp = Date.now().toString().slice(-4);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${stamp}${rand}`;
}

export function sanitizeUrl(url: string | undefined | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
    return '';
  } catch {
    return '';
  }
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  const safePhone =
    digits.startsWith('967') || digits.startsWith('966')
      ? digits
      : digits.length === 9 && digits.startsWith('7')
        ? `967${digits}`
        : digits.startsWith('05')
          ? `966${digits.slice(1)}`
          : digits;
  return `https://wa.me/${safePhone}?text=${encodeURIComponent(message)}`;
}

export function isValidSaudiPhone(phone: string): boolean {
  const digits = phone.replace(/[^\d]/g, '');
  return (
    (digits.length === 9 && digits.startsWith('7')) ||
    (digits.length === 12 && (digits.startsWith('967') || digits.startsWith('9665'))) ||
    (digits.length === 10 && digits.startsWith('05')) ||
    (digits.length >= 9 && digits.length <= 13)
  );
}

export function getPhoneLast4(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  return digits.slice(-4).padStart(4, '0');
}
