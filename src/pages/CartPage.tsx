import { Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { calculateOrderTotals, formatSAR } from '../lib/pricing';
import { useStore } from '../lib/StoreContext';
import { lookupCoupon } from '../lib/storeService';
import type { Coupon } from '../lib/types';

export function CartPage() {
  const { cart, updateCartQty, removeFromCart, settings, navigate } = useStore();
  const [zoneId, setZoneId] = useState(settings.shippingZones[0]?.id || 'riyadh');
  const [needsInstallation, setNeedsInstallation] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponMsg, setCouponMsg] = useState('');

  const zone = settings.shippingZones.find((z) => z.id === zoneId) || null;
  const totals = calculateOrderTotals({
    items: cart,
    shippingZone: zone,
    needsInstallation,
    coupon,
    vatRate: settings.vatRate,
    freeShippingThreshold: settings.freeShippingThreshold,
  });

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponMsg('');
    const found = await lookupCoupon(couponInput);
    if (!found) {
      setCoupon(null);
      setCouponMsg('كود الخصم غير صالح أو منتهي الصلاحية.');
      return;
    }
    if (totals.subtotal < found.minOrder) {
      setCoupon(null);
      setCouponMsg(`الحد الأدنى لتطبيق هذا الكود هو ${formatSAR(found.minOrder)}.`);
      return;
    }
    setCoupon(found);
    setCouponMsg(
      found.type === 'percent'
        ? `تم تطبيق خصم ${found.value}% بنجاح.`
        : `تم تطبيق خصم ${formatSAR(found.value)} بنجاح.`
    );
  };

  if (cart.length === 0) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-24 text-center space-y-5">
        <ShoppingBag className="size-14 mx-auto text-[#D9A79A]" strokeWidth={1.25} aria-hidden />
        <h1 className="text-2xl font-bold text-[#331218]">سلة المشتريات فارغة</h1>
        <p className="text-sm text-[#6C5357]">أضف قطع الأثاث المناسبة لمساحتك لبدء إتمام الطلب.</p>
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="h-11 px-8 bg-[#331218] text-white text-sm font-medium hover:bg-[#6A2433] transition-colors cursor-pointer"
        >
          تصفّح المنتجات
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-10 pb-16">
      <h1 className="text-2xl sm:text-3xl font-bold text-[#331218] mb-8">سلة المشتريات</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#E6D6CE] divide-y divide-[#F3EAE2]">
          {cart.map((item) => (
            <div
              key={`${item.productId}-${item.color}`}
              className="p-5 flex flex-col sm:flex-row gap-4 sm:items-center"
            >
              <div className="size-24 shrink-0 bg-[#F3EAE2] overflow-hidden">
                <ImageWithFallback
                  src={item.image}
                  alt={item.name}
                  className="size-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <a
                  href={`#/product/${item.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/product/${item.slug}`);
                  }}
                  className="text-base font-semibold text-[#331218] hover:text-[#6A2433] block truncate"
                >
                  {item.name}
                </a>
                <p className="text-xs text-[#6C5357]">
                  اللون: {item.color} · <span className="tabular-nums">{item.sku}</span>
                </p>
                <p className="text-sm font-medium text-[#6C5357] tabular-nums">
                  {formatSAR(item.price)} / قطعة
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-5">
                <div className="flex items-center border border-[#E6D6CE]">
                  <button
                    type="button"
                    aria-label={`تقليل كمية ${item.name}`}
                    onClick={() => updateCartQty(item.productId, item.color, item.qty - 1)}
                    className="h-9 w-9 flex items-center justify-center hover:bg-[#F3EAE2] cursor-pointer"
                  >
                    <Minus className="size-3.5" aria-hidden />
                  </button>
                  <span className="w-10 text-center text-sm font-medium tabular-nums">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    aria-label={`زيادة كمية ${item.name}`}
                    onClick={() => updateCartQty(item.productId, item.color, item.qty + 1)}
                    className="h-9 w-10 flex items-center justify-center hover:bg-[#F3EAE2] cursor-pointer"
                  >
                    <Plus className="size-3.5" aria-hidden />
                  </button>
                </div>

                <span className="w-24 text-left font-bold text-[#331218] tabular-nums">
                  {formatSAR(item.price * item.qty)}
                </span>

                <button
                  type="button"
                  aria-label={`حذف ${item.name}`}
                  onClick={() => removeFromCart(item.productId, item.color)}
                  className="p-2 text-[#8A7074] hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4 bg-[#FFFFFF] border border-[#E6D6CE] p-6 space-y-5">
          <h2 className="text-lg font-bold text-[#331218] pb-3 border-b border-[#F3EAE2]">
            ملخص الطلب
          </h2>

          <div className="space-y-2">
            <label htmlFor="cart-zone" className="block text-xs font-semibold text-[#331218]">
              منطقة التوصيل (لتقدير الشحن)
            </label>
            <select
              id="cart-zone"
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              className="w-full h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm"
            >
              {settings.shippingZones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.region} ({formatSAR(z.baseFee)})
                </option>
              ))}
            </select>
            {zone && <p className="text-[11px] text-[#6C5357]">مدة التوصيل: {zone.deliveryWindow}</p>}
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#331218] cursor-pointer">
            <input
              type="checkbox"
              checked={needsInstallation}
              onChange={(e) => setNeedsInstallation(e.target.checked)}
              className="accent-[#6A2433] mt-0.5 size-4"
            />
            <span>إضافة خدمة التركيب الاحترافي للمنتجات القابلة للتركيب</span>
          </label>

          <form onSubmit={handleApplyCoupon} className="space-y-2 pt-2 border-t border-[#F3EAE2]">
            <label htmlFor="cart-coupon" className="flex items-center gap-1.5 text-xs font-semibold text-[#331218]">
              <Tag className="size-3.5 text-[#6A2433]" aria-hidden />
              <span>كوبون الخصم</span>
            </label>
            <div className="flex gap-2">
              <input
                id="cart-coupon"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="مثال: ZAWAYA10"
                className="flex-1 h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-xs uppercase"
              />
              <button
                type="submit"
                className="h-10 px-4 bg-[#331218] text-white text-xs font-medium hover:bg-[#6A2433] cursor-pointer"
              >
                تطبيق
              </button>
            </div>
            {couponMsg && <p className="text-xs text-[#331218]">{couponMsg}</p>}
          </form>

          <dl className="space-y-2.5 pt-3 border-t border-[#E6D6CE] text-sm">
            <div className="flex justify-between text-[#6C5357]">
              <dt>المجموع قبل الضريبة</dt>
              <dd className="tabular-nums text-[#331218]">{formatSAR(totals.subtotal)}</dd>
            </div>
            {totals.discountAmount > 0 && (
              <div className="flex justify-between text-[#331218]">
                <dt>الخصم ({coupon?.code})</dt>
                <dd className="tabular-nums">- {formatSAR(totals.discountAmount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-[#6C5357]">
              <dt>الشحن</dt>
              <dd className="tabular-nums text-[#331218]">
                {totals.freeShippingApplied ? 'مجاني' : formatSAR(totals.shippingFee)}
              </dd>
            </div>
            {needsInstallation && (
              <div className="flex justify-between text-[#6C5357]">
                <dt>رسوم التركيب</dt>
                <dd className="tabular-nums text-[#331218]">{formatSAR(totals.installationFee)}</dd>
              </div>
            )}
            <div className="flex justify-between text-[#6C5357]">
              <dt>ضريبة القيمة المضافة ({Math.round(settings.vatRate * 100)}%)</dt>
              <dd className="tabular-nums text-[#331218]">{formatSAR(totals.vatAmount)}</dd>
            </div>
            <div className="flex justify-between text-base font-bold text-[#331218] pt-3 border-t border-[#E6D6CE]">
              <dt>الإجمالي شامل الضريبة</dt>
              <dd className="tabular-nums">{formatSAR(totals.total)}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="w-full h-12 bg-[#6A2433] text-white text-sm font-semibold hover:bg-[#331218] transition-colors cursor-pointer"
          >
            المتابعة لإتمام الطلب
          </button>
        </aside>
      </div>
    </main>
  );
}
