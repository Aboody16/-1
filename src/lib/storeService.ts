import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  OperationType,
  testFirestoreConnection,
} from './firebase';
import { getPhoneLast4 } from './pricing';
import {
  DEFAULT_SETTINGS,
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
} from './seedData';
import type {
  Category,
  Coupon,
  Order,
  OrderStatus,
  OrderTracking,
  Product,
  QuoteRequest,
  QuoteStatus,
  Review,
  StoreSettings,
} from './types';

function cleanUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

function serializeProductForDb(p: Product): Record<string, unknown> {
  return cleanUndefined({
    id: p.id,
    slug: p.slug,
    sku: p.sku,
    name: p.name,
    nameEn: p.nameEn || '',
    categoryId: p.categoryId,
    subcategory: p.subcategory || '',
    price: Number(p.price) || 0,
    compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
    stock: Math.max(0, Math.floor(Number(p.stock) || 0)),
    description: (p.description || '').slice(0, 2000),
    materials: (p.materials || '').slice(0, 400),
    deliveryDays: (p.deliveryDays || '').slice(0, 80),
    installationAvailable: Boolean(p.installationAvailable),
    installationFee: Math.max(0, Number(p.installationFee) || 0),
    featured: Boolean(p.featured),
    bestSeller: Boolean(p.bestSeller),
    isNew: Boolean(p.isNew),
    b2bEligible: Boolean(p.b2bEligible),
    minWholesaleQty: p.minWholesaleQty ? Number(p.minWholesaleQty) : 1,
    images: (p.images || []).slice(0, 12),
    colors: (p.colors || []).slice(0, 16),
    dimensions: p.dimensions,
    specs: (p.specs || []).slice(0, 24),
    seoTitle: p.seoTitle ? p.seoTitle.slice(0, 160) : undefined,
    seoDescription: p.seoDescription ? p.seoDescription.slice(0, 320) : undefined,
    updatedAt: serverTimestamp(),
  });
}

export async function fetchStorefrontData(): Promise<{
  categories: Category[];
  products: Product[];
  reviews: Review[];
  settings: StoreSettings;
  fromFirestore: boolean;
}> {
  await testFirestoreConnection();

  try {
    const [catSnap, prodSnap, revSnap, settingsSnap] = await Promise.all([
      getDocs(query(collection(db, 'categories'), limit(50))),
      getDocs(query(collection(db, 'products'), limit(100))),
      getDocs(query(collection(db, 'reviews'), where('approved', '==', true), limit(20))),
      getDoc(doc(db, 'settings', 'storefront')),
    ]);

    const categories = catSnap.empty
      ? SEED_CATEGORIES
      : catSnap.docs
          .map((d) => d.data() as Category)
          .sort((a, b) => (a.order || 0) - (b.order || 0));

    const products = prodSnap.empty
      ? SEED_PRODUCTS
      : prodSnap.docs.map((d) => d.data() as Product);

    const reviews = revSnap.empty
      ? SEED_REVIEWS
      : revSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Review) }));

    const settings = settingsSnap.exists()
      ? ({ ...DEFAULT_SETTINGS, ...(settingsSnap.data() as Partial<StoreSettings>) } as StoreSettings)
      : DEFAULT_SETTINGS;

    return {
      categories,
      products,
      reviews,
      settings,
      fromFirestore: !prodSnap.empty || !catSnap.empty,
    };
  } catch (error) {
    console.warn('Using bundled seed catalog as fallback:', error);
    return {
      categories: SEED_CATEGORIES,
      products: SEED_PRODUCTS,
      reviews: SEED_REVIEWS,
      settings: DEFAULT_SETTINGS,
      fromFirestore: false,
    };
  }
}

export async function lookupCoupon(codeRaw: string): Promise<Coupon | null> {
  const code = codeRaw.trim().toUpperCase();
  if (!code || !/^[A-Z0-9_-]{2,40}$/.test(code)) return null;

  try {
    const snap = await getDoc(doc(db, 'coupons', code));
    if (snap.exists()) {
      const coupon = snap.data() as Coupon;
      return coupon.active ? coupon : null;
    }
  } catch {
    // Fallback to seed coupons if not seeded yet
  }
  const seed = SEED_COUPONS.find((c) => c.code === code && c.active);
  return seed || null;
}

