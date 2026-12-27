import { buildWhatsAppLink } from '../lib/pricing';
import { useStore } from '../lib/StoreContext';
import { ZawayaLogo } from './ZawayaLogo';

export function Footer() {
  const { categories, navigate, settings } = useStore();

  return (
    <footer className="no-print bg-[#331218] text-[#FBF5EE] mt-24 border-t-4 border-[#E3A23F]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <ZawayaLogo variant="light" size="lg" />
            <p className="text-sm font-semibold text-[#E3A23F]">أثاث جملة، قطاعي</p>
            <p className="text-sm leading-7 text-[#E8DAD2] max-w-xs">
              أثاث مكتبي، كافيهات ومطاعم، بارات، مدارس وجامعات، أثاث خارجي ومنزلي — توريد بالجملة والتجزئة لجميع مناطق المملكة.
            </p>
            <div className="text-xs text-[#D9A79A] space-y-1.5 tabular-nums pt-2">
              <p>{settings.city}</p>
              <p dir="ltr" className="text-right text-[#E3A23F] font-semibold">
                {settings.phone}
              </p>
              <p>{settings.email}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#FBF5EE] mb-4">أقسام المتجر</h3>
            <ul className="space-y-2.5 text-sm text-[#E8DAD2]">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <a
                    href={`#/category/${cat.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/category/${cat.slug}`);
                    }}
                    className="hover:text-[#E3A23F] transition-colors"
                  >
                    {cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#FBF5EE] mb-4">الخدمات والأعمال</h3>
            <ul className="space-y-2.5 text-sm text-[#E8DAD2]">
              <li>
                <a
                  href="#/b2b"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/b2b');
                  }}
                  className="hover:text-[#E3A23F] transition-colors"
                >
                  خَلّ الزاوية علينا (مشاريع B2B)
                </a>
              </li>
              <li>
                <a
                  href="#/products?offers=1"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/products?offers=1');
                  }}
                  className="hover:text-[#E3A23F] transition-colors"
                >
                  العروض والخصومات
                </a>
              </li>
              <li>
                <a
                  href="#/track"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/track');
                  }}
                  className="hover:text-[#E3A23F] transition-colors"
                >
                  تتبع حالة الطلب
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppLink(
                    settings.whatsapp,
                    'مرحباً زوايا للأثاث، أرغب بالاستفسار عن المنتجات والتوريدات.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#E3A23F] transition-colors"
                >
                  تواصل عبر واتساب
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#FBF5EE] mb-4">السياسات والإدارة</h3>
            <ul className="space-y-2.5 text-sm text-[#E8DAD2]">
              <li>
                <a
                  href="#/policies"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/policies');
                  }}
                  className="hover:text-[#E3A23F] transition-colors"
                >
                  سياسة الشحن والتركيب
                </a>
              </li>
              <li>
                <a
                  href="#/policies"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/policies');
                  }}
                  className="hover:text-[#E3A23F] transition-colors"
                >
                  الاستبدال والضمان
                </a>
              </li>
              <li>
                <a
                  href="#/policies"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/policies');
                  }}
                  className="hover:text-[#E3A23F] transition-colors"
                >
                  الخصوصية وضريبة القيمة المضافة 15%
                </a>
              </li>
              <li className="pt-2 border-t border-[#6A2433]/60">
                <a
                  href="#/admin"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/admin');
                  }}
                  className="text-xs font-semibold text-[#E3A23F] hover:text-[#FBF5EE] transition-colors"
                >
                  دخول لوحة تحكم الإدارة
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#6A2433]/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D9A79A]">
          <p>© {new Date().getFullYear()} زوايا للأثاث (ZAWAYA FURNITURE). جميع الحقوق محفوظة — معرض حي الخمرة، جدة.</p>
          <p>الأسعار المعروضة بالريال السعودي غير شاملة ضريبة القيمة المضافة 15% حتى إتمام الحساب.</p>
        </div>
      </div>
    </footer>
  );
}
