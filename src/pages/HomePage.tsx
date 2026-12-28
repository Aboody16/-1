import {
  ArrowLeft,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Gift,
  Search,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { ProductCard } from '../components/ProductCard';
import { PARTNERS } from '../lib/seedData';
import { useStore } from '../lib/StoreContext';

type CollectionTab = 'best' | 'offers' | 'latest' | 'beauty';

export function HomePage() {
  const { categories, products, reviews, settings, navigate } = useStore();
  const [slide, setSlide] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [activeTab, setActiveTab] = useState<CollectionTab>('best');

  useEffect(() => {
    document.title = 'هاي ماكس | HIGH MAX — ملابس نسائية ورجالية وإكسسوارات وأدوات تجميل';
  }, []);

  const banners = settings.banners.length > 0 ? settings.banners : [];
  const banner = banners[slide % Math.max(1, banners.length)];

  const displayedProducts = useMemo(() => {
    switch (activeTab) {
      case 'offers':
        return products.filter((p) => p.compareAtPrice && p.compareAtPrice > p.price).slice(0, 6);
      case 'latest':
        return products.filter((p) => p.isNew).slice(0, 6);
      case 'beauty':
        return products.filter((p) => p.categoryId === 'beauty' || p.categoryId === 'accessories').slice(0, 6);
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
          className="relative bg-[#2A1F1D] text-[#FAF6F2] overflow-hidden"
        >
          <div className="relative h-[450px] sm:h-[510px] lg:h-[560px] w-full">
            <ImageWithFallback
              src={banner.imageUrl}
              alt={banner.title}
              loading="eager"
              fetchPriority="high"
              className="absolute inset-0 size-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#2A1F1D]/92 via-[#2A1F1D]/75 to-[#2A1F1D]/50 sm:via-[#2A1F1D]/62 sm:to-transparent" />

            <div className="relative z-10 mx-auto max-w-7xl h-full px-4 sm:px-6 pt-12 pb-12 sm:py-8 flex flex-col items-start justify-center gap-4 sm:gap-5">
              <p className="text-xs sm:text-sm font-bold text-[#E8B4BC] tracking-wide">
                هاي ماكس · HIGH MAX — ستايل يليق بك في كل يوم
              </p>
              <h1 className="max-w-2xl font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.24] text-[#FAF6F2]">
                {banner.title}
              </h1>
              <p className="max-w-lg text-sm sm:text-base leading-7 sm:leading-8 text-[#EDE3DB]">
                {banner.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={`#${banner.link}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(banner.link);
                  }}
                  className="h-11 sm:h-12 px-7 sm:px-8 bg-[#6E2C3E] text-[#FAF6F2] text-sm font-bold inline-flex items-center gap-2 hover:bg-[#4E1E2B] transition-colors whitespace-nowrap"
                >
                  <span>{banner.buttonText}</span>
                  <ArrowLeft className="size-4" aria-hidden />
                </a>
                <a
                  href="#/category/beauty"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/category/beauty');
                  }}
                  className="h-11 sm:h-12 px-5 sm:px-6 bg-[#2A1F1D]/50 border border-[#C89D5C]/70 text-[#FAF6F2] text-sm font-semibold inline-flex items-center hover:bg-[#2A1F1D]/80 transition-colors whitespace-nowrap"
                >
                  تسوّق أدوات التجميل
                </a>
              </div>
            </div>

            {banners.length > 1 && (
              <div className="absolute top-4 end-4 sm:top-auto sm:bottom-6 sm:end-8 z-10 flex items-center gap-2">
                <button
                  type="button"
                  aria-label="الشريحة السابقة"
                  onClick={() => setSlide((s) => (s + banners.length - 1) % banners.length)}
                  className="size-9 sm:size-10 bg-[#2A1F1D]/80 hover:bg-[#6E2C3E] text-[#FAF6F2] border border-[#C89D5C]/40 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="size-5" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="الشريحة التالية"
                  onClick={() => setSlide((s) => (s + 1) % banners.length)}
                  className="size-9 sm:size-10 bg-[#2A1F1D]/80 hover:bg-[#6E2C3E] text-[#FAF6F2] border border-[#C89D5C]/40 flex items-center justify-center transition-colors cursor-pointer"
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
          className="bg-[#FFFFFF] border border-[#E4D8CF] p-2 sm:p-2.5 flex items-center gap-2 shadow-sm max-w-3xl"
        >
          <Search className="size-5 text-[#6E2C3E] ms-2 shrink-0" aria-hidden />
          <label htmlFor="home-search" className="sr-only">
            ابحث في متجر هاي ماكس
          </label>
          <input
            id="home-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="ابحث عن ملابس، حقائب أو تجميل..."
            className="flex-1 min-w-0 h-10 bg-transparent text-xs sm:text-sm text-[#2A1F1D] placeholder:text-[#8C7B75] focus:outline-none"
          />
          <button
            type="submit"
            className="h-10 px-6 bg-[#2A1F1D] text-[#FAF6F2] text-sm font-semibold hover:bg-[#6E2C3E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            بحث
          </button>
        </form>
      </section>

      {/* Main 5 Categories — Balanced editorial showcase */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2A1F1D]">أقسام هاي ماكس</h2>
            <p className="text-sm text-[#5E4F4A] mt-1.5">
              تسوّق أحدث تشكيلات الأزياء النسائية والرجالية والأحذية والإكسسوارات وأدوات التجميل.
            </p>
          </div>
          <a
            href="#/products"
            onClick={(e) => {
              e.preventDefault();
              navigate('/products');
            }}
            className="text-sm font-bold text-[#6E2C3E] hover:text-[#2A1F1D] underline underline-offset-4 decoration-[#C89D5C] decoration-2 whitespace-nowrap"
          >
            عرض جميع المنتجات
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => {
            const pillarTheme =
              cat.slug === 'shoes'
                ? {
                    card: 'bg-[#2A1F1D] border-[#2A1F1D] text-[#FAF6F2]',
                    bar: 'bg-[#C89D5C]',
                    desc: 'text-[#DDD0C8]',
                    divider: 'border-[#473734]',
                    link: 'text-[#E8B4BC] hover:text-[#FAF6F2] decoration-[#C89D5C]',
                    more: 'text-[#C89D5C] hover:text-[#FAF6F2]',
                  }
                : cat.slug === 'beauty'
                  ? {
                      card: 'bg-[#E8B4BC]/30 border-[#E8B4BC]/70 text-[#2A1F1D]',
                      bar: 'bg-[#6E2C3E]',
                      desc: 'text-[#4F3B36]',
                      divider: 'border-[#E8B4BC]/60',
                      link: 'text-[#6E2C3E] hover:text-[#2A1F1D] decoration-[#6E2C3E]',
                      more: 'text-[#4F3B36] hover:text-[#2A1F1D]',
                    }
                  : cat.slug === 'accessories'
                    ? {
                        card: 'bg-[#F3E5D8]/75 border-[#E4D8CF] text-[#2A1F1D]',
                        bar: 'bg-[#C89D5C]',
                        desc: 'text-[#5E4F4A]',
                        divider: 'border-[#E4D8CF]',
                        link: 'text-[#6E2C3E] hover:text-[#2A1F1D] decoration-[#C89D5C]',
                        more: 'text-[#5E4F4A] hover:text-[#2A1F1D]',
                      }
                    : {
                        card: 'bg-[#FFFFFF] border-[#E4D8CF] text-[#2A1F1D]',
                        bar: 'bg-[#2A1F1D]',
                        desc: 'text-[#5E4F4A]',
                        divider: 'border-[#F3E5D8]',
                        link: 'text-[#6E2C3E] hover:text-[#2A1F1D] decoration-[#C89D5C]',
                        more: 'text-[#5E4F4A] hover:text-[#2A1F1D]',
                      };

            return (
              <article
                key={cat.id}
                className={`border flex flex-col overflow-hidden group ${pillarTheme.card}`}
              >
                <a
                  href={`#/category/${cat.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/category/${cat.slug}`);
                  }}
                  className="relative aspect-[4/3] bg-[#2A1F1D] block overflow-hidden"
                >
                  <ImageWithFallback
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2A1F1D]/88 via-[#2A1F1D]/15 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-[#FAF6F2]">
                    <span className={`block w-8 h-1 mb-2 ${pillarTheme.bar}`} aria-hidden />
                    <span className="block font-display text-lg font-extrabold leading-snug">
                      {cat.name}
                    </span>
                  </div>
                </a>
                <div className="p-4 flex flex-col gap-3 flex-1">
                  <p className={`text-xs leading-6 ${pillarTheme.desc}`}>{cat.description}</p>
                  <div
                    className={`flex flex-wrap gap-x-3 gap-y-1.5 pt-2 mt-auto border-t ${pillarTheme.divider}`}
                  >
                    {cat.subcategories.slice(0, 4).map((sub) => (
                      <a
                        key={sub}
                        href={`#/category/${cat.slug}?sub=${encodeURIComponent(sub)}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/category/${cat.slug}?sub=${encodeURIComponent(sub)}`);
                        }}
                        className={`text-xs font-semibold hover:underline underline-offset-4 ${pillarTheme.link}`}
                      >
                        {sub}
                      </a>
                    ))}
                    {cat.subcategories.length > 4 && (
                      <a
                        href={`#/category/${cat.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/category/${cat.slug}`);
                        }}
                        className={`text-xs font-medium ${pillarTheme.more}`}
                      >
                        + المزيد
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Curated Products with Interactive Tabs */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2A1F1D]">مختارات هاي ماكس</h2>
            <p className="text-sm text-[#5E4F4A] mt-1.5">
              قطع موسمية منتقاة بعناية لتمنحك إطلالة أنيقة ومتكاملة.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="تصنيف المنتجات المختارة"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F3E5D8] border border-[#E4D8CF]"
          >
            {[
              { id: 'best', label: 'الأكثر طلباً' },
              { id: 'offers', label: 'العروض' },
              { id: 'latest', label: 'وصل حديثاً' },
              { id: 'beauty', label: 'تجميل وإكسسوارات' },
            ].map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id as CollectionTab)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#2A1F1D] text-[#FAF6F2]'
                    : 'text-[#5E4F4A] hover:text-[#2A1F1D]'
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
            className="h-11 px-8 border border-[#2A1F1D] text-[#2A1F1D] text-sm font-bold inline-flex items-center gap-2 hover:bg-[#2A1F1D] hover:text-[#FAF6F2] transition-colors"
          >
            <span>استعرض المتجر كاملاً</span>
            <ArrowLeft className="size-4" aria-hidden />
          </a>
        </div>
      </section>

      {/* Beauty & Wholesale Editorial Band */}
      <section className="highmax-band text-[#FAF6F2] mt-20 py-16 scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-bold text-[#E8B4BC]">هاي ماكس · تفاصيلك تكمل معنا</p>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#FAF6F2] leading-snug">
                تألقي بأحدث الإطلالات ومستحضرات التجميل الأصلية
              </h2>
              <p className="text-sm sm:text-base text-[#E6D8CF] leading-8 max-w-2xl">
                نوفر لكِ أحدث خطوط الملابس النسائية والرجالية، الأحذية، الحقائب والمجوهرات، ومجموعات المكياج والعناية بالبشرة في {settings.city} مع الطلب السريع عبر الموقع أو واتساب ({settings.phone}).
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="#/category/women"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/category/women');
                  }}
                  className="h-12 px-8 bg-[#6E2C3E] text-[#FAF6F2] text-sm font-bold inline-flex items-center gap-2 hover:bg-[#83384C] transition-colors whitespace-nowrap"
                >
                  <span>الملابس النسائية</span>
                  <ArrowLeft className="size-4" aria-hidden />
                </a>
                <a
                  href="#/b2b"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/b2b');
                  }}
                  className="h-12 px-7 border border-[#C89D5C]/70 text-[#FAF6F2] text-sm font-semibold inline-flex items-center hover:bg-[#FAF6F2]/10 transition-colors whitespace-nowrap"
                >
                  طلبات الجملة والمناسبات
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              {[
                { icon: Sparkles, label: 'منتجات مختارة', desc: 'خامات فاخرة ومنتجات تجميل أصلية' },
                { icon: Gift, label: 'تغليف هدايا', desc: 'جاهز لتقديمه كهدية راقية' },
                { icon: Truck, label: 'توصيل سريع', desc: 'شحن آمن ومباشر لطلبك' },
                { icon: BadgeCheck, label: 'جودة مضمونة', desc: 'فحص دقيق قبل الشحن' },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="bg-[#FAF6F2]/5 border border-[#C89D5C]/25 p-5 space-y-2">
                  <Icon className="size-6 text-[#C89D5C]" strokeWidth={1.75} aria-hidden />
                  <h3 className="text-sm font-bold text-[#FAF6F2]">{label}</h3>
                  <p className="text-xs text-[#D6C5BC] leading-5">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews & Highlights */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-20">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2A1F1D] mb-8">آراء عملائنا</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.slice(0, 3).map((r, i) => (
            <figure
              key={r.id || i}
              className="bg-[#FFFFFF] border border-[#E4D8CF] p-6 flex flex-col gap-4"
            >
              <div
                className="flex items-center gap-0.5 text-[#C89D5C]"
                role="img"
                aria-label={`${r.rating} من 5 نجوم`}
              >
                {Array.from({ length: r.rating }, (_, idx) => (
                  <Star key={idx} className="size-4 fill-current" aria-hidden />
                ))}
              </div>
              <blockquote className="text-sm leading-7 text-[#2A1F1D] flex-1">
                "{r.comment}"
              </blockquote>
              <figcaption className="pt-3 border-t border-[#F3E5D8] text-xs text-[#5E4F4A]">
                <span className="block font-bold text-[#6E2C3E] text-sm">{r.name}</span>
                <span className="block mt-0.5">
                  {r.role} {r.city ? `· ${r.city}` : ''}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-16 pt-10 border-t border-[#E4D8CF]">
          <p className="text-xs font-semibold text-[#5E4F4A] mb-6 text-center">
            أقسام ومزايا متجر هاي ماكس
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 items-stretch text-center">
            {PARTNERS.map((item) => (
              <div
                key={item}
                className="h-full min-h-[52px] flex items-center justify-center py-3 px-2 text-xs sm:text-sm font-semibold text-[#5E4F4A] border border-[#E4D8CF] bg-[#FFFFFF] leading-5"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
