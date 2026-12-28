import {
  ArrowRight,
  Database,
  FileText,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  Printer,
  Settings,
  ShoppingCart,
  Trash2,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminProductModal } from '../components/AdminProductModal';
import { HighMaxLogo } from '../components/HighMaxLogo';
import { ADMIN_EMAIL } from '../lib/firebase';
import { formatSAR } from '../lib/pricing';
import { useStore } from '../lib/StoreContext';
import {
  adminApproveReview,
  adminDeleteCoupon,
  adminDeleteProduct,
  adminDeleteReview,
  adminFetchCoupons,
  adminFetchOrders,
  adminFetchQuotes,
  adminFetchReviews,
  adminSaveCoupon,
  adminSaveProduct,
  adminSaveSettings,
  adminSeedDatabase,
  adminUpdateOrderStatus,
  adminUpdateQuote,
} from '../lib/storeService';
import {
  ORDER_STATUS_LABELS,
  QUOTE_STATUS_LABELS,
  type Coupon,
  type Order,
  type OrderStatus,
  type Product,
  type QuoteRequest,
  type QuoteStatus,
  type Review,
  type StoreSettings,
} from '../lib/types';

type AdminTab = 'overview' | 'products' | 'orders' | 'quotes' | 'customers' | 'reviews' | 'settings';

