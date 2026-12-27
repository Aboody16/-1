import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Search,
  Star,
  Truck,
  UtensilsCrossed,
  Wrench,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { ProductCard } from '../components/ProductCard';
import { PARTNERS } from '../lib/seedData';
import { useStore } from '../lib/StoreContext';

type CollectionTab = 'best' | 'offers' | 'latest' | 'b2b';

const GLASS_EMBLEM_SRC = '/assets/aistudio/IMG-20261228-WA0002_8e5eff9e.jpg';

export function HomePage() {
  const { categories, products, reviews, settings, navigate } = useStore();
  const [slide, setSlide] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [activeTab, setActiveTab] = useState<CollectionTab>('best');

  useEffect(() => {
    document.title = 'زوايا للأثاث | ZAWAYA — أثاث جملة، قطاعي في السعودية';
  }, []);

  const banners = settings.banners.length > 0 ? settings.banners : [];
  const banner = banners[slide % Math.max(1, banners.length)];

  const displayedProducts = useMemo(() => {
    switch (activeTab) {
      case 'offers':
        return products.filter((p) => p.compareAtPrice && p.compareAtPrice > p.price).slice(0, 6);
      case 'latest':
        return products.filter((p) => p.isNew).slice(0, 6);
      case 'b2b':
        return products.filter((p) => p.b2bEligible).slice(0, 6);
      default: {
        const best = products.filter((p) => p.bestSeller);
        const byCategory: typeof best = [];
        const rest: typeof best = [];
        const seen = new Set<string>();
        for (const p of best) {
          if (!seen.has(p.categoryId)) {
            seen.add(p.categoryId);
            byCategory.push(p);
          } else {
            rest.push(p);
          }
        }
        return [...byCategory, ...rest].slice(0, 6);
      }
    }
  }, [activeTab, products]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim();
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  return (
    <main>
      {/* Hero Banner */}
      {banner && (
        <section
          aria-label="العرض الرئيسي"
          className="relative bg-[#331218] text-[#FBF5EE] overflow-hidden"
        >
          <div className="relative h-[450px] sm:h-[500px] lg:h-[550px] w-full">
            <ImageWithFallback
              src={banner.imageUrl}
              alt={banner.title}
              loading="eager"
              fetchPriority="high"
              className="absolute inset-0 size-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#331218]/95 via-[#6A2433]/82 to-[#331218]/42 sm:via-[#6A2433]/74 sm:to-[#331218]/28" />

            <div className="relative z-10 mx-auto max-w-7xl h-full px-4 sm:px-6 pb-12 sm:pb-8 flex flex-col items-start justify-center gap-4 sm:gap-5">
              <p className="text-xs sm:text-sm font-semibold text-[#E3A23F] tracking-wide">
                زوايا للأثاث · معرض حي الخمرة، جدة
              </p>
              <h1 className="max-w-2xl font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.24] text-[#FBF5EE]">
                {banner.title}
              </h1>
              <p className="max-w-lg text-sm sm:text-base leading-7 sm:leading-8 text-[#F4E6DF]">
                {banner.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={`#${banner.link}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(banner.link);
                  }}
                  className="h-11 sm:h-12 px-7 sm:px-8 bg-[#E3A23F] text-[#331218] text-sm font-bold inline-flex items-center gap-2 hover:bg-[#C98A29] transition-colors whitespace-nowrap"
                >
                  <span>{banner.buttonText}</span>
                  <ArrowLeft className="size-4" aria-hidden />
                </a>
                <a
                  href="#/b2b"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/b2b');
                  }}
                  className="h-11 sm:h-12 px-5 sm:px-6 bg-[#331218]/45 border border-[#D9A79A]/70 text-[#FBF5EE] text-sm font-semibold inline-flex items-center hover:bg-[#331218]/70 transition-colors whitespace-nowrap"
                >
                  خَلّ الزاوية علينا (B2B)
                </a>
              </div>
            </div>

            {banners.length > 1 && (
              <div className="absolute top-4 end-4 sm:top-auto sm:bottom-6 sm:end-8 z-10 flex items-center gap-2">
                <button
                  type="button"
                  aria-label="الشريحة السابقة"
                  onClick={() => setSlide((s) => (s + banners.length - 1) % banners.length)}
                  className="size-9 sm:size-10 bg-[#331218]/80 hover:bg-[#6A2433] text-[#FBF5EE] border border-[#D9A79A]/40 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="size-5" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="الشريحة التالية"
                  onClick={() => setSlide((s) => (s + 1) % banners.length)}
                  className="size-9 sm:size-10 bg-[#331218]/80 hover:bg-[#6A2433] text-[#FBF5EE] border border-[#D9A79A]/40 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="size-5" aria-hidden />
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Search Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 -mt-7 relative z-20">
        <form
          onSubmit={handleSearch}
          className="bg-[#FFFFFF] border border-[#E6D6CE] p-2 sm:p-2.5 flex items-center gap-2 shadow-sm max-w-3xl"
        >
          <Search className="size-5 text-[#6A2433] ms-2 shrink-0" aria-hidden />
          <label htmlFor="home-search" className="sr-only">
            ابحث في متجر زوايا
          </label>
          <input
            id="home-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="ابحث عن منتج أو رقم الموديل..."
            className="flex-1 min-w-0 h-10 bg-transparent text-sm text-[#331218] placeholder:text-[#8A7074] focus:outline-none"
          />
          <button
            type="submit"
            className="h-10 px-6 bg-[#6A2433] text-[#FBF5EE] text-sm font-semibold hover:bg-[#331218] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            بحث
          </button>
        </form>
      </section>

      {/* Main 5 Categories — "لكل مكان زاويته" */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#331218]">لكل مكان زاويته</h2>
            <p className="text-sm text-[#6C5357] mt-1.5">
              تشكيلة متكاملة للأفراد والشركات والجهات التعليمية والمطاعم والكافيهات في المملكة.
            </p>
          </div>
          <a
            href="#/products"
            onClick={(e) => {
              e.preventDefault();
              navigate('/products');
            }}
            className="text-sm font-bold text-[#6A2433] hover:text-[#331218] underline underline-offset-4 decoration-[#E3A23F] decoration-2 whitespace-nowrap"
          >
            عرض جميع المنتجات
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <article
              key={cat.id}
              className="bg-[#FFFFFF] border border-[#E6D6CE] flex flex-col overflow-hidden group"
            >
              <a
                href={`#/category/${cat.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/category/${cat.slug}`);
                }}
                className="relative aspect-[4/3] bg-[#331218] block overflow-hidden"
              >
                <ImageWithFallback
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#331218]/90 via-[#6A2433]/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-[#FBF5EE]">
                  <span className="block font-display text-lg font-extrabold leading-snug">
                    {cat.name}
                  </span>
                </div>
              </a>
              <div className="p-4 flex flex-col gap-3 flex-1">
                <p className="text-xs text-[#6C5357] leading-6">{cat.description}</p>
                <div className="flex flex-wrap gap-x-3 gap-y-1.5 pt-2 mt-auto border-t border-[#F3EAE2]">
                  {cat.subcategories.slice(0, 5).map((sub) => (
                    <a
                      key={sub}
                      href={`#/category/${cat.slug}?sub=${encodeURIComponent(sub)}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/category/${cat.slug}?sub=${encodeURIComponent(sub)}`);
                      }}
                      className="text-xs font-semibold text-[#6A2433] hover:text-[#331218] hover:underline underline-offset-4 decoration-[#E3A23F]"
                    >
                      {sub}
                    </a>
                  ))}
                  {cat.subcategories.length > 5 && (
                    <a
                      href={`#/category/${cat.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/category/${cat.slug}`);
                      }}
                      className="text-xs font-medium text-[#6C5357] hover:text-[#331218]"
                    >
                      + {cat.subcategories.length - 5} فروع أخرى
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Curated Products with Interactive Tabs */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#331218]">مختارات زوايا</h2>
            <p className="text-sm text-[#6C5357] mt-1.5">
              قطع منتقاة بجودة تصنيع عالية وأسعار شفافة بالريال السعودي.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="تصنيف المنتجات المختارة"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F3EAE2] border border-[#E6D6CE]"
          >
            {[
              { id: 'best', label: 'الأكثر مبيعاً' },
              { id: 'offers', label: 'العروض والخصومات' },
              { id: 'latest', label: 'وصل حديثاً' },
              { id: 'b2b', label: 'مناسب للمشاريع' },
            ].map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id as CollectionTab)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#6A2433] text-[#FBF5EE]'
                    : 'text-[#6C5357] hover:text-[#331218]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <a
            href={activeTab === 'offers' ? '#/products?offers=1' : '#/products'}
            onClick={(e) => {
              e.preventDefault();
              navigate(activeTab === 'offers' ? '/products?offers=1' : '/products');
            }}
            className="h-11 px-8 border border-[#6A2433] text-[#6A2433] text-sm font-bold inline-flex items-center gap-2 hover:bg-[#6A2433] hover:text-[#FBF5EE] transition-colors"
          >
            <span>تصفّح الكتالوج الكامل</span>
            <ArrowLeft className="size-4" aria-hidden />
          </a>
        </div>
      </section>

      {/* B2B Sector Solutions — Signature Zawaya Burgundy Pattern Banner */}
      <section className="zawaya-pattern text-[#FBF5EE] mt-20 py-16 scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-bold text-[#E3A23F]">أثاث جملة، قطاعي · B2B</p>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#FBF5EE] leading-snug">
                خَلّ الزاوية علينا — جهّز مشروعك مع زوايا
              </h2>
              <p className="text-sm sm:text-base text-[#F4E6DF] leading-8 max-w-2xl">
                قسم متخصص للمشتريات والتوريدات المؤسسية: أسعار جملة مرنة، عروض أسعار رسمية خلال ساعات، وإمكانية إرفاق مخططات المساحات والتسليم والتركيب في جميع مدن المملكة.
              </p>
              <div className="pt-2">
                <a
                  href="#/b2b"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/b2b');
                  }}
                  className="h-12 px-8 bg-[#E3A23F] text-[#331218] text-sm font-bold inline-flex items-center gap-2 hover:bg-[#C98A29] transition-colors whitespace-nowrap"
                >
                  <span>اطلب عرض سعر رسمي</span>
                  <ArrowLeft className="size-4" aria-hidden />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden border border-[#D9A79A]/35 bg-[#331218]/60 shadow-lg">
                <img
                  src={GLASS_EMBLEM_SRC}
                  alt="الرمز الزجاجي الرسمي لعلامة زوايا للأثاث"
                  loading="lazy"
                  className="w-full aspect-[2/1] object-cover"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: GraduationCap,
                title: 'المؤسسات والجمعيات والمدارس',
                desc: 'توريد كميات من كراسي المحاضرات، طاولات الطلاب، الكراسي الدراسية، دواليب اللوكر وتجهيز القاعات والمكتبات.',
                to: '/category/education',
              },
              {
                icon: UtensilsCrossed,
                title: 'الكافيهات والمطاعم والبارات',
                desc: 'جلسات كافيه، كراسي وطاولات مطاعم، كراسي وطاولات بار مرتفعة وجلسات خارجية مقاومة للاستخدام اليومي.',
                to: '/category/hospitality',
              },
              {
                icon: Building2,
                title: 'الشركات والمكاتب الإدارية',
                desc: 'مكاتب، كراسي دوارة وثابتة، دواليب ملفات، خزن مصفحة، محطات عمل وطاولات اجتماعات بهوية متكاملة.',
                to: '/category/office',
              },
            ].map(({ icon: Icon, title, desc, to }) => (
              <div key={title} className="bg-[#331218]/75 border border-[#D9A79A]/30 p-7 flex flex-col gap-4">
                <Icon className="size-7 text-[#E3A23F]" strokeWidth={1.75} aria-hidden />
                <h3 className="text-lg font-bold text-[#FBF5EE]">{title}</h3>
                <p className="text-sm text-[#E8DAD2] leading-7 flex-1">{desc}</p>
                <a
                  href={`#${to}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(to);
                  }}
                  className="text-sm font-bold text-[#E3A23F] hover:text-[#FBF5EE] inline-flex items-center gap-1.5 pt-2 transition-colors"
                >
                  <span>استعرض المنتجات</span>
                  <ArrowLeft className="size-3.5" aria-hidden />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Zawaya */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-20" aria-label="لماذا تختار زوايا">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#331218] mb-10">
          نوصّل ونركّب — لماذا زوايا؟
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: Truck,
              title: 'تغطية وتوصيل داخل المملكة',
              desc: 'توصيل مباشر من معرضنا في حي الخمرة بجدة إلى الرياض والشرقية وكافة مناطق المملكة برسوم ومدة واضحة قبل التأكيد.',
            },
            {
              icon: Wrench,
              title: 'تركيب احترافي وفواتير ضريبية',
              desc: 'خيار تركيب مباشر من فنيين متخصصين مع احتساب شفاف لضريبة القيمة المضافة السعودية 15%.',
            },
            {
              icon: BadgeCheck,
              title: 'أثاث جملة وقطاعي (B2B)',
              desc: 'شراء مباشر للأفراد أو طلب عروض أسعار مفصلة للكميات والمشاريع مع تتبع واضح لحالة كل طلب.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="border-t-2 border-[#6A2433] pt-6 flex flex-col gap-3">
              <Icon className="size-6 text-[#E3A23F]" strokeWidth={1.85} aria-hidden />
              <h3 className="text-lg font-bold text-[#331218]">{title}</h3>
              <p className="text-sm text-[#6C5357] leading-7">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Customer Reviews & Partners */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-20">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#331218] mb-8">آراء عملائنا</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.slice(0, 3).map((r, i) => (
            <figure
              key={r.id || i}
              className="bg-[#FFFFFF] border border-[#E6D6CE] p-6 flex flex-col gap-4"
            >
              <div
                className="flex items-center gap-0.5 text-[#E3A23F]"
                role="img"
                aria-label={`${r.rating} من 5 نجوم`}
              >
                {Array.from({ length: r.rating }, (_, idx) => (
                  <Star key={idx} className="size-4 fill-current" aria-hidden />
                ))}
              </div>
              <blockquote className="text-sm leading-7 text-[#331218] flex-1">
                "{r.comment}"
              </blockquote>
              <figcaption className="pt-3 border-t border-[#F3EAE2] text-xs text-[#6C5357]">
                <span className="block font-bold text-[#6A2433] text-sm">{r.name}</span>
                <span className="block mt-0.5">
                  {r.role} {r.city ? `· ${r.city}` : ''}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-16 pt-10 border-t border-[#E6D6CE]">
          <p className="text-xs font-semibold text-[#6C5357] mb-6 text-center">
            شركاؤنا وعملاؤنا من القطاعين التجاري والتعليمي
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 items-center text-center">
            {PARTNERS.map((partner) => (
              <div
                key={partner}
                className="py-3 px-2 text-xs sm:text-sm font-semibold text-[#6C5357] border border-[#E6D6CE] bg-[#FFFFFF]"
              >
                {partner}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