export async function submitOrder(order: Order, deliveryWindow: string): Promise<void> {
  const batch = writeBatch(db);
  const orderRef = doc(db, 'orders', order.orderNumber);
  const trackingRef = doc(db, 'orderTracking', order.orderNumber);

  const orderPayload = cleanUndefined({
    orderNumber: order.orderNumber,
    ownerId: order.ownerId,
    customerType: order.customerType,
    customerName: order.customerName.trim().slice(0, 120),
    phone: order.phone.trim().slice(0, 30),
    email: (order.email || '').trim().slice(0, 160),
    companyName: order.companyName ? order.companyName.trim().slice(0, 160) : undefined,
    taxNumber: order.taxNumber ? order.taxNumber.trim().slice(0, 40) : undefined,
    region: order.region.trim().slice(0, 80),
    city: order.city.trim().slice(0, 80),
    address: order.address.trim().slice(0, 400),
    paymentMethod: order.paymentMethod.slice(0, 60),
    needsInstallation: Boolean(order.needsInstallation),
    couponCode: order.couponCode ? order.couponCode.slice(0, 40) : undefined,
    subtotal: order.subtotal,
    discountAmount: order.discountAmount,
    shippingFee: order.shippingFee,
    installationFee: order.installationFee,
    vatAmount: order.vatAmount,
    total: order.total,
    status: 'pending' as OrderStatus,
    items: order.items.slice(0, 50),
    notes: order.notes ? order.notes.trim().slice(0, 800) : undefined,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const trackingPayload: Record<string, unknown> = {
    orderNumber: order.orderNumber,
    phoneLast4: getPhoneLast4(order.phone),
    city: order.city.trim().slice(0, 80),
    status: 'pending' as OrderStatus,
    total: order.total,
    itemCount: Math.max(1, order.items.reduce((s, i) => s + i.qty, 0)),
    estimatedDelivery: deliveryWindow.slice(0, 80),
    updatedAt: serverTimestamp(),
  };

  batch.set(orderRef, orderPayload);
  batch.set(trackingRef, trackingPayload);

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `orders/${order.orderNumber}`);
  }
}

export async function fetchOrderTracking(
  orderNumberRaw: string,
  phoneRaw: string
): Promise<OrderTracking | null> {
  const orderNumber = orderNumberRaw.trim().toUpperCase();
  if (!/^[A-Z0-9-]{4,40}$/.test(orderNumber)) return null;
  const last4 = getPhoneLast4(phoneRaw);

  try {
    const snap = await getDoc(doc(db, 'orderTracking', orderNumber));
    if (!snap.exists()) return null;
    const data = snap.data() as OrderTracking;
    if (data.phoneLast4 !== last4) return null;
    return data;
  } catch (error) {
    console.warn('Tracking lookup failed:', error);
    return null;
  }
}