export function AdminPage() {
  const {
    user,
    authReady,
    isAdmin,
    loginWithGoogle,
    logout,
    navigate,
    categories,
    products,
    settings,
    fromFirestore,
    refreshStorefront,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [busy, setBusy] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null | undefined>(undefined);
  const [draftSettings, setDraftSettings] = useState<StoreSettings>(settings);
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponValue, setNewCouponValue] = useState('10');
  const [newCouponType, setNewCouponType] = useState<'percent' | 'fixed'>('percent');
  const [newCouponMin, setNewCouponMin] = useState('0');
  const [printingOrder, setPrintingOrder] = useState<Order | null>(null);
  const [quoteEdits, setQuoteEdits] = useState<
    Record<string, { status: QuoteStatus; quotedTotal: string; adminReply: string }>
  >({});

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      const [o, q, r, c] = await Promise.all([
        adminFetchOrders(),
        adminFetchQuotes(),
        adminFetchReviews(),
        adminFetchCoupons(),
      ]);
      setOrders(o);
      setQuotes(q);
      setReviews(r);
      setCoupons(c);
      const qMap: Record<string, { status: QuoteStatus; quotedTotal: string; adminReply: string }> = {};
      for (const item of q) {
        qMap[item.quoteNumber] = {
          status: item.status,
          quotedTotal: item.quotedTotal != null ? String(item.quotedTotal) : '',
          adminReply: item.adminReply || '',
        };
      }
      setQuoteEdits(qMap);
    } catch (err) {
      console.error(err);
      showToast('تعذّر تحميل بيانات الإدارة من قاعدة البيانات.');
    } finally {
      setBusy(false);
    }
  }, [isAdmin, showToast]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const customers = useMemo(() => {
    const map = new Map<
      string,
      { name: string; phone: string; email: string; type: 'فرد' | 'شركة'; count: number; total: number }
    >();
    for (const o of orders) {
      const key = o.phone || o.email || o.customerName;
      const cur = map.get(key) || {
        name: o.companyName ? `${o.companyName} (${o.customerName})` : o.customerName,
        phone: o.phone,
        email: o.email || '—',
        type: o.customerType === 'business' ? 'شركة' : 'فرد',
        count: 0,
        total: 0,
      };
      cur.count += 1;
      cur.total += o.total || 0;
      map.set(key, cur);
    }
    for (const q of quotes) {
      const key = q.phone || q.email || q.companyName;
      if (!map.has(key)) {
        map.set(key, {
          name: `${q.companyName} (${q.contactName})`,
          phone: q.phone,
          email: q.email,
          type: 'شركة',
          count: 1,
          total: q.quotedTotal || 0,
        });
      }
    }
    return Array.from(map.values());
  }, [orders, quotes]);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF6F2] text-sm text-[#5E4F4A]">
        جاري التحقق من الجلسة...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <main className="min-h-screen bg-[#FAF6F2] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-[#FFFFFF] border border-[#E4D8CF] border-t-4 border-t-[#6E2C3E] p-8 space-y-6 text-center">
          <div className="flex flex-col items-center space-y-3">
            <HighMaxLogo variant="dark" size="lg" badge />
            <h1 className="font-display text-xl font-bold text-[#2A1F1D]">لوحة تحكم الإدارة</h1>
            <p className="text-sm text-[#5E4F4A] leading-7">
              منطقة محمية لإدارة منتجات هاي ماكس، الطلبات، طلبات الجملة، وإعدادات المتجر.
            </p>
          </div>

          {user && !isAdmin ? (
            <div className="space-y-4">
              <div className="p-4 bg-red-50 border border-red-200 text-xs text-red-800 leading-6">
                الحساب الحالي ({user.email}) غير مخوّل للدخول إلى لوحة الإدارة. يجب تسجيل الدخول بحساب الإدارة المعتمد.
              </div>
              <button
                type="button"
                onClick={() => void logout()}
                className="w-full h-11 bg-[#2A1F1D] text-white text-sm font-medium hover:bg-[#6E2C3E] cursor-pointer"
              >
                تسجيل الخروج
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => void loginWithGoogle()}
                className="w-full h-12 bg-[#6E2C3E] text-white text-sm font-semibold hover:bg-[#2A1F1D] transition-colors cursor-pointer"
              >
                تسجيل الدخول عبر Google
              </button>
              <p className="text-[11px] text-[#8C7B75]">
                الحساب المخوّل افتراضياً: <span dir="ltr">{ADMIN_EMAIL}</span>
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-xs font-medium text-[#5E4F4A] hover:text-[#2A1F1D] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowRight className="size-3.5" aria-hidden />
            <span>العودة إلى واجهة المتجر</span>
          </button>
        </div>
      </main>
    );
  }

  const totalSales = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + (o.total || 0), 0);

  const handleSeed = async () => {
    setBusy(true);
    try {
      await adminSeedDatabase();
      await refreshStorefront();
      await loadAdminData();
      showToast('تم تفعيل البيانات التجريبية في Firestore بنجاح');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProduct = async (prod: Product) => {
    await adminSaveProduct(prod);
    await refreshStorefront();
    showToast('تم حفظ المنتج في قاعدة البيانات');
  };

  const handleDeleteProduct = async (id: string) => {
    await adminDeleteProduct(id);
    await refreshStorefront();
    showToast('تم حذف المنتج');
  };

  const handleStatusChange = async (orderNumber: string, status: OrderStatus) => {
    await adminUpdateOrderStatus(orderNumber, status);
    setOrders((prev) =>
      prev.map((o) => (o.orderNumber === orderNumber ? { ...o, status } : o))
    );
    showToast('تم تحديث حالة الطلب');
  };

  const handleSaveQuote = async (quoteNumber: string) => {
    const edit = quoteEdits[quoteNumber];
    if (!edit) return;
    await adminUpdateQuote(quoteNumber, {
      status: edit.status,
      quotedTotal: edit.quotedTotal ? Number(edit.quotedTotal) : null,
      adminReply: edit.adminReply,
    });
    setQuotes((prev) =>
      prev.map((q) =>
        q.quoteNumber === quoteNumber
          ? {
              ...q,
              status: edit.status,
              quotedTotal: edit.quotedTotal ? Number(edit.quotedTotal) : null,
              adminReply: edit.adminReply,
            }
          : q
      )
    );
    showToast('تم حفظ رد عرض السعر');
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminSaveSettings(draftSettings);
    await refreshStorefront();
    showToast('تم حفظ إعدادات المتجر بنجاح');
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode.trim()) return;
    const coupon: Coupon = {
      code: newCouponCode.trim().toUpperCase(),
      type: newCouponType,
      value: Number(newCouponValue) || 10,
      minOrder: Number(newCouponMin) || 0,
      active: true,
    };
    await adminSaveCoupon(coupon);
    setNewCouponCode('');
    const list = await adminFetchCoupons();
    setCoupons(list);
    showToast('تمت إضافة كوبون الخصم');
  };

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
    { id: 'products', label: 'المنتجات', icon: Package },
    { id: 'orders', label: 'الطلبات', icon: ShoppingCart },
    { id: 'quotes', label: 'طلبات الجملة', icon: FileText },
    { id: 'customers', label: 'العملاء', icon: Users },
    { id: 'reviews', label: 'التقييمات', icon: MessageSquare },
    { id: 'settings', label: 'الإعدادات والكوبونات', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#FAF6F2] flex flex-col lg:flex-row">
      {/* Admin Sidebar */}
      <aside className="no-print lg:w-64 bg-[#2A1F1D] text-[#FAF6F2] shrink-0 flex flex-col">
        <div className="p-6 border-b border-[#6E2C3E] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <HighMaxLogo variant="light" size="sm" />
            <span className="text-[11px] font-semibold text-[#C89D5C]">الإدارة</span>
          </div>
          <p className="text-xs text-[#C89D5C] truncate" dir="ltr">
            {user.email}
          </p>
        </div>

        <nav className="flex-1 p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer text-right ${
                tab === id
                  ? 'bg-[#6E2C3E] text-white font-medium'
                  : 'text-[#C89D5C] hover:bg-[#3B2C29] hover:text-white'
              }`}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-[#6E2C3E] flex lg:flex-col gap-1">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2 px-3.5 py-2 text-xs text-[#C89D5C] hover:text-white cursor-pointer"
          >
            <ArrowRight className="size-4" aria-hidden />
            <span>معاينة المتجر</span>
          </button>
          <button
            type="button"
            onClick={() => void logout()}
            className="flex items-center gap-2 px-3.5 py-2 text-xs text-[#C89D5C] hover:text-white cursor-pointer"
          >
            <LogOut className="size-4" aria-hidden />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 overflow-x-hidden">
        {printingOrder && (
          <section className="bg-white border border-[#E4D8CF] p-8 mb-8 space-y-5">
            <div className="flex justify-between items-start border-b border-[#E4D8CF] pb-4">
              <div>
                <h2 className="text-xl font-bold text-[#2A1F1D]">فاتورة طلب — متجر هاي ماكس</h2>
                <p className="text-sm text-[#5E4F4A] tabular-nums" dir="ltr">
                  {printingOrder.orderNumber}
                </p>
              </div>
              <div className="no-print flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-9 px-4 bg-[#2A1F1D] text-white text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="size-3.5" aria-hidden />
                  <span>طباعة</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPrintingOrder(null)}
                  className="h-9 px-4 border border-[#E4D8CF] text-xs cursor-pointer"
                >
                  إغلاق
                </button>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p><strong>العميل:</strong> {printingOrder.customerName}</p>
                {printingOrder.companyName && <p><strong>الشركة:</strong> {printingOrder.companyName}</p>}
                {printingOrder.taxNumber && <p><strong>الرقم الضريبي:</strong> {printingOrder.taxNumber}</p>}
              </div>
              <div>
                <p><strong>الجوال:</strong> {printingOrder.phone}</p>
                <p><strong>العنوان:</strong> {printingOrder.region} — {printingOrder.city} — {printingOrder.address}</p>
              </div>
            </div>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E4D8CF] text-xs text-[#5E4F4A]">
                  <th className="py-2 text-right">المنتج</th>
                  <th className="py-2 text-right">الكمية</th>
                  <th className="py-2 text-right">السعر</th>
                  <th className="py-2 text-right">الإجمالي</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3E5D8]">
                {printingOrder.items.map((i) => (
                  <tr key={`${i.productId}-${i.color}`}>
                    <td className="py-2">{i.name} ({i.color})</td>
                    <td className="py-2 tabular-nums">{i.qty}</td>
                    <td className="py-2 tabular-nums">{formatSAR(i.price)}</td>
                    <td className="py-2 tabular-nums">{formatSAR(i.price * i.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="text-sm space-y-1 max-w-xs ms-auto pt-3 border-t border-[#E4D8CF]">
              <p className="flex justify-between"><span>المجموع الفرعي:</span><span className="tabular-nums">{formatSAR(printingOrder.subtotal)}</span></p>
              <p className="flex justify-between"><span>الشحن والتغليف:</span><span className="tabular-nums">{formatSAR(printingOrder.shippingFee + printingOrder.installationFee)}</span></p>
              {printingOrder.vatAmount > 0 && (
                <p className="flex justify-between"><span>الضريبة:</span><span className="tabular-nums">{formatSAR(printingOrder.vatAmount)}</span></p>
              )}
              <p className="flex justify-between font-bold text-base pt-2 border-t border-[#E4D8CF]"><span>الإجمالي:</span><span className="tabular-nums">{formatSAR(printingOrder.total)}</span></p>
            </div>
          </section>
        )}

        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-[#2A1F1D]">نظرة عامة</h1>
                <p className="text-xs text-[#5E4F4A] mt-1">
                  حالة قاعدة البيانات: {fromFirestore ? 'مرتبطة وتعرض بيانات Firestore الحقيقية' : 'جاهزة للاستيراد (تُعرض البيانات المبدئية حالياً)'}
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={handleSeed}
                className="h-10 px-5 bg-[#6E2C3E] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-2 hover:bg-[#2A1F1D] cursor-pointer disabled:opacity-50"
              >
                <Database className="size-4" aria-hidden />
                <span>تفعيل واستيراد البيانات التجريبية في Firestore</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: 'إجمالي المبيعات المسجلة', val: formatSAR(totalSales) },
                { label: 'الطلبات المستلمة', val: String(orders.length) },
                { label: 'طلبات الجملة', val: String(quotes.length) },
                { label: 'المنتجات في الكتالوج', val: String(products.length) },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-[#FFFFFF] border border-[#E4D8CF] p-6">
                  <p className="text-xs text-[#5E4F4A]">{kpi.label}</p>
                  <p className="text-2xl font-bold text-[#2A1F1D] mt-2 tabular-nums">{kpi.val}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="text-2xl font-bold text-[#2A1F1D]">إدارة المنتجات</h1>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="h-10 px-5 bg-[#6E2C3E] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#2A1F1D] cursor-pointer"
              >
                <Plus className="size-4" aria-hidden />
                <span>إضافة منتج</span>
              </button>
            </div>

            <div className="bg-[#FFFFFF] border border-[#E4D8CF] overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[720px]">
                <thead>
                  <tr className="border-b border-[#E4D8CF] text-xs text-[#5E4F4A] bg-[#FAF6F2]">
                    <th className="p-3.5 text-right font-semibold">الموديل</th>
                    <th className="p-3.5 text-right font-semibold">المنتج</th>
                    <th className="p-3.5 text-right font-semibold">القسم</th>
                    <th className="p-3.5 text-right font-semibold">السعر</th>
                    <th className="p-3.5 text-right font-semibold">المخزون</th>
                    <th className="p-3.5 text-left font-semibold">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3E5D8]">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="p-3.5 tabular-nums text-xs text-[#5E4F4A]">{p.sku}</td>
                      <td className="p-3.5 font-medium text-[#2A1F1D]">{p.name}</td>
                      <td className="p-3.5 text-[#5E4F4A]">
                        {categories.find((c) => c.id === p.categoryId)?.name || p.categoryId}
                      </td>
                      <td className="p-3.5 tabular-nums font-medium">{formatSAR(p.price)}</td>
                      <td className="p-3.5 tabular-nums">{p.stock}</td>
                      <td className="p-3.5 text-left space-x-2 space-x-reverse">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(p)}
                          className="text-xs font-medium text-[#6E2C3E] hover:underline cursor-pointer"
                        >
                          تعديل
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteProduct(p.id)}
                          className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
                        >
                          حذف
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-[#2A1F1D]">إدارة الطلبات</h1>
            {orders.length === 0 ? (
              <p className="bg-white border border-[#E4D8CF] p-8 text-sm text-[#5E4F4A]">
                لا توجد طلبات مسجلة في قاعدة البيانات بعد.
              </p>
            ) : (
              <div className="bg-[#FFFFFF] border border-[#E4D8CF] overflow-x-auto">
                <table className="w-full text-sm border-collapse min-w-[780px]">
                  <thead>
                    <tr className="border-b border-[#E4D8CF] text-xs text-[#5E4F4A] bg-[#FAF6F2]">
                      <th className="p-3.5 text-right font-semibold">رقم الطلب</th>
                      <th className="p-3.5 text-right font-semibold">العميل</th>
                      <th className="p-3.5 text-right font-semibold">المدينة</th>
                      <th className="p-3.5 text-right font-semibold">الإجمالي</th>
                      <th className="p-3.5 text-right font-semibold">الحالة</th>
                      <th className="p-3.5 text-left font-semibold">فاتورة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3E5D8]">
                    {orders.map((o) => (
                      <tr key={o.orderNumber}>
                        <td className="p-3.5 tabular-nums font-semibold" dir="ltr">
                          {o.orderNumber}
                        </td>
                        <td className="p-3.5">
                          <span className="block font-medium">{o.customerName}</span>
                          <span className="text-xs text-[#5E4F4A] tabular-nums" dir="ltr">
                            {o.phone}
                          </span>
                        </td>
                        <td className="p-3.5 text-[#5E4F4A]">{o.city}</td>
                        <td className="p-3.5 tabular-nums font-semibold">{formatSAR(o.total)}</td>
                        <td className="p-3.5">
                          <select
                            aria-label={`تحديث حالة ${o.orderNumber}`}
                            value={o.status}
                            onChange={(e) =>
                              void handleStatusChange(o.orderNumber, e.target.value as OrderStatus)
                            }
                            className="h-9 px-2 bg-[#FAF6F2] border border-[#E4D8CF] text-xs"
                          >
                            {Object.entries(ORDER_STATUS_LABELS).map(([k, label]) => (
                              <option key={k} value={k}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="p-3.5 text-left">
                          <button
                            type="button"
                            onClick={() => setPrintingOrder(o)}
                            className="text-xs font-medium text-[#6E2C3E] hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Printer className="size-3.5" aria-hidden />
                            <span>عرض / طباعة</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'quotes' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-[#2A1F1D]">طلبات الجملة</h1>
            {quotes.length === 0 ? (
              <p className="bg-white border border-[#E4D8CF] p-8 text-sm text-[#5E4F4A]">
                لا توجد طلبات جملة حالياً.
              </p>
            ) : (
              <div className="space-y-4">
                {quotes.map((q) => {
                  const edit = quoteEdits[q.quoteNumber] || {
                    status: q.status,
                    quotedTotal: q.quotedTotal != null ? String(q.quotedTotal) : '',
                    adminReply: q.adminReply || '',
                  };
                  return (
                    <div key={q.quoteNumber} className="bg-white border border-[#E4D8CF] p-6 space-y-4">
                      <div className="flex flex-wrap justify-between gap-3 border-b border-[#F3E5D8] pb-3">
                        <div>
                          <h2 className="font-bold text-[#2A1F1D]">
                            {q.companyName} — {q.contactName}
                          </h2>
                          <p className="text-xs text-[#5E4F4A] mt-0.5 tabular-nums">
                            {q.quoteNumber} · {q.projectType} · {q.city} · {q.phone} · {q.email}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[#6E2C3E]">
                          {QUOTE_STATUS_LABELS[q.status]}
                        </span>
                      </div>

                      <div className="text-sm space-y-1">
                        <p><strong>المنتجات المطلوبة:</strong> {q.requestedProducts}</p>
                        {q.quantities && <p><strong>الكميات:</strong> {q.quantities}</p>}
                        {q.attachmentName && (
                          <p className="text-xs text-[#5E4F4A]">
                            مرفق مشار إليه: {q.attachmentName}
                          </p>
                        )}
                      </div>

                      <div className="grid sm:grid-cols-12 gap-3 pt-2 border-t border-[#F3E5D8] items-end">
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-semibold mb-1">الحالة</label>
                          <select
                            value={edit.status}
                            onChange={(e) =>
                              setQuoteEdits((prev) => ({
                                ...prev,
                                [q.quoteNumber]: { ...edit, status: e.target.value as QuoteStatus },
                              }))
                            }
                            className="w-full h-9 px-2 bg-[#FAF6F2] border border-[#E4D8CF] text-xs"
                          >
                            {Object.entries(QUOTE_STATUS_LABELS).map(([k, l]) => (
                              <option key={k} value={k}>
                                {l}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-semibold mb-1">
                            قيمة العرض (ر.س)
                          </label>
                          <input
                            type="number"
                            value={edit.quotedTotal}
                            onChange={(e) =>
                              setQuoteEdits((prev) => ({
                                ...prev,
                                [q.quoteNumber]: { ...edit, quotedTotal: e.target.value },
                              }))
                            }
                            className="w-full h-9 px-2 bg-[#FAF6F2] border border-[#E4D8CF] text-xs tabular-nums"
                          />
                        </div>
                        <div className="sm:col-span-4">
                          <label className="block text-[11px] font-semibold mb-1">رد الإدارة</label>
                          <input
                            value={edit.adminReply}
                            onChange={(e) =>
                              setQuoteEdits((prev) => ({
                                ...prev,
                                [q.quoteNumber]: { ...edit, adminReply: e.target.value },
                              }))
                            }
                            placeholder="مدة التوريد والشروط..."
                            className="w-full h-9 px-2 bg-[#FAF6F2] border border-[#E4D8CF] text-xs"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleSaveQuote(q.quoteNumber)}
                          className="sm:col-span-2 h-9 bg-[#2A1F1D] text-white text-xs font-medium hover:bg-[#6E2C3E] cursor-pointer"
                        >
                          حفظ
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'customers' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-[#2A1F1D]">العملاء</h1>
            {customers.length === 0 ? (
              <p className="bg-white border border-[#E4D8CF] p-8 text-sm text-[#5E4F4A]">
                سيظهر سجل العملاء تلقائياً عند استقبال الطلبات وطلبات عروض الأسعار.
              </p>
            ) : (
              <div className="bg-white border border-[#E4D8CF] overflow-x-auto">
                <table className="w-full text-sm border-collapse min-w-[640px]">
                  <thead>
                    <tr className="border-b border-[#E4D8CF] text-xs text-[#5E4F4A] bg-[#FAF6F2]">
                      <th className="p-3.5 text-right font-semibold">العميل</th>
                      <th className="p-3.5 text-right font-semibold">التصنيف</th>
                      <th className="p-3.5 text-right font-semibold">التواصل</th>
                      <th className="p-3.5 text-right font-semibold">الطلبات</th>
                      <th className="p-3.5 text-right font-semibold">إجمالي القيمة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3E5D8]">
                    {customers.map((c) => (
                      <tr key={c.phone + c.name}>
                        <td className="p-3.5 font-medium">{c.name}</td>
                        <td className="p-3.5 text-xs text-[#5E4F4A]">{c.type}</td>
                        <td className="p-3.5 text-xs tabular-nums" dir="ltr">
                          {c.phone}
                        </td>
                        <td className="p-3.5 tabular-nums">{c.count}</td>
                        <td className="p-3.5 tabular-nums font-medium">{formatSAR(c.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'reviews' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-[#2A1F1D]">إدارة التقييمات</h1>
            <div className="space-y-3">
              {reviews.map((r) => (
                <div key={r.id} className="bg-white border border-[#E4D8CF] p-5 flex flex-wrap justify-between gap-4">
                  <div className="space-y-1 max-w-2xl">
                    <p className="font-semibold text-sm text-[#2A1F1D]">
                      {r.name} · <span className="text-[#6E2C3E] tabular-nums">{r.rating}/5</span> ·{' '}
                      <span className="text-xs text-[#5E4F4A]">
                        {r.approved ? 'منشور' : 'بانتظار الاعتماد'}
                      </span>
                    </p>
                    <p className="text-sm text-[#5E4F4A]">{r.comment}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {r.id && (
                      <>
                        <button
                          type="button"
                          onClick={async () => {
                            await adminApproveReview(r.id!, !r.approved);
                            await loadAdminData();
                            await refreshStorefront();
                          }}
                          className="h-9 px-3 border border-[#2A1F1D] text-xs font-medium hover:bg-[#2A1F1D] hover:text-white cursor-pointer"
                        >
                          {r.approved ? 'إخفاء' : 'اعتماد ونشر'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await adminDeleteReview(r.id!);
                            await loadAdminData();
                          }}
                          className="p-2 text-red-700 hover:bg-red-50 cursor-pointer"
                          aria-label="حذف التقييم"
                        >
                          <Trash2 className="size-4" aria-hidden />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <div className="space-y-10 max-w-3xl">
            <h1 className="text-2xl font-bold text-[#2A1F1D]">إعدادات المتجر والكوبونات</h1>

            <form
              onSubmit={handleSaveSettings}
              className="bg-white border border-[#E4D8CF] p-6 space-y-5 text-sm"
            >
              <h2 className="font-bold text-lg border-b border-[#F3E5D8] pb-2">
                معلومات التواصل والضرائب والشحن
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">اسم المتجر</label>
                  <input
                    value={draftSettings.storeName}
                    onChange={(e) =>
                      setDraftSettings((s) => ({ ...s, storeName: e.target.value }))
                    }
                    className="w-full h-10 px-3 bg-[#FAF6F2] border border-[#E4D8CF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">رقم الهاتف الموحد</label>
                  <input
                    dir="ltr"
                    value={draftSettings.phone}
                    onChange={(e) => setDraftSettings((s) => ({ ...s, phone: e.target.value }))}
                    className="w-full h-10 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-right"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">رقم واتساب</label>
                  <input
                    dir="ltr"
                    value={draftSettings.whatsapp}
                    onChange={(e) =>
                      setDraftSettings((s) => ({ ...s, whatsapp: e.target.value }))
                    }
                    className="w-full h-10 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-right"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">البريد الإلكتروني</label>
                  <input
                    dir="ltr"
                    value={draftSettings.email}
                    onChange={(e) => setDraftSettings((s) => ({ ...s, email: e.target.value }))}
                    className="w-full h-10 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-right"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">عنوان المتجر</label>
                  <input
                    value={draftSettings.city}
                    onChange={(e) => setDraftSettings((s) => ({ ...s, city: e.target.value }))}
                    className="w-full h-10 px-3 bg-[#FAF6F2] border border-[#E4D8CF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">نسبة الضريبة (مثال: 0.15)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
                    value={draftSettings.vatRate}
                    onChange={(e) =>
                      setDraftSettings((s) => ({ ...s, vatRate: Number(e.target.value) }))
                    }
                    className="w-full h-10 px-3 bg-[#FAF6F2] border border-[#E4D8CF] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">حد الشحن المجاني (ر.س)</label>
                  <input
                    type="number"
                    min="0"
                    value={draftSettings.freeShippingThreshold}
                    onChange={(e) =>
                      setDraftSettings((s) => ({
                        ...s,
                        freeShippingThreshold: Number(e.target.value),
                      }))
                    }
                    className="w-full h-10 px-3 bg-[#FAF6F2] border border-[#E4D8CF] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">نص الشريط العلوي الإعلاني</label>
                <input
                  value={draftSettings.announcement}
                  onChange={(e) =>
                    setDraftSettings((s) => ({ ...s, announcement: e.target.value }))
                  }
                  className="w-full h-10 px-3 bg-[#FAF6F2] border border-[#E4D8CF]"
                />
              </div>

              <div className="pt-3 border-t border-[#F3E5D8] grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">معرّف Google Analytics</label>
                  <input
                    dir="ltr"
                    placeholder="G-XXXXXXX"
                    value={draftSettings.analyticsIds.googleAnalyticsId}
                    onChange={(e) =>
                      setDraftSettings((s) => ({
                        ...s,
                        analyticsIds: { ...s.analyticsIds, googleAnalyticsId: e.target.value },
                      }))
                    }
                    className="w-full h-9 px-2 bg-[#FAF6F2] border border-[#E4D8CF] text-xs text-right"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">معرّف Meta Pixel</label>
                  <input
                    dir="ltr"
                    value={draftSettings.analyticsIds.metaPixelId}
                    onChange={(e) =>
                      setDraftSettings((s) => ({
                        ...s,
                        analyticsIds: { ...s.analyticsIds, metaPixelId: e.target.value },
                      }))
                    }
                    className="w-full h-9 px-2 bg-[#FAF6F2] border border-[#E4D8CF] text-xs text-right"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">معرّف TikTok Pixel</label>
                  <input
                    dir="ltr"
                    value={draftSettings.analyticsIds.tiktokPixelId}
                    onChange={(e) =>
                      setDraftSettings((s) => ({
                        ...s,
                        analyticsIds: { ...s.analyticsIds, tiktokPixelId: e.target.value },
                      }))
                    }
                    className="w-full h-9 px-2 bg-[#FAF6F2] border border-[#E4D8CF] text-xs text-right"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="h-11 px-8 bg-[#6E2C3E] text-white font-semibold hover:bg-[#2A1F1D] cursor-pointer"
              >
                حفظ الإعدادات
              </button>
            </form>

            {/* Coupons */}
            <div className="bg-white border border-[#E4D8CF] p-6 space-y-5">
              <h2 className="font-bold text-lg border-b border-[#F3E5D8] pb-2">كوبونات الخصم</h2>
              <form onSubmit={handleAddCoupon} className="grid sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-semibold mb-1">الكود</label>
                  <input
                    required
                    dir="ltr"
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value)}
                    placeholder="SAVE15"
                    className="w-full h-9 px-2 bg-[#FAF6F2] border border-[#E4D8CF] text-xs uppercase text-right"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-semibold mb-1">النوع</label>
                  <select
                    value={newCouponType}
                    onChange={(e) => setNewCouponType(e.target.value as 'percent' | 'fixed')}
                    className="w-full h-9 px-2 bg-[#FAF6F2] border border-[#E4D8CF] text-xs"
                  >
                    <option value="percent">نسبة %</option>
                    <option value="fixed">مبلغ ثابت ر.س</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold mb-1">القيمة</label>
                  <input
                    type="number"
                    min={1}
                    value={newCouponValue}
                    onChange={(e) => setNewCouponValue(e.target.value)}
                    className="w-full h-9 px-2 bg-[#FAF6F2] border border-[#E4D8CF] text-xs tabular-nums"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold mb-1">الحد الأدنى</label>
                  <input
                    type="number"
                    min={0}
                    value={newCouponMin}
                    onChange={(e) => setNewCouponMin(e.target.value)}
                    className="w-full h-9 px-2 bg-[#FAF6F2] border border-[#E4D8CF] text-xs tabular-nums"
                  />
                </div>
                <button
                  type="submit"
                  className="sm:col-span-2 h-9 bg-[#2A1F1D] text-white text-xs font-medium hover:bg-[#6E2C3E] cursor-pointer"
                >
                  إضافة
                </button>
              </form>

              <ul className="divide-y divide-[#F3E5D8] text-sm">
                {coupons.map((c) => (
                  <li key={c.code} className="py-2.5 flex justify-between items-center">
                    <span className="tabular-nums">
                      <strong>{c.code}</strong> ·{' '}
                      {c.type === 'percent' ? `${c.value}%` : formatSAR(c.value)} · حد أدنى:{' '}
                      {formatSAR(c.minOrder)}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminDeleteCoupon(c.code);
                        setCoupons(await adminFetchCoupons());
                      }}
                      className="text-xs text-red-700 hover:underline cursor-pointer"
                    >
                      حذف
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </main>

      {editingProduct !== undefined && (
        <AdminProductModal
          product={editingProduct}
          categories={categories}
          onClose={() => setEditingProduct(undefined)}
          onSave={handleSaveProduct}
        />
      )}
    </div>
  );
}
