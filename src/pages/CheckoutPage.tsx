import { CheckCircle2, MessageCircle, Printer } from 'lucide-react';
import { useState } from 'react';
import {
  buildWhatsAppLink,
  calculateOrderTotals,
  formatSAR,
  generateReferenceCode,
  isValidSaudiPhone,
} from '../lib/pricing';
import { useStore } from '../lib/StoreContext';
import { lookupCoupon, submitOrder } from '../lib/storeService';
import type { Coupon, CustomerType, Order } from '../lib/types';

export function CheckoutPage() {
  const { cart, settings, user, clearCart, navigate, showToast } = useStore();

  const [customerType, setCustomerType] = useState<CustomerType>('individual');
  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [companyName, setCompanyName] = useState('');
  const [taxNumber, setTaxNumber] = useState('');
  const [zoneId, setZoneId] = useState(settings.shippingZones[0]?.id || 'riyadh');
  const [city, setCity] = useState(settings.shippingZones[0]?.cities[0] || 'الرياض');
  const [address, setAddress] = useState('');
  const [needsInstallation, setNeedsInstallation] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState(
    settings.paymentMethods.find((m) => m.enabled)?.id || 'bank_transfer'
  );
  const [notes, setNotes] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponMsg, setCouponMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const zone = settings.shippingZones.find((z) => z.id === zoneId) || settings.shippingZones[0];
  const totals = calculateOrderTotals({
    items: cart,
    shippingZone: zone || null,
    needsInstallation,
    coupon,
    vatRate: settings.vatRate,
    freeShippingThreshold: settings.freeShippingThreshold,
  });

  const handleZoneChange = (newZoneId: string) => {
    setZoneId(newZoneId);
    const next = settings.shippingZones.find((z) => z.id === newZoneId);
    if (next && next.cities.length > 0) setCity(next.cities[0]);
  };

  const handleApplyCoupon = async () => {
    setCouponMsg('');
    const found = await lookupCoupon(couponInput);
    if (!found) {
      setCoupon(null);
      setCouponMsg('كود الخصم غير صحيح.');
      return;
    }
    if (totals.subtotal < found.minOrder) {
      setCoupon(null);
      setCouponMsg(`الحد الأدنى لهذا الكوبون ${formatSAR(found.minOrder)}.`);
      return;
    }
    setCoupon(found);
    setCouponMsg(`تم تفعيل الكود ${found.code}.`);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (customerName.trim().length < 2) {
      setError('يرجى إدخال الاسم الكامل.');
      return;
    }
    if (!isValidSaudiPhone(phone)) {
      setError('يرجى إدخال رقم جوال صحيح (مثال: 05XXXXXXXX).');
      return;
    }
    if (address.trim().length < 5) {
      setError('يرجى إدخال العنوان الوطني أو وصف الموقع للتوصيل.');
      return;
    }
    if (customerType === 'business' && companyName.trim().length < 2) {
      setError('يرجى إدخال اسم الشركة أو المؤسسة.');
      return;
    }

    setSubmitting(true);
    const orderNumber = generateReferenceCode('ZWY');
    const order: Order = {
      orderNumber,
      ownerId: user?.uid || null,
      customerType,
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      companyName: customerType === 'business' ? companyName.trim() : undefined,
      taxNumber: customerType === 'business' && taxNumber.trim() ? taxNumber.trim() : undefined,
      region: zone?.region || 'منطقة الرياض',
      city: city.trim(),
      address: address.trim(),
      paymentMethod,
      needsInstallation,
      couponCode: coupon?.code,
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      shippingFee: totals.shippingFee,
      installationFee: totals.installationFee,
      vatAmount: totals.vatAmount,
      total: totals.total,
      status: 'pending',
      items: cart,
      notes: notes.trim() || undefined,
    };

    try {
      await submitOrder(order, zone?.deliveryWindow || '3 - 6 أيام عمل');
      setConfirmedOrder(order);
      clearCart();
      showToast('تم تسجيل طلبك بنجاح');
    } catch (err) {
      console.error(err);
      setError('تعذّر تسجيل الطلب في قاعدة البيانات. يرجى المحاولة مجدداً.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    const whatsappMsg = `مرحباً زوايا للأثاث، أؤكد طلبي رقم ${confirmedOrder.orderNumber}\nالاسم: ${confirmedOrder.customerName}\nالمدينة: ${confirmedOrder.city}\nالإجمالي شامل الضريبة: ${formatSAR(confirmedOrder.total)}`;
    return (
      <main className="mx-auto max-w-3xl px-4 sm:px-6 pt-12 pb-16">
        <div className="bg-[#FFFFFF] border border-[#E6D6CE] p-8 sm:p-10 space-y-6">
          <div className="flex items-start gap-4 border-b border-[#F3EAE2] pb-6">
            <CheckCircle2 className="size-10 text-[#331218] shrink-0" aria-hidden />
            <div>
              <h1 className="text-2xl font-bold text-[#331218]">تم تأكيد استلام طلبك</h1>
              <p className="text-sm text-[#6C5357] mt-1">
                رقم الطلب:{' '}
                <strong className="text-[#331218] tabular-nums" dir="ltr">
                  {confirmedOrder.orderNumber}
                </strong>
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#FBF5EE] p-5 border border-[#E6D6CE]">
            <div>
              <dt className="text-xs text-[#6C5357]">العميل</dt>
              <dd className="font-semibold text-[#331218] mt-0.5">{confirmedOrder.customerName}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6C5357]">الجوال</dt>
              <dd className="font-semibold text-[#331218] mt-0.5 tabular-nums" dir="ltr">
                {confirmedOrder.phone}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6C5357]">التوصيل</dt>
              <dd className="font-semibold text-[#331218] mt-0.5">
                {confirmedOrder.region} — {confirmedOrder.city}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6C5357]">الإجمالي شامل ضريبة 15%</dt>
              <dd className="font-bold text-[#6A2433] mt-0.5 tabular-nums">
                {formatSAR(confirmedOrder.total)}
              </dd>
            </div>
          </dl>

          <div className="space-y-2 text-sm">
            <h2 className="font-bold text-[#331218]">المنتجات المطلوبة</h2>
            <ul className="divide-y divide-[#F3EAE2] border border-[#E6D6CE]">
              {confirmedOrder.items.map((i) => (
                <li key={`${i.productId}-${i.color}`} className="p-3 flex justify-between gap-4">
                  <span>
                    {i.name} ({i.color}) × <span className="tabular-nums">{i.qty}</span>
                  </span>
                  <span className="font-medium tabular-nums">{formatSAR(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="no-print flex flex-wrap gap-3 pt-4">
            <a
              href={buildWhatsAppLink(settings.whatsapp, whatsappMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="h-11 px-6 bg-[#6A2433] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#331218]"
            >
              <MessageCircle className="size-4" aria-hidden />
              <span>إرسال وتأكيد عبر واتساب</span>
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="h-11 px-5 border border-[#331218] text-[#331218] text-sm font-medium inline-flex items-center gap-2 hover:bg-[#F3EAE2] cursor-pointer"
            >
              <Printer className="size-4" aria-hidden />
              <span>طباعة الملخص</span>
            </button>
            <button
              type="button"
              onClick={() => navigate(`/track?order=${confirmedOrder.orderNumber}`)}
              className="h-11 px-5 border border-[#E6D6CE] text-[#331218] text-sm font-medium hover:bg-[#F3EAE2] cursor-pointer"
            >
              تتبع الطلب
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-24 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#331218]">لا توجد منتجات لإتمام الطلب</h1>
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="h-11 px-8 bg-[#331218] text-white text-sm font-medium hover:bg-[#6A2433] cursor-pointer"
        >
          العودة للمتجر
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-10 pb-16">
      <h1 className="text-2xl sm:text-3xl font-bold text-[#331218] mb-8">إتمام الطلب</h1>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E6D6CE] p-6 sm:p-8 space-y-6">
          {error && (
            <div role="alert" className="p-3.5 bg-red-50 border border-red-200 text-sm text-red-800">
              {error}
            </div>
          )}

          {/* Customer Type */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-[#331218] block">نوع العميل</span>
            <div className="inline-flex border border-[#E6D6CE] bg-[#FBF5EE] p-1">
              <button
                type="button"
                onClick={() => setCustomerType('individual')}
                className={`px-5 py-2 text-xs sm:text-sm font-medium cursor-pointer ${
                  customerType === 'individual' ? 'bg-[#FFFFFF] text-[#331218] shadow-xs' : 'text-[#6C5357]'
                }`}
              >
                عميل فرد
              </button>
              <button
                type="button"
                onClick={() => setCustomerType('business')}
                className={`px-5 py-2 text-xs sm:text-sm font-medium cursor-pointer ${
                  customerType === 'business' ? 'bg-[#FFFFFF] text-[#331218] shadow-xs' : 'text-[#6C5357]'
                }`}
              >
                شركة / مؤسسة
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="chk-name" className="block text-xs font-semibold text-[#331218] mb-1.5">
                الاسم الكامل *
              </label>
              <input
                id="chk-name"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full h-11 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm"
              />
            </div>
            <div>
              <label htmlFor="chk-phone" className="block text-xs font-semibold text-[#331218] mb-1.5">
                رقم الجوال *
              </label>
              <input
                id="chk-phone"
                required
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="05XXXXXXXX"
                className="w-full h-11 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm text-right"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="chk-email" className="block text-xs font-semibold text-[#331218] mb-1.5">
                البريد الإلكتروني (لإرسال الفاتورة)
              </label>
              <input
                id="chk-email"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm text-right"
              />
            </div>

            {customerType === 'business' && (
              <>
                <div>
                  <label htmlFor="chk-company" className="block text-xs font-semibold text-[#331218] mb-1.5">
                    اسم الشركة / المؤسسة *
                  </label>
                  <input
                    id="chk-company"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full h-11 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="chk-vat" className="block text-xs font-semibold text-[#331218] mb-1.5">
                    الرقم الضريبي (اختياري)
                  </label>
                  <input
                    id="chk-vat"
                    dir="ltr"
                    value={taxNumber}
                    onChange={(e) => setTaxNumber(e.target.value)}
                    className="w-full h-11 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm text-right tabular-nums"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="chk-zone" className="block text-xs font-semibold text-[#331218] mb-1.5">
                المنطقة *
              </label>
              <select
                id="chk-zone"
                value={zoneId}
                onChange={(e) => handleZoneChange(e.target.value)}
                className="w-full h-11 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm"
              >
                {settings.shippingZones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.region} ({formatSAR(z.baseFee)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="chk-city" className="block text-xs font-semibold text-[#331218] mb-1.5">
                المدينة *
              </label>
              <input
                id="chk-city"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-11 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="chk-addr" className="block text-xs font-semibold text-[#331218] mb-1.5">
                العنوان الوطني / الحي والشارع *
              </label>
              <input
                id="chk-addr"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="الحي، الشارع، رقم المبنى أو الدور"
                className="w-full h-11 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-sm text-[#331218] cursor-pointer pt-2 border-t border-[#F3EAE2]">
            <input
              type="checkbox"
              checked={needsInstallation}
              onChange={(e) => setNeedsInstallation(e.target.checked)}
              className="accent-[#6A2433] mt-1 size-4"
            />
            <span>
              أرغب بإضافة خدمة التركيب في الموقع
              <span className="block text-xs text-[#6C5357]">
                {totals.installationFee > 0
                  ? `التكلفة التقديرية للمنطقة المختارة: ${formatSAR(totals.installationFee)} قبل الضريبة`
                  : 'المنتجات في سلتك لا تتطلب رسوم تركيب إضافية'}
              </span>
            </span>
          </label>

          {/* Payment Methods */}
          <div className="space-y-3 pt-4 border-t border-[#F3EAE2]">
            <h2 className="text-base font-bold text-[#331218]">طريقة الدفع</h2>
            <div className="space-y-2.5">
              {settings.paymentMethods.map((method) => (
                <label
                  key={method.id}
                  className={`flex items-start gap-3 p-3.5 border text-sm ${
                    method.enabled
                      ? paymentMethod === method.id
                        ? 'border-[#6A2433] bg-[#FBF5EE] cursor-pointer'
                        : 'border-[#E6D6CE] cursor-pointer hover:border-[#331218]'
                      : 'border-[#E6D6CE] bg-[#F8F6F2] opacity-65 cursor-not-allowed'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.id}
                    disabled={!method.enabled}
                    checked={paymentMethod === method.id}
                    onChange={() => setPaymentMethod(method.id)}
                    className="accent-[#6A2433] mt-1"
                  />
                  <div>
                    <span className="font-semibold text-[#331218] block">
                      {method.label}
                      {!method.enabled && (
                        <span className="ms-2 text-xs font-normal text-[#6C5357]">
                          — يتطلب تفعيل الربط الرسمي
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-[#6C5357] block mt-0.5">{method.subtitle}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="chk-notes" className="block text-xs font-semibold text-[#331218] mb-1.5">
              ملاحظات التوصيل (اختياري)
            </label>
            <textarea
              id="chk-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm"
              placeholder="مواعيد استلام مفضلة، مصعد بضائع، أو تعليمات دخول..."
            />
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5 bg-[#FFFFFF] border border-[#E6D6CE] p-6 sm:p-7 space-y-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-[#331218] pb-3 border-b border-[#F3EAE2]">
            ملخص الفاتورة الضريبية
          </h2>

          <ul className="divide-y divide-[#F3EAE2] text-sm max-h-60 overflow-y-auto">
            {cart.map((i) => (
              <li key={`${i.productId}-${i.color}`} className="py-2.5 flex justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-[#331218] truncate">{i.name}</p>
                  <p className="text-xs text-[#6C5357]">
                    {i.color} × <span className="tabular-nums">{i.qty}</span>
                  </p>
                </div>
                <span className="font-semibold tabular-nums shrink-0">
                  {formatSAR(i.price * i.qty)}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex gap-2 pt-2 border-t border-[#F3EAE2]">
            <input
              aria-label="كوبون الخصم"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="كوبون الخصم (مثال: ZAWAYA10)"
              className="flex-1 h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-xs uppercase"
            />
            <button
              type="button"
              onClick={handleApplyCoupon}
              className="h-10 px-4 bg-[#331218] text-white text-xs font-medium hover:bg-[#6A2433] cursor-pointer"
            >
              تطبيق
            </button>
          </div>
          {couponMsg && <p className="text-xs text-[#331218] -mt-3">{couponMsg}</p>}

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
              <dt>الشحن ({zone?.deliveryWindow})</dt>
              <dd className="tabular-nums text-[#331218]">
                {totals.freeShippingApplied ? 'مجاني' : formatSAR(totals.shippingFee)}
              </dd>
            </div>
            {needsInstallation && (
              <div className="flex justify-between text-[#6C5357]">
                <dt>التركيب</dt>
                <dd className="tabular-nums text-[#331218]">{formatSAR(totals.installationFee)}</dd>
              </div>
            )}
            <div className="flex justify-between text-[#6C5357]">
              <dt>ضريبة القيمة المضافة ({Math.round(settings.vatRate * 100)}%)</dt>
              <dd className="tabular-nums text-[#331218]">{formatSAR(totals.vatAmount)}</dd>
            </div>
            <div className="flex justify-between text-lg font-bold text-[#331218] pt-3 border-t border-[#E6D6CE]">
              <dt>الإجمالي المستحق</dt>
              <dd className="tabular-nums text-[#6A2433]">{formatSAR(totals.total)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 bg-[#6A2433] text-white text-sm font-semibold hover:bg-[#331218] transition-colors cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'جاري تسجيل الطلب...' : 'تأكيد وإرسال الطلب'}
          </button>
          <p className="text-[11px] text-[#6C5357] leading-5">
            لن يتم خصم أي مبلغ إلكترونياً قبل ربط بوابة الدفع الرسمية. عند التأكيد يُسجل الطلب في النظام ويمكنك استكمال التحويل أو التنسيق عبر واتساب.
          </p>
        </aside>
      </form>
    </main>
  );
}