export async function submitQuoteRequest(quote: QuoteRequest): Promise<void> {
  const payload = cleanUndefined({
    quoteNumber: quote.quoteNumber,
    ownerId: quote.ownerId,
    companyName: quote.companyName.trim().slice(0, 160),
    contactName: quote.contactName.trim().slice(0, 120),
    phone: quote.phone.trim().slice(0, 30),
    email: quote.email.trim().slice(0, 160),
    projectType: quote.projectType.trim().slice(0, 100),
    city: (quote.city || '').trim().slice(0, 80),
    requestedProducts: quote.requestedProducts.trim().slice(0, 2000),
    quantities: (quote.quantities || '').trim().slice(0, 400),
    attachmentName: quote.attachmentName ? quote.attachmentName.slice(0, 200) : undefined,
    status: 'new' as QuoteStatus,
    quotedTotal: null,
    adminReply: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await setDoc(doc(db, 'quotes', quote.quoteNumber), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `quotes/${quote.quoteNumber}`);
  }
}

export async function submitReview(review: Omit<Review, 'id' | 'approved'>): Promise<void> {
  const id = `rev-${Date.now()}-${Math.floor(Math.random() * 999)}`;
  try {
    await setDoc(doc(db, 'reviews', id), {
      name: review.name.trim().slice(0, 100),
      role: (review.role || '').trim().slice(0, 120),
      city: (review.city || '').trim().slice(0, 60),
      rating: Math.min(5, Math.max(1, Math.round(review.rating))),
      comment: review.comment.trim().slice(0, 800),
      approved: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `reviews/${id}`);
  }
}

// ---- Admin Firestore Actions ----
export async function adminFetchOrders(): Promise<Order[]> {
  try {
    const snap = await getDocs(query(collection(db, 'orders'), limit(100)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as Order),
        id: d.id,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function adminFetchQuotes(): Promise<QuoteRequest[]> {
  try {
    const snap = await getDocs(query(collection(db, 'quotes'), limit(100)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as QuoteRequest),
        id: d.id,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'quotes');
  }
}

export async function adminFetchReviews(): Promise<Review[]> {
  try {
    const snap = await getDocs(query(collection(db, 'reviews'), limit(100)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Review) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function adminFetchCoupons(): Promise<Coupon[]> {
  try {
    const snap = await getDocs(query(collection(db, 'coupons'), limit(50)));
    return snap.docs.map((d) => d.data() as Coupon);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'coupons');
  }
}

export async function adminSaveProduct(product: Product): Promise<void> {
  try {
    await setDoc(doc(db, 'products', product.id), serializeProductForDb(product));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products/${product.id}`);
  }
}

export async function adminDeleteProduct(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function adminUpdateOrderStatus(
  orderNumber: string,
  status: OrderStatus
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'orders', orderNumber), { status, updatedAt: serverTimestamp() });
    batch.update(doc(db, 'orderTracking', orderNumber), { status, updatedAt: serverTimestamp() });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderNumber}`);
  }
}

export async function adminUpdateQuote(
  quoteNumber: string,
  updates: { status: QuoteStatus; quotedTotal: number | null; adminReply: string }
): Promise<void> {
  try {
    await updateDoc(doc(db, 'quotes', quoteNumber), {
      status: updates.status,
      quotedTotal: updates.quotedTotal,
      adminReply: updates.adminReply.slice(0, 1500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `quotes/${quoteNumber}`);
  }
}

export async function adminSaveCoupon(coupon: Coupon): Promise<void> {
  const code = coupon.code.trim().toUpperCase();
  try {
    await setDoc(doc(db, 'coupons', code), {
      code,
      type: coupon.type,
      value: Number(coupon.value),
      minOrder: Math.max(0, Number(coupon.minOrder) || 0),
      active: Boolean(coupon.active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `coupons/${code}`);
  }
}

export async function adminDeleteCoupon(code: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'coupons', code.toUpperCase()));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `coupons/${code}`);
  }
}

export async function adminSaveSettings(settings: StoreSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'storefront'), {
      ...settings,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/storefront');
  }
}

export async function adminApproveReview(reviewId: string, approved: boolean): Promise<void> {
  try {
    await updateDoc(doc(db, 'reviews', reviewId), { approved });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reviews/${reviewId}`);
  }
}

export async function adminDeleteReview(reviewId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
  }
}

export async function adminSeedDatabase(): Promise<void> {
  const batch = writeBatch(db);
  for (const cat of SEED_CATEGORIES) {
    batch.set(doc(db, 'categories', cat.id), { ...cat, updatedAt: serverTimestamp() });
  }
  for (const prod of SEED_PRODUCTS) {
    batch.set(doc(db, 'products', prod.id), serializeProductForDb(prod));
  }
  for (const rev of SEED_REVIEWS) {
    batch.set(doc(db, 'reviews', rev.id || `rev-${Math.random()}`), {
      name: rev.name,
      role: rev.role,
      city: rev.city,
      rating: rev.rating,
      comment: rev.comment,
      approved: true,
      createdAt: serverTimestamp(),
    });
  }
  for (const coupon of SEED_COUPONS) {
    batch.set(doc(db, 'coupons', coupon.code), { ...coupon, updatedAt: serverTimestamp() });
  }
  batch.set(doc(db, 'settings', 'storefront'), {
    ...DEFAULT_SETTINGS,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed-batch');
  }
}
