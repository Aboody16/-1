import {
  CheckCircle2,
  FileUp,
  Gem,
  Shirt,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { generateReferenceCode, isValidSaudiPhone } from '../lib/pricing';
import { useStore } from '../lib/StoreContext';
import { submitQuoteRequest } from '../lib/storeService';

export function B2BPage() {
  const { user, settings, showToast, navigate } = useStore();
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState('طلب جملة ملابس نسائية ورجالية');
  const [city, setCity] = useState('');
  const [requestedProducts, setRequestedProducts] = useState('');
  const [quantities, setQuantities] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setAttachmentName('');
      return;
    }
    const safeName = file.name.slice(0, 160);
    setAttachmentName(safeName);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (companyName.trim().length < 2) {
      setError('يرجى إدخال اسم المتجر أو البوتيك أو الجهة.');
      return;
    }
    if (contactName.trim().length < 2) {
      setError('يرجى إدخال اسم مسؤول الطلب.');
      return;
    }
    if (!isValidSaudiPhone(phone)) {
      setError('يرجى إدخال رقم جوال أو هاتف صحيح.');
      return;
    }
    if (!email.includes('@')) {
      setError('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    if (requestedProducts.trim().length < 5) {
      setError('يرجى وصف الأصناف والكميات المطلوبة.');
      return;
    }

    setSubmitting(true);
    const quoteNumber = generateReferenceCode('QTE');
    try {
      await submitQuoteRequest({
        quoteNumber,
        ownerId: user?.uid || null,
        companyName,
        contactName,
        phone,
        email,
        projectType,
        city,
        requestedProducts,
        quantities,
        attachmentName: attachmentName || undefined,
        status: 'new',
      });
      setSubmittedRef(quoteNumber);
      showToast('تم إرسال طلب عرض السعر بنجاح');
    } catch (err) {
      console.error(err);
      setError('تعذّر إرسال الطلب حالياً. يرجى المحاولة مجدداً أو التواصل معنا عبر واتساب.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-12 pb-16">
      <div className="max-w-3xl space-y-3 mb-12">
        <p className="text-xs font-medium text-[#6E2C3E]">طلبات الجملة والمناسبات · هاي ماكس</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#2A1F1D]">جهّز طلبيتك مع هاي ماكس</h1>
        <p className="text-sm sm:text-base text-[#5E4F4A] leading-8">
          نوفر عروض الجملة والكميات للبوتيكات ومتاجر الأزياء والصالونات والمناسبات في جميع تشكيلات الملابس النسائية والرجالية والإكسسوارات وأدوات التجميل بأسعار تنافسية.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
        {[
          {
            icon: Shirt,
            title: 'ملابس نسائية ورجالية',
            desc: 'توفير تشكيلات موسمية وكميات متنوعة المقاسات والألوان للبوتيكات والمناسبات.',
          },
          {
            icon: Gem,
            title: 'إكسسوارات وهدايا',
            desc: 'حقائب، ساعات، مجوهرات أزياء ونظارات مع خيارات تغليف أنيقة للطلبات الخاصة.',
          },
          {
            icon: Sparkles,
            title: 'أدوات التجميل والعناية',
            desc: 'مستحضرات مكياج وعطور وعناية بالبشرة أصلية لصالونات التجميل ومتاجر التجزئة.',
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="bg-[#FFFFFF] border border-[#E4D8CF] p-6 space-y-3">
            <Icon className="size-6 text-[#6E2C3E]" strokeWidth={1.6} aria-hidden />
            <h2 className="text-lg font-bold text-[#2A1F1D]">{title}</h2>
            <p className="text-sm text-[#5E4F4A] leading-7">{desc}</p>
          </div>
        ))}
      </div>

      {submittedRef ? (
        <div className="max-w-2xl bg-[#FFFFFF] border border-[#E4D8CF] p-8 sm:p-10 space-y-5">
          <CheckCircle2 className="size-10 text-[#2A1F1D]" aria-hidden />
          <h2 className="text-2xl font-bold text-[#2A1F1D]">تم استلام طلب عرض السعر بنجاح</h2>
          <p className="text-sm text-[#5E4F4A] leading-7">
            شكراً لتواصلكم مع متجر هاي ماكس. تم تسجيل طلبكم برقم المرجع التالي وسيتواصل معكم فريق الجملة لإرسال التسعيرة الرسمية وتأكيد التوفر.
          </p>
          <div className="p-4 bg-[#F3E5D8] border border-[#E4D8CF] flex items-center justify-between">
            <span className="text-sm text-[#5E4F4A]">رقم مرجع عرض السعر</span>
            <strong className="text-lg font-bold text-[#2A1F1D] tabular-nums" dir="ltr">
              {submittedRef}
            </strong>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setSubmittedRef(null);
                setCompanyName('');
                setContactName('');
                setRequestedProducts('');
                setQuantities('');
                setAttachmentName('');
              }}
              className="h-11 px-6 border border-[#2A1F1D] text-[#2A1F1D] text-sm font-medium hover:bg-[#F3E5D8] cursor-pointer"
            >
              إرسال طلب آخر
            </button>
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="h-11 px-6 bg-[#2A1F1D] text-white text-sm font-medium hover:bg-[#6E2C3E] cursor-pointer"
            >
              تصفّح المنتجات
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-8 bg-[#FFFFFF] border border-[#E4D8CF] p-6 sm:p-8 space-y-6"
          >
            <div className="border-b border-[#F3E5D8] pb-4">
              <h2 className="text-xl font-bold text-[#2A1F1D]">نموذج طلب جملة وتسعيرة خاصة</h2>
              <p className="text-xs text-[#5E4F4A] mt-1">
                أدخل تفاصيل الأصناف والكميات المطلوبة ليصل الطلب مباشرة إلى فريق المبيعات في هاي ماكس.
              </p>
            </div>

            {error && (
              <div role="alert" className="p-3.5 bg-red-50 border border-red-200 text-sm text-red-800">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="b2b-company" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
                  اسم المتجر أو الجهة *
                </label>
                <input
                  id="b2b-company"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full h-11 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm"
                  placeholder="مثال: بوتيك الأناقة"
                />
              </div>
              <div>
                <label htmlFor="b2b-contact" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
                  اسم مسؤول الطلب *
                </label>
                <input
                  id="b2b-contact"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full h-11 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm"
                  placeholder="الاسم الكامل"
                />
              </div>
              <div>
                <label htmlFor="b2b-phone" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
                  رقم التواصل *
                </label>
                <input
                  id="b2b-phone"
                  required
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-11 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm text-right"
                  placeholder="774170877"
                />
              </div>
              <div>
                <label htmlFor="b2b-email" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
                  البريد الإلكتروني *
                </label>
                <input
                  id="b2b-email"
                  required
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm text-right"
                  placeholder="name@example.com"
                />
              </div>
              <div>
                <label htmlFor="b2b-type" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
                  نوع الطلب *
                </label>
                <select
                  id="b2b-type"
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="w-full h-11 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm"
                >
                  <option>طلب جملة ملابس نسائية ورجالية</option>
                  <option>طلب جملة إكسسوارات وحقائب</option>
                  <option>طلب جملة أدوات تجميل وعطور</option>
                  <option>تجهيز بوتيك أو متجر تجزئة</option>
                  <option>تجهيز صالون تجميل أو مناسبة خاصة</option>
                  <option>هدايا وتوزيعات خاصة</option>
                </select>
              </div>
              <div>
                <label htmlFor="b2b-city" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
                  المدينة
                </label>
                <input
                  id="b2b-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-11 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm"
                  placeholder="إب - قرية اليهاري"
                />
              </div>
            </div>

            <div>
              <label htmlFor="b2b-products" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
                الأصناف والمنتجات المطلوبة *
              </label>
              <textarea
                id="b2b-products"
                required
                rows={4}
                value={requestedProducts}
                onChange={(e) => setRequestedProducts(e.target.value)}
                className="w-full p-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm leading-6"
                placeholder="اذكر أنواع الملابس أو الإكسسوارات أو مستحضرات التجميل، والمقاسات والألوان المطلوبة..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="b2b-qty" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
                  الكميات التقريبية
                </label>
                <input
                  id="b2b-qty"
                  value={quantities}
                  onChange={(e) => setQuantities(e.target.value)}
                  className="w-full h-11 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm"
                  placeholder="مثال: 20 فستاناً، 15 حقيبة، 30 مجموعة مكياج"
                />
              </div>

              <div>
                <label htmlFor="b2b-file" className="block text-xs font-semibold text-[#2A1F1D] mb-1.5">
                  إرفاق قائمة الطلب أو ملف مرجعي (اختياري)
                </label>
                <label
                  htmlFor="b2b-file"
                  className="h-11 px-3 bg-[#FAF6F2] border border-dashed border-[#6E2C3E]/60 text-xs text-[#5E4F4A] flex items-center gap-2 cursor-pointer hover:bg-[#F3E5D8]"
                >
                  <FileUp className="size-4 text-[#6E2C3E] shrink-0" aria-hidden />
                  <span className="truncate">
                    {attachmentName || 'اختر ملف PDF / Excel / صورة'}
                  </span>
                  <input
                    id="b2b-file"
                    type="file"
                    accept=".pdf,.dwg,.png,.jpg,.jpeg,.xlsx"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
                {attachmentName && (
                  <p className="text-[11px] text-[#5E4F4A] mt-1">
                    سيُحفظ اسم الملف المرفق مع الطلب وسيطلب منكم مسؤول المبيعات نسخته عند التواصل.
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="h-12 px-10 bg-[#6E2C3E] text-white text-sm font-semibold hover:bg-[#2A1F1D] transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'جاري إرسال الطلب...' : 'إرسال طلب عرض السعر'}
            </button>
          </form>

          <aside className="lg:col-span-4 bg-[#F3E5D8] border border-[#E4D8CF] p-6 sm:p-7 space-y-5">
            <h3 className="text-lg font-bold text-[#2A1F1D]">مزايا طلبات الجملة</h3>
            <ul className="space-y-3 text-sm text-[#5E4F4A] leading-7 list-disc ps-5">
              <li>تسعير خاص حسب الكميات والموديلات المختارة.</li>
              <li>توفير مقاسات وألوان متنوعة حسب رغبة العميل.</li>
              <li>تجهيز وتغليف أنيق للطلبات الخاصة والهدايا.</li>
              <li>تنسيق سريع للشحن والتسليم داخل وخارج المدينة.</li>
            </ul>
            <div className="pt-4 border-t border-[#E4D8CF] text-xs text-[#5E4F4A] space-y-1.5">
              <p className="font-semibold text-[#2A1F1D]">التواصل المباشر مع هاي ماكس</p>
              <p dir="ltr" className="text-right tabular-nums">
                {settings.phone}
              </p>
              <p>{settings.email}</p>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
