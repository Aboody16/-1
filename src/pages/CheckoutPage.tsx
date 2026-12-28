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
  const [zoneId, setZoneId] = useState(settings.shippingZones[0]?.id || 'main');
  const [city, setCity] = useState(settings.shippingZones[0]?.cities[0] || '');
  const [address, setAddress] = useState('');
  const [needsInstallation, setNeedsInstallation] = useState(false);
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
      setError('يرجى إدخال رقم جوال صحيح (مثال: 774170877).');
      return;
    }
    if (address.trim().length < 5) {
      setError('يرجى إدخال العنوان أو وصف الموقع للتوصيل.');
      return;
    }
    if (customerType === 'business' && companyName.trim().length < 2) {
      setError('يرجى إدخال اسم المتجر أو المؤسسة.');
      return;
    }

    setSubmitting(true);
    const orderNumber = generateReferenceCode('HMX');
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
    const whatsappMsg = `مرحباً متجر هاي ماكس، أؤكد طلبي رقم ${confirmedOrder.orderNumber}\nالاسم: ${confirmedOrder.customerName}\nالمدينة: ${confirmedOrder.city}\nالإجمالي: ${formatSAR(confirmedOrder.total)}`;
    return (
      <main className="mx-auto max-w-3xl px-4 sm:px-6 pt-12 pb-16">
        <div className="bg-[#FFFFFF] border border-[#E4D8CF] p-8 sm:p-10 space-y-6">
          <div className="flex items-start gap-4 border-b border-[#F3E5D8] pb-6">
            <CheckCircle2 className="size-10 text-[#2A1F1D] shrink-0" aria-hidden />
            <div>
              <h1 className="text-2xl font-bold text-[#2A1F1D]">تم تأكيد استلام طلبك</h1>
              <p className="text-sm text-[#5E4F4A] mt-1">
                رقم الطلب:{' '}
                <strong className="text-[#2A1F1D] tabular-nums" dir="ltr">
                  {confirmedOrder.orderNumber}
                </strong>
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#FAF6F2] p-5 border border-[#E4D8CF]">
            <div>
              <dt className="text-xs text-[#5E4F4A]">العميل</dt>
              <dd className="font-semibold text-[#2A1F1D] mt-0.5">{confirmedOrder.customerName}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5E4F4A]">الجوال</dt>
              <dd className="font-semibold text-[#2A1F1D] mt-0.5 tabular-nums" dir="ltr">
                {confirmedOrder.phone}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5E4F4A]">التوصيل</dt>
              <dd className="font-semibold text-[#2A1F1D] mt-0.5">
                {confirmedOrder.region} — {confirmedOrder.city}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5E4F4A]">الإجمالي</dt>
              <dd className="font-bold text-[#6E2C3E] mt-0.5 tabular-nums">
                {formatSAR(confirmedOrder.total)}
              </dd>
            </div>
          </dl>

          <div className="space-y-2 text-sm">
            <h2 className="font-bold text-[#2A1F1D]">المنتجات المطلوبة</h2>
            <ul className="divide-y divide-[#F3E5D8] border border-[#E4D8CF]">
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
              className="h-11 px-6 bg-[#6E2C3E] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#2A1F1D]"
            >
              <MessageCircle className="size-4" aria-hidden />
              <span>إرسال وتأكيد عبر واتساب</span>
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="h-11 px-5 border border-[#2A1F1D] text-[#2A1F1D] text-sm font-medium inline-flex items-center gap-2 hover:bg-[#F3E5D8] cursor-pointer"
            >
              <Printer className="size-4" aria-hidden />
              <span>طباعة الملخص</span>
            </button>
            <button
              type="button"
              onClick={() => navigate(`/track?order=${confirmedOrder.orderNumber}`)}
              className="h-11 px-5 border border-[#E4D8CF] text-[#2A1F1D] text-sm font-medium hover:bg-[#F3E5D8] cursor-pointer"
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
        <h1 className="text-2xl font-bold text-[#2A1F1D]">لا توجد منتجات لإتمام الطلب</h1>
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="h-11 px-8 bg-[#2A1F1D] text-white text-sm font-medium hover:bg-[#6E2C3E] cursor-pointer"
        >
          العودة للمتجر
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-10 pb-16">
      <h1 className="text-2xl sm:text-3xl font-bold text-[#2A1F1D] mb-8">إتمام الطلب</h1>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E4D8CF] p-6 sm:p-8 space-y-6">
          {error && (
            <div role="alert" className="p-3.5 bg-red-50 border border-red-200 text-sm text-red-800">
              {error}
            </div>
          )}

          {/* Customer Type */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-[#2A1F1D] block">نوع العميل</span>
            <div className="inline-flex border border-[#E4D8CF] bg-[#FAF6F2] p-1">
              <button
                type="button"
                onClick={() => setCustomerType('individual')}
                className={`px-5 py-2 text-xs sm:text-sm font-medium cursor-pointer ${
                  customerType === 'individual' ? 'bg-[#FFFFFF] text-[#2A1F1D] shadow-xs' : 'text-[#5E4F4A]'
                }`}
              >
                عميل فرد
              </button>
              <button
                type="button"
                onClick={() => setCustomerType('business')}
                className={`px-5 py-2 text-xs sm:text-sm font-medium cursor-pointer ${
                  customerType === 'business' ? 'bg-[#FFFFFF] text-[#2A1F1D] shadow-xs' : 'text-[#5E4F4A]'
                }`}
              >
                شركة / مؤسسة
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="chk-name" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
                الاسم الكامل *
              </label>
              <input
                id="chk-name"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full h-11 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm"
              />
            </div>
            <div>
              <label htmlFor="chk-phone" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
                رقم الجوال *
              </label>
              <input
                id="chk-phone"
                required
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="774170877"
                className="w-full h-11 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm text-right"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="chk-email" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
                البريد الإلكتروني (لإرسال الفاتورة)
              </label>
              <input
                id="chk-email"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm text-right"
              />
            </div>

            {customerType === 'business' && (
              <>
                <div>
                  <label htmlFor="chk-company" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
                    اسم الشركة / المؤسسة *
                  </label>
                  <input
                    id="chk-company"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full h-11 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="chk-vat" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
                    الرقم الضريبي (اختياري)
                  </label>
                  <input
                    id="chk-vat"
                    dir="ltr"
                    value={taxNumber}
                    onChange={(e) => setTaxNumber(e.target.value)}
                    className="w-full h-11 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm text-right tabular-nums"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="chk-zone" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
                المنطقة *
              </label>
              <select
                id="chk-zone"
                value={zoneId}
                onChange={(e) => handleZoneChange(e.target.value)}
                className="w-full h-11 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm"
              >
                {settings.shippingZones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.region} ({formatSAR(z.baseFee)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="chk-city" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
                المدينة *
              </label>
              <input
                id="chk-city"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-11 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="chk-addr" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
                العنوان الوطني / الحي والشارع *
              </label>
              <input
                id="chk-addr"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="الحي، الشارع، رقم المبنى أو الدور"
                className="w-full h-11 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm"
              />
            </div>
          </div>

          {cart.some((i) => i.installationAvailable) && (
            <label className="flex items-start gap-2.5 text-sm text-[#2A1F1D] cursor-pointer pt-2 border-t border-[#F3E5D8]">
              <input
                type="checkbox"
                checked={needsInstallation}
                onChange={(e) => setNeedsInstallation(e.target.checked)}
                className="accent-[#6E2C3E] mt-1 size-4"
              />
              <span>
                أرغب بإضافة خدمة التغليف الخاص وتنسيق الهدايا
                <span className="block text-xs text-[#5E4F4A]">
                  {totals.installationFee > 0
                    ? `التكلفة التقديرية: ${formatSAR(totals.installationFee)}`
                    : 'المنتجات في سلتك جاهزة للشحن مباشرة'}
                </span>
              </span>
            </label>
          )}

          {/* Payment Methods */}
          <div className="space-y-3 pt-4 border-t border-[#F3E5D8]">
            <h2 className="text-base font-bold text-[#2A1F1D]">طريقة الدفع</h2>
            <div className="space-y-2.5">
              {settings.paymentMethods.map((method) => (
                <label
                  key={method.id}
                  className={`flex items-start gap-3 p-3.5 border text-sm ${
                    method.enabled
                      ? paymentMethod === method.id
                        ? 'border-[#6E2C3E] bg-[#FAF6F2] cursor-pointer'
                        : 'border-[#E4D8CF] cursor-pointer hover:border-[#2A1F1D]'
                      : 'border-[#E4D8CF] bg-[#F3E5D8] opacity-65 cursor-not-allowed'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.id}
                    disabled={!method.enabled}
                    checked={paymentMethod === method.id}
                    onChange={() => setPaymentMethod(method.id)}
                    className="accent-[#6E2C3E] mt-1"
                  />
                  <div>
                    <span className="font-semibold text-[#2A1F1D] block">
                      {method.label}
                      {!method.enabled && (
                        <span className="ms-2 text-xs font-normal text-[#5E4F4A]">
                          — يتطلب تفعيل الربط الرسمي
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-[#5E4F4A] block mt-0.5">{method.subtitle}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="chk-notes" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
              ملاحظات التوصيل (اختياري)
            </label>
            <textarea
              id="chk-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm"
              placeholder="مواعيد استلام مفضلة، مصعد بضائع، أو تعليمات دخول..."
            />
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5 bg-[#FFFFFF] border border-[#E4D8CF] p-6 sm:p-7 space-y-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-[#2A1F1D] pb-3 border-b border-[#F3E5D8]">
            ملخص الطلب
          </h2>

          <ul className="divide-y divide-[#F3E5D8] text-sm max-h-60 overflow-y-auto">
            {cart.map((i) => (
              <li key={`${i.productId}-${i.color}`} className="py-2.5 flex justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-[#2A1F1D] truncate">{i.name}</p>
                  <p className="text-xs text-[#5E4F4A]">
                    {i.color} × <span className="tabular-nums">{i.qty}</span>
                  </p>
                </div>
                <span className="font-semibold tabular-nums shrink-0">
                  {formatSAR(i.price * i.qty)}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex gap-2 pt-2 border-t border-[#F3E5D8]">
            <input
              aria-label="كوبون الخصم"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="كوبون الخصم (مثال: HIGHMAX10)"
              className="flex-1 h-10 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-xs uppercase"
            />
            <button
              type="button"
              onClick={handleApplyCoupon}
              className="h-10 px-4 bg-[#2A1F1D] text-white text-xs font-medium hover:bg-[#6E2C3E] cursor-pointer"
            >
              تطبيق
            </button>
          </div>
          {couponMsg && <p className="text-xs text-[#2A1F1D] -mt-3">{couponMsg}</p>}

          <dl className="space-y-2.5 pt-3 border-t border-[#E4D8CF] text-sm">
            <div className="flex justify-between text-[#5E4F4A]">
              <dt>المجموع الفرعي</dt>
              <dd className="tabular-nums text-[#2A1F1D]">{formatSAR(totals.subtotal)}</dd>
            </div>
            {totals.discountAmount > 0 && (
              <div className="flex justify-between text-[#2A1F1D]">
                <dt>الخصم ({coupon?.code})</dt>
                <dd className="tabular-nums">- {formatSAR(totals.discountAmount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-[#5E4F4A]">
              <dt>الشحن ({zone?.deliveryWindow})</dt>
              <dd className="tabular-nums text-[#2A1F1D]">
                {totals.freeShippingApplied ? 'مجاني' : formatSAR(totals.shippingFee)}
              </dd>
            </div>
            {needsInstallation && totals.installationFee > 0 && (
              <div className="flex justify-between text-[#5E4F4A]">
                <dt>تغليف خاص</dt>
                <dd className="tabular-nums text-[#2A1F1D]">{formatSAR(totals.installationFee)}</dd>
              </div>
            )}
            {settings.vatRate > 0 && (
              <div className="flex justify-between text-[#5E4F4A]">
                <dt>ضريبة القيمة المضافة ({Math.round(settings.vatRate * 100)}%)</dt>
                <dd className="tabular-nums text-[#2A1F1D]">{formatSAR(totals.vatAmount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold text-[#2A1F1D] pt-3 border-t border-[#E4D8CF]">
              <dt>الإجمالي المستحق</dt>
              <dd className="tabular-nums text-[#6E2C3E]">{formatSAR(totals.total)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 bg-[#6E2C3E] text-white text-sm font-semibold hover:bg-[#2A1F1D] transition-colors cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'جاري تسجيل الطلب...' : 'تأكيد وإرسال الطلب'}
          </button>
          <p className="text-[11px] text-[#5E4F4A] leading-5">
            لن يتم خصم أي مبلغ إلكترونياً قبل ربط بوابة الدفع الرسمية. عند التأكيد يُسجل الطلب في النظام ويمكنك استكمال التحويل أو التنسيق عبر واتساب.
          </p>
        </aside>
      </form>
    </main>
  );
}
