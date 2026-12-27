import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateDiscount,
  calculateOrderTotals,
  filterProducts,
  getDiscountPercent,
  sanitizeUrl,
} from './pricing';
import type { CartItem, Coupon, Product, ShippingZone } from './types';

const riyadhZone: ShippingZone = {
  id: 'riyadh',
  region: 'منطقة الرياض',
  cities: ['الرياض'],
  baseFee: 150,
  deliveryWindow: '2 - 4 أيام عمل',
  installationMultiplier: 1,
};

const sampleItems: CartItem[] = [
  {
    productId: 'p1',
    slug: 'desk-1',
    sku: 'ZW-OF-101',
    name: 'مكتب تنفيذي',
    price: 2000,
    image: '/src/assets/images/test.jpg',
    color: 'جوزي',
    qty: 2,
    installationAvailable: true,
    installationFee: 100,
  },
];

const percentCoupon: Coupon = {
  code: 'ZAWAYA10',
  type: 'percent',
  value: 10,
  minOrder: 1000,
  active: true,
};

test('calculates Saudi 15% VAT with shipping, installation, and coupon discount', () => {
  const totals = calculateOrderTotals({
    items: sampleItems,
    shippingZone: riyadhZone,
    needsInstallation: true,
    coupon: percentCoupon,
    vatRate: 0.15,
    freeShippingThreshold: 10000,
  });

  // 2 * 2000 = 4000; 10% off = 400; goods = 3600
  // shipping = 150; installation = 2 * 100 = 200
  // taxable = 3950; VAT 15% = 592.5; total = 4542.5
  assert.equal(totals.subtotal, 4000);
  assert.equal(totals.discountAmount, 400);
  assert.equal(totals.shippingFee, 150);
  assert.equal(totals.installationFee, 200);
  assert.equal(totals.vatAmount, 592.5);
  assert.equal(totals.total, 4542.5);
  assert.equal(totals.freeShippingApplied, false);
});

test('applies free shipping when discounted subtotal exceeds threshold', () => {
  const totals = calculateOrderTotals({
    items: [{ ...sampleItems[0], qty: 3 }],
    shippingZone: riyadhZone,
    needsInstallation: false,
    coupon: null,
    vatRate: 0.15,
    freeShippingThreshold: 5000,
  });

  assert.equal(totals.freeShippingApplied, true);
  assert.equal(totals.shippingFee, 0);
  assert.equal(totals.installationFee, 0);
  assert.equal(totals.vatAmount, 900);
  assert.equal(totals.total, 6900);
});

test('enforces coupon minimum order threshold', () => {
  assert.equal(calculateDiscount(500, percentCoupon), 0);
  assert.equal(calculateDiscount(2000, percentCoupon), 200);
  assert.equal(calculateDiscount(2000, { ...percentCoupon, active: false }), 0);
});

test('computes discount percentage accurately', () => {
  assert.equal(getDiscountPercent(1500, 2000), 25);
  assert.equal(getDiscountPercent(2000, 2000), 0);
  assert.equal(getDiscountPercent(2000, null), 0);
});

test('blocks unsafe URL schemes', () => {
  assert.equal(sanitizeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeUrl('/products/desk'), '/products/desk');
  assert.equal(sanitizeUrl('https://zawaya.sa/catalog'), 'https://zawaya.sa/catalog');
});

test('filters products by category, search query, and offers', () => {
  const products: Product[] = [
    {
      id: '1',
      slug: 'exec-desk',
      sku: 'ZW-OF-1',
      name: 'مكتب مدير جوزي',
      nameEn: 'Executive Desk',
      categoryId: 'office',
      subcategory: 'المكاتب الإدارية والتنفيذية',
      price: 3000,
      compareAtPrice: 3500,
      stock: 5,
      description: 'مكتب خشب جوز طبيعي',
      materials: 'خشب جوز',
      deliveryDays: '3 أيام',
      installationAvailable: true,
      installationFee: 150,
      featured: true,
      bestSeller: true,
      isNew: false,
      b2bEligible: true,
      images: ['/a.jpg'],
      colors: [],
      dimensions: { lengthCm: 200, widthCm: 90, heightCm: 75 },
      specs: [],
    },
    {
      id: '2',
      slug: 'cafe-chair',
      sku: 'ZW-RC-2',
      name: 'كرسي كافيه بلوط',
      nameEn: 'Cafe Chair',
      categoryId: 'hospitality',
      subcategory: 'كراسي الكافيهات',
      price: 600,
      stock: 20,
      description: 'كرسي مريح للمقاهي',
      materials: 'خشب بلوط',
      deliveryDays: '4 أيام',
      installationAvailable: false,
      installationFee: 0,
      featured: false,
      bestSeller: false,
      isNew: true,
      b2bEligible: true,
      images: ['/b.jpg'],
      colors: [],
      dimensions: { lengthCm: 50, widthCm: 50, heightCm: 80 },
      specs: [],
    },
  ];

  assert.equal(filterProducts(products, { categoryId: 'office' }).length, 1);
  assert.equal(filterProducts(products, { query: 'بلوط' })[0].id, '2');
  assert.equal(filterProducts(products, { onlyOffers: true })[0].id, '1');
});
