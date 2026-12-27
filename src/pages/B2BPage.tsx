import {
  Building2,
  CheckCircle2,
  FileUp,
  GraduationCap,
  UtensilsCrossed,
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
  const [projectType, setProjectType] = useState('تجهيز مقر شركة ومكاتب إدارية');
  const [city, setCity] = useState('الرياض');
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
      setError('يرجى إدخال اسم الشركة أو المؤسسة.');
      return;
    }
    if (contactName.trim().length < 2) {
      setError('يرجى إدخال اسم مسؤول المشتريات.');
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
      setError('يرجى وصف المنتجات أو احتياجات المشروع المطلوبة.');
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
        <p className="text-xs font-medium text-[#6A2433]">قطاع الأعمال والمشاريع · B2B</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#331218]">جهّز مشروعك مع زوايا</h1>
        <p className="text-sm sm:text-base text-[#6C5357] leading-8">
          نوفر حلول توريد وتأثيث متكاملة للشركات والمؤسسات والمدارس والجامعات والمطاعم والكافيهات في جميع مناطق المملكة العربية السعودية، مع فواتير ضريبية وخدمة تركيب احترافية.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
        {[
          {
            icon: Building2,
            title: 'مقرات الشركات',
            desc: 'مكاتب مديرين، محطات عمل جماعية، قاعات اجتماعات، وكاونترات استقبال مصممة حسب المساحة.',
          },
          {
            icon: GraduationCap,
            title: 'المدارس والجامعات',
            desc: 'طاولات طلاب وكراسي أكاديمية ومختبرات وقاعات محاضرات ومكتبات بمتانة عالية.',
          },
          {
            icon: UtensilsCrossed,
            title: 'المطاعم والكافيهات',
            desc: 'جلسات داخلية وخارجية وتراسات وطاولات وكاونترات تقديم مقاومة للاستخدام التجاري.',
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="bg-[#FFFFFF] border border-[#E6D6CE] p-6 space-y-3">
            <Icon className="size-6 text-[#6A2433]" strokeWidth={1.6} aria-hidden />
            <h2 className="text-lg font-bold text-[#331218]">{title}</h2>
            <p className="text-sm text-[#6C5357] leading-7">{desc}</p>
          </div>
        ))}
      </div>

      {submittedRef ? (
        <div className="max-w-2xl bg-[#FFFFFF] border border-[#E6D6CE] p-8 sm:p-10 space-y-5">
          <CheckCircle2 className="size-10 text-[#331218]" aria-hidden />
          <h2 className="text-2xl font-bold text-[#331218]">تم استلام طلب عرض السعر بنجاح</h2>
          <p className="text-sm text-[#6C5357] leading-7">
            شكراً لتواصلكم مع زوايا للأثاث. تم تسجيل طلبكم برقم المرجع التالي وسيقوم فريق المبيعات المؤسسية بمراجعة الكميات وإرسال عرض السعر الرسمي إلى بريدكم الإلكتروني.
          </p>
          <div className="p-4 bg-[#F3EAE2] border border-[#E6D6CE] flex items-center justify-between">
            <span className="text-sm text-[#6C5357]">رقم مرجع عرض السعر</span>
            <strong className="text-lg font-bold text-[#331218] tabular-nums" dir="ltr">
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
              className="h-11 px-6 border border-[#331218] text-[#331218] text-sm font-medium hover:bg-[#F3EAE2] cursor-pointer"
            >
              إرسال طلب آخر
            </button>
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="h-11 px-6 bg-[#331218] text-white text-sm font-medium hover:bg-[#6A2433] cursor-pointer"
            >
              تصفّح المنتجات
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-8 bg-[#FFFFFF] border border-[#E6D6CE] p-6 sm:p-8 space-y-6"
          >
            <div className="border-b border-[#F3EAE2] pb-4">
              <h2 className="text-xl font-bold text-[#331218]">نموذج طلب عرض سعر (RFQ)</h2>
              <p className="text-xs text-[#6C5357] mt-1">
                أدخل تفاصيل مشروعك والكميات التقديرية ليصل الطلب مباشرة إلى إدارة المبيعات.
              </p>
            </div>

            {error && (
              <div role="alert" className="p-3.5 bg-red-50 border border-red-200 text-sm text-red-800">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="b2b-company" className="block text-xs font-semibold text-[#331218] mb-1.5">
                  اسم الشركة أو المؤسسة *
                </label>
                <input
                  id="b2b-company"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full h-11 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm"
                  placeholder="مثال: شركة مدار للاستشارات"
                />
              </div>
              <div>
                <label htmlFor="b2b-contact" className="block text-xs font-semibold text-[#331218] mb-1.5">
                  اسم مسؤول المشتريات *
                </label>
                <input
                  id="b2b-contact"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full h-11 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm"
                  placeholder="الاسم الكامل"
                />
              </div>
              <div>
                <label htmlFor="b2b-phone" className="block text-xs font-semibold text-[#331218] mb-1.5">
                  رقم التواصل *
                </label>
                <input
                  id="b2b-phone"
                  required
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-11 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm text-right"
                  placeholder="05XXXXXXXX"
                />
              </div>
              <div>
                <label htmlFor="b2b-email" className="block text-xs font-semibold text-[#331218] mb-1.5">
                  البريد الإلكتروني *
                </label>
                <input
                  id="b2b-email"
                  required
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm text-right"
                  placeholder="name@company.sa"
                />
              </div>
              <div>
                <label htmlFor="b2b-type" className="block text-xs font-semibold text-[#331218] mb-1.5">
                  نوع المشروع *
                </label>
                <select
                  id="b2b-type"
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="w-full h-11 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm"
                >
                  <option>تجهيز مؤسسة أو جمعية (كراسي محاضرات وقاعات)</option>
                  <option>تجهيز كافيه أو مطعم أو بار</option>
                  <option>تجهيز مقر شركة ومكاتب إدارية</option>
                  <option>تجهيز مدرسة أو جامعة أو معهد</option>
                  <option>تجهيز تراسات أو جلسات خارجية</option>
                  <option>مشروع سكني أو فندقي</option>
                </select>
              </div>
              <div>
                <label htmlFor="b2b-city" className="block text-xs font-semibold text-[#331218] mb-1.5">
                  المدينة
                </label>
                <input
                  id="b2b-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-11 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm"
                  placeholder="الرياض، جدة، الدمام..."
                />
              </div>
            </div>

            <div>
              <label htmlFor="b2b-products" className="block text-xs font-semibold text-[#331218] mb-1.5">
                المنتجات والأثاث المطلوب *
              </label>
              <textarea
                id="b2b-products"
                required
                rows={4}
                value={requestedProducts}
                onChange={(e) => setRequestedProducts(e.target.value)}
                className="w-full p-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm leading-6"
                placeholder="اذكر أنواع الأثاث، الموديلات المطلوبة، أو تفاصيل المساحة..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="b2b-qty" className="block text-xs font-semibold text-[#331218] mb-1.5">
                  الكميات التقريبية
                </label>
                <input
                  id="b2b-qty"
                  value={quantities}
                  onChange={(e) => setQuantities(e.target.value)}
                  className="w-full h-11 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-sm"
                  placeholder="مثال: 20 مكتباً، 40 كرسياً، طاولتان للاجتماعات"
                />
              </div>

              <div>
                <label htmlFor="b2b-file" className="block text-xs font-semibold text-[#331218] mb-1.5">
                  إرفاق مخطط أو ملف المشروع (اختياري)
                </label>
                <label
                  htmlFor="b2b-file"
                  className="h-11 px-3 bg-[#FBF5EE] border border-dashed border-[#6A2433]/60 text-xs text-[#6C5357] flex items-center gap-2 cursor-pointer hover:bg-[#F3EAE2]"
                >
                  <FileUp className="size-4 text-[#6A2433] shrink-0" aria-hidden />
                  <span className="truncate">
                    {attachmentName || 'اختر ملف PDF / CAD / صورة المخطط'}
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
                  <p className="text-[11px] text-[#6C5357] mt-1">
                    سيُحفظ اسم الملف المرفق مع الطلب وسيطلب منكم مسؤول المبيعات نسخته عند التواصل.
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="h-12 px-10 bg-[#6A2433] text-white text-sm font-semibold hover:bg-[#331218] transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'جاري إرسال الطلب...' : 'إرسال طلب عرض السعر'}
            </button>
          </form>

          <aside className="lg:col-span-4 bg-[#F3EAE2] border border-[#E6D6CE] p-6 sm:p-7 space-y-5">
            <h3 className="text-lg font-bold text-[#331218]">مزايا التوريد المؤسسي</h3>
            <ul className="space-y-3 text-sm text-[#6C5357] leading-7 list-disc ps-5">
              <li>تسعير مخصص حسب الكميات والمواصفات الفنية.</li>
              <li>توفير عينات خامات وألوان للمشاريع الكبيرة.</li>
              <li>إصدار فواتير ضريبية شاملة ضريبة القيمة المضافة 15%.</li>
              <li>جدولة التوريد والتركيب خارج أوقات الدوام الرسمي عند الحاجة.</li>
            </ul>
            <div className="pt-4 border-t border-[#E6D6CE] text-xs text-[#6C5357] space-y-1.5">
              <p className="font-semibold text-[#331218]">التواصل المباشر مع قسم المشاريع</p>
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
