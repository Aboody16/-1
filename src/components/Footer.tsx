import { buildWhatsAppLink } from '../lib/pricing';
import { useStore } from '../lib/StoreContext';
import { HighMaxLogo } from './HighMaxLogo';

export function Footer() {
  const { categories, navigate, settings } = useStore();

  return (
    <footer className="no-print bg-[#2A1F1D] text-[#FAF6F2] mt-24 border-t-4 border-[#6E2C3E]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <HighMaxLogo variant="light" size="lg" />
            <p className="text-sm font-semibold text-[#E8B4BC]">كل أناقتك.. في مكان واحد</p>
            <p className="text-sm leading-7 text-[#DDD0C8] max-w-xs">
              أزياء · أحذية · إكسسوارات · أدوات تجميل — ستايل يليق بك في كل يوم بتفاصيل راقية وتوصيل سريع.
            </p>
            <div className="text-xs text-[#C89D5C] space-y-1.5 tabular-nums pt-2">
              <p className="text-[#DDD0C8]">للطلب والتواصل المباشر:</p>
              <a
                href={buildWhatsAppLink(
                  settings.whatsapp,
                  'هاي ماكس | كل أناقتك في مكان واحد ✨ أرغب بالاستفسار عن المنتجات المتوفرة.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="inline-block text-right text-sm text-[#C89D5C] hover:text-[#FAF6F2] font-bold"
              >
                {settings.phone}
              </a>
              <p className="text-[#DDD0C8]">{settings.email}</p>
              <p className="text-[#DDD0C8]">العنوان: {settings.city}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#FAF6F2] mb-4">أقسام المتجر</h3>
            <ul className="space-y-2.5 text-sm text-[#DDD0C8]">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <a
                    href={`#/category/${cat.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/category/${cat.slug}`);
                    }}
                    className="hover:text-[#C89D5C] transition-colors"
                  >
                    {cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#FAF6F2] mb-4">روابط سريعة</h3>
            <ul className="space-y-2.5 text-sm text-[#DDD0C8]">
              <li>
                <a
                  href="#/products?offers=1"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/products?offers=1');
                  }}
                  className="hover:text-[#C89D5C] transition-colors"
                >
                  العروض والتخفيضات
                </a>
              </li>
              <li>
                <a
                  href="#/b2b"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/b2b');
                  }}
                  className="hover:text-[#C89D5C] transition-colors"
                >
                  طلبات الجملة والمناسبات
                </a>
              </li>
              <li>
                <a
                  href="#/track"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/track');
                  }}
                  className="hover:text-[#C89D5C] transition-colors"
                >
                  تتبع حالة الطلب
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppLink(
                    settings.whatsapp,
                    'مرحباً متجر هاي ماكس، أرغب بالاستفسار عن المنتجات والطلبات.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#C89D5C] transition-colors"
                >
                  تواصل عبر واتساب ({settings.phone})
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#FAF6F2] mb-4">السياسات والإدارة</h3>
            <ul className="space-y-2.5 text-sm text-[#DDD0C8]">
              <li>
                <a
                  href="#/policies"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/policies');
                  }}
                  className="hover:text-[#C89D5C] transition-colors"
                >
                  سياسة الشحن والتوصيل
                </a>
              </li>
              <li>
                <a
                  href="#/policies"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/policies');
                  }}
                  className="hover:text-[#C89D5C] transition-colors"
                >
                  الاستبدال والاسترجاع
                </a>
              </li>
              <li>
                <a
                  href="#/policies"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/policies');
                  }}
                  className="hover:text-[#C89D5C] transition-colors"
                >
                  سياسة الخصوصية
                </a>
              </li>
              <li className="pt-2 border-t border-[#473734]">
                <a
                  href="#/admin"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/admin');
                  }}
                  className="text-xs font-semibold text-[#C89D5C] hover:text-[#FAF6F2] transition-colors"
                >
                  دخول لوحة تحكم الإدارة
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#473734] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A99790]">
          <p>© {new Date().getFullYear()} متجر هاي ماكس (HIGH MAX). جميع الحقوق محفوظة.</p>
          <p>ملابس نسائية · ملابس رجالية · أحذية · إكسسوارات · أدوات تجميل · {settings.city} · {settings.phone}</p>
        </div>
      </div>
    </footer>
  );
}
