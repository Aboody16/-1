import { ChevronDown, Menu, ShoppingBag, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useStore } from '../lib/StoreContext';
import { ZawayaLogo } from './ZawayaLogo';

const PRIMARY_LINKS = [
  { label: 'المتجر', to: '/products' },
  { label: 'المشاريع B2B', to: '/b2b' },
  { label: 'تتبع الطلب', to: '/track' },
];

export function Header() {
  const { categories, navigate, route, settings, cartCount, setCartOpen } = useStore();
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileExpandedCat, setMobileExpandedCat] = useState<string | null>(null);
  const megaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [route.path, route.query]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const go = (to: string) => {
    setMegaOpen(false);
    setMobileOpen(false);
    navigate(to);
  };

  return (
    <>
      {!bannerDismissed && settings.announcement && (
        <div className="no-print bg-[#331218] text-[#FBF5EE] text-xs h-9 px-4 flex items-center justify-center relative border-b border-[#6A2433]/40">
          <p className="truncate px-8 text-center">{settings.announcement}</p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="إغلاق شريط العروض"
            className="absolute start-3 p-1 text-[#D9A79A] hover:text-[#FBF5EE] transition-colors cursor-pointer"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        </div>
      )}

      <header className="no-print sticky top-0 z-40 h-16 bg-[#FBF5EE]/95 backdrop-blur-sm border-b border-[#E6D6CE]">
        <div className="mx-auto max-w-7xl h-full px-4 sm:px-6 flex items-center justify-between gap-4 lg:gap-8">
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              go('/');
            }}
            aria-label="زوايا للأثاث — الرئيسية"
            className="whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
          >
            <ZawayaLogo variant="dark" size="md" />
          </a>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-semibold text-[#6C5357]"
          >
            {/* Categories Mega Dropdown */}
            <div ref={megaRef} className="relative">
              <button
                type="button"
                aria-expanded={megaOpen}
                onClick={() => setMegaOpen((v) => !v)}
                className={`inline-flex items-center gap-1 py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                  megaOpen || route.path.startsWith('/category/')
                    ? 'text-[#6A2433] border-[#E3A23F]'
                    : 'border-transparent hover:text-[#6A2433] hover:border-[#D9A79A]'
                }`}
              >
                <span>الأقسام</span>
                <ChevronDown
                  className={`size-4 transition-transform ${megaOpen ? 'rotate-180' : ''}`}
                  aria-hidden
                />
              </button>

              {megaOpen && (
                <div className="absolute top-full start-0 mt-3 w-[760px] max-w-[90vw] bg-[#FFFFFF] border border-[#E6D6CE] border-t-4 border-t-[#6A2433] shadow-xl p-6 z-50">
                  <div className="grid grid-cols-3 gap-x-6 gap-y-5">
                    {categories.map((cat) => (
                      <div key={cat.id} className="space-y-2">
                        <a
                          href={`#/category/${cat.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            go(`/category/${cat.slug}`);
                          }}
                          className="block text-sm font-extrabold text-[#331218] hover:text-[#6A2433] border-b border-[#F3EAE2] pb-1.5"
                        >
                          {cat.name}
                        </a>
                        <ul className="space-y-1">
                          {cat.subcategories.map((sub) => (
                            <li key={sub}>
                              <a
                                href={`#/category/${cat.slug}?sub=${encodeURIComponent(sub)}`}
                                onClick={(e) => {
                                  e.preventDefault();
                                  go(`/category/${cat.slug}?sub=${encodeURIComponent(sub)}`);
                                }}
                                className="block text-xs text-[#6C5357] hover:text-[#6A2433] transition-colors py-0.5"
                              >
                                {sub}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 pt-3 border-t border-[#F3EAE2] flex items-center justify-between text-xs">
                    <span className="text-[#6C5357]">توريد بالجملة والقطاعي لجميع مناطق المملكة</span>
                    <a
                      href="#/products"
                      onClick={(e) => {
                        e.preventDefault();
                        go('/products');
                      }}
                      className="font-bold text-[#6A2433] hover:underline"
                    >
                      عرض جميع المنتجات ←
                    </a>
                  </div>
                </div>
              )}
            </div>

            {categories.slice(0, 3).map((cat) => {
              const active = route.path === `/category/${cat.slug}`;
              const shortLabel =
                cat.id === 'office'
                  ? 'المكتبي'
                  : cat.id === 'hospitality'
                    ? 'الكافيهات والمطاعم'
                    : cat.id === 'bars'
                      ? 'البارات'
                      : cat.name;
              return (
                <a
                  key={cat.id}
                  href={`#/category/${cat.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(`/category/${cat.slug}`);
                  }}
                  className={`hidden xl:inline-block whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    active
                      ? 'text-[#6A2433] border-[#E3A23F]'
                      : 'border-transparent hover:text-[#6A2433] hover:border-[#D9A79A]'
                  }`}
                >
                  {shortLabel}
                </a>
              );
            })}

            {PRIMARY_LINKS.map((link) => {
              const active =
                route.path === link.to || (link.to !== '/' && route.path.startsWith(link.to));
              return (
                <a
                  key={link.to}
                  href={`#${link.to}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(link.to);
                  }}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    active
                      ? 'text-[#6A2433] border-[#E3A23F]'
                      : 'border-transparent hover:text-[#6A2433] hover:border-[#D9A79A]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`فتح سلة المشتريات (${cartCount} منتج)`}
              className="h-10 px-4 bg-[#6A2433] text-[#FBF5EE] text-xs sm:text-sm font-semibold flex items-center gap-2 hover:bg-[#331218] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="size-4 text-[#E3A23F]" strokeWidth={1.85} aria-hidden />
              <span>السلة</span>
              <span className="tabular-nums opacity-95">({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={mobileOpen}
              className="md:hidden h-10 w-10 flex items-center justify-center border border-[#E6D6CE] text-[#331218]"
            >
              {mobileOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            aria-label="قائمة الجوال"
            className="md:hidden bg-[#FFFFFF] border-b border-[#E6D6CE] px-4 py-3 space-y-1 shadow-md max-h-[80vh] overflow-y-auto"
          >
            <div className="pb-2 mb-2 border-b border-[#E6D6CE]">
              <p className="text-[11px] font-bold text-[#6A2433] px-2 mb-1">الأقسام الرئيسية</p>
              {categories.map((cat) => {
                const expanded = mobileExpandedCat === cat.id;
                return (
                  <div key={cat.id} className="border-b border-[#F3EAE2] last:border-b-0">
                    <div className="flex items-center justify-between">
                      <a
                        href={`#/category/${cat.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          go(`/category/${cat.slug}`);
                        }}
                        className="flex-1 py-2.5 px-2 text-sm font-semibold text-[#331218]"
                      >
                        {cat.name}
                      </a>
                      <button
                        type="button"
                        aria-label={`عرض فروع ${cat.name}`}
                        aria-expanded={expanded}
                        onClick={() => setMobileExpandedCat(expanded ? null : cat.id)}
                        className="p-2 text-[#6C5357]"
                      >
                        <ChevronDown
                          className={`size-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
                          aria-hidden
                        />
                      </button>
                    </div>
                    {expanded && (
                      <div className="ps-4 pb-2.5 flex flex-wrap gap-1.5">
                        {cat.subcategories.map((sub) => (
                          <a
                            key={sub}
                            href={`#/category/${cat.slug}?sub=${encodeURIComponent(sub)}`}
                            onClick={(e) => {
                              e.preventDefault();
                              go(`/category/${cat.slug}?sub=${encodeURIComponent(sub)}`);
                            }}
                            className="px-2.5 py-1 bg-[#FBF5EE] border border-[#E6D6CE] text-xs text-[#331218]"
                          >
                            {sub}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {PRIMARY_LINKS.map((link) => (
              <a
                key={link.to}
                href={`#${link.to}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(link.to);
                }}
                className="block py-2.5 px-2 text-sm font-semibold text-[#331218] border-b border-[#F3EAE2] last:border-b-0"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#/admin"
              onClick={(e) => {
                e.preventDefault();
                go('/admin');
              }}
              className="block py-2.5 px-2 text-xs text-[#6C5357]"
            >
              لوحة تحكم الإدارة
            </a>
          </nav>
        )}
      </header>
    </>
  );
}
