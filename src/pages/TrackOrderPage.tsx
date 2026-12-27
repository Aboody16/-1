import { Check, Search, Star } from 'lucide-react';
import { useState } from 'react';
import { formatSAR } from '../lib/pricing';
import { useStore } from '../lib/StoreContext';
import { fetchOrderTracking, submitReview } from '../lib/storeService';
import { ORDER_STATUS_LABELS, type OrderStatus, type OrderTracking } from '../lib/types';

const STAGES: OrderStatus[] = [
  'pending',
  'confirmed',
  'preparing',
  'shipped',
  'installed',
  'delivered',
];

export function TrackOrderPage() {
  const { route, showToast } = useStore();
  const [orderNumber, setOrderNumber] = useState(route.query.get('order') || '');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<OrderTracking | null>(null);

  // Review form
  const [revName, setRevName] = useState('');
  const [revRole, setRevRole] = useState('');
  const [revCity, setRevCity] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revSent, setRevSent] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    if (!orderNumber.trim() || phone.replace(/[^\d]/g, '').length < 4) {
      setError('يرجى إدخال رقم الطلب ورقم الجوال المستخدم عند الشراء.');
      return;
    }
    setLoading(true);
    try {
      const data = await fetchOrderTracking(orderNumber, phone);
      if (!data) {
        setError('لم يتم العثور على طلب مطابق لرقم الطلب وآخر 4 أرقام من الجوال.');
      } else {
        setResult(data);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (revName.trim().length < 2 || revComment.trim().length < 5) return;
    await submitReview({
      name: revName,
      role: revRole,
      city: revCity,
      rating: revRating,
      comment: revComment,
    });
    setRevSent(true);
    showToast('شكراً لك! سيظهر تقييمك بعد مراجعة الإدارة.');
  };

  const currentStageIdx = result ? STAGES.indexOf(result.status) : -1;

  return (
    <main className="mx-auto max-w-4xl px-4 sm:px-6 pt-12 pb-16 space-y-14">
      <section className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-[#331218]">تتبع حالة الطلب</h1>
          <p className="text-sm text-[#6C5357] mt-1.5">
            أدخل رقم الطلب ورقم الجوال المسجل للاطلاع على حالة التجهيز والشحن والتركيب.
          </p>
        </div>

        <form
          onSubmit={handleTrack}
          className="bg-[#FFFFFF] border border-[#E6D6CE] p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end"
        >
          <div className="sm:col-span-5">
            <label htmlFor="trk-num" className="block text-xs font-semibold text-[#331218] mb-1.5">
              رقم الطلب
            </label>
            <input
              id="trk-num"
              required
              dir="ltr"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="ZWY-12345678"
              className="w-full h-11 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm text-right uppercase"
            />
          </div>
          <div className="sm:col-span-4">
            <label htmlFor="trk-phone" className="block text-xs font-semibold text-[#331218] mb-1.5">
              رقم الجوال
            </label>
            <input
              id="trk-phone"
              required
              dir="ltr"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="05XXXXXXXX"
              className="w-full h-11 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm text-right"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="sm:col-span-3 h-11 bg-[#331218] text-white text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#6A2433] transition-colors cursor-pointer disabled:opacity-50"
          >
            <Search className="size-4" aria-hidden />
            <span>{loading ? 'جاري البحث...' : 'بحث'}</span>
          </button>
        </form>

        {error && (
          <div role="alert" className="p-4 bg-red-50 border border-red-200 text-sm text-red-800">
            {error}
          </div>
        )}

        {result && (
          <div className="bg-[#FFFFFF] border border-[#E6D6CE] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F3EAE2] pb-4">
              <div>
                <p className="text-xs text-[#6C5357]">رقم الطلب</p>
                <p className="text-lg font-bold text-[#331218] tabular-nums" dir="ltr">
                  {result.orderNumber}
                </p>
              </div>
              <div className="text-left">
                <p className="text-xs text-[#6C5357]">الحالة الحالية</p>
                <p className="text-base font-bold text-[#6A2433]">
                  {ORDER_STATUS_LABELS[result.status]}
                </p>
              </div>
            </div>

            {result.status !== 'cancelled' && (
              <ol className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                {STAGES.map((stage, idx) => {
                  const done = currentStageIdx >= idx;
                  return (
                    <li
                      key={stage}
                      className={`p-3 border text-center text-xs space-y-1.5 ${
                        done
                          ? 'border-[#6A2433] bg-[#FBF5EE] text-[#331218] font-semibold'
                          : 'border-[#E6D6CE] text-[#8A7074]'
                      }`}
                    >
                      <span
                        className={`size-6 mx-auto flex items-center justify-center border ${
                          done ? 'bg-[#6A2433] border-[#6A2433] text-white' : 'border-[#E6D6CE]'
                        }`}
                      >
                        {done ? <Check className="size-3.5" aria-hidden /> : idx + 1}
                      </span>
                      <span className="block leading-tight">{ORDER_STATUS_LABELS[stage]}</span>
                    </li>
                  );
                })}
              </ol>
            )}

            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm pt-2">
              <div>
                <dt className="text-xs text-[#6C5357]">المدينة</dt>
                <dd className="font-semibold text-[#331218]">{result.city}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#6C5357]">عدد القطع</dt>
                <dd className="font-semibold text-[#331218] tabular-nums">{result.itemCount}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#6C5357]">الإجمالي شامل الضريبة</dt>
                <dd className="font-semibold text-[#331218] tabular-nums">
                  {formatSAR(result.total)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6C5357]">التسليم المتوقع</dt>
                <dd className="font-semibold text-[#331218]">
                  {result.estimatedDelivery || 'قيد الجدولة'}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </section>

      {/* Review Submission */}
      <section className="bg-[#FFFFFF] border border-[#E6D6CE] p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="text-xl font-bold text-[#331218]">شاركنا تجربتك مع زوايا</h2>
          <p className="text-xs text-[#6C5357] mt-1">
            تُنشر آراء العملاء بعد التحقق والمراجعة من الإدارة.
          </p>
        </div>

        {revSent ? (
          <p className="p-4 bg-[#F3EAE2] text-sm text-[#331218]">
            تم استلام تقييمك بنجاح، شكراً لثقتك بمتجر زوايا.
          </p>
        ) : (
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div className="flex items-center gap-1" role="group" aria-label="التقييم بالنجوم">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRevRating(n)}
                  aria-label={`${n} نجوم`}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={`size-5 ${
                      n <= revRating ? 'text-[#6A2433] fill-current' : 'text-[#D9A79A]'
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="الاسم *"
                aria-label="الاسم"
                className="h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm"
              />
              <input
                value={revRole}
                onChange={(e) => setRevRole(e.target.value)}
                placeholder="الصفة / الشركة (اختياري)"
                aria-label="الصفة أو الشركة"
                className="h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm"
              />
              <input
                value={revCity}
                onChange={(e) => setRevCity(e.target.value)}
                placeholder="المدينة"
                aria-label="المدينة"
                className="h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm"
              />
            </div>
            <textarea
              required
              rows={3}
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="اكتب رأيك في جودة الأثاث والتوصيل والتركيب..."
              aria-label="نص التقييم"
              className="w-full p-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm"
            />
            <button
              type="submit"
              className="h-10 px-6 bg-[#331218] text-white text-sm font-medium hover:bg-[#6A2433] cursor-pointer"
            >
              إرسال التقييم
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
