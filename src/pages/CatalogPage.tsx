import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { filterProducts } from '../lib/pricing';
import { useStore } from '../lib/StoreContext';

export function CatalogPage({ categorySlug }: { categorySlug?: string }) {
  const { categories, products, route, navigate } = useStore();
  const initialQuery = route.query.get('q') || '';
  const initialOffers = route.query.get('offers') === '1';
  const initialSub = route.query.get('sub') || 'all';

  const [search, setSearch] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(categorySlug || 'all');
  const [selectedSubcategory, setSelectedSubcategory] = useState(initialSub);
  const [onlyOffers, setOnlyOffers] = useState(initialOffers);
  const [onlyB2B, setOnlyB2B] = useState(false);
  const [sort, setSort] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest'>('featured');

  useEffect(() => {
    setSelectedCategory(categorySlug || 'all');
    setSelectedSubcategory(route.query.get('sub') || 'all');
  }, [categorySlug, route.query]);

  useEffect(() => {
    setSearch(route.query.get('q') || '');
    setOnlyOffers(route.query.get('offers') === '1');
  }, [route.query]);

  const currentCat = categories.find(
    (c) => c.slug === selectedCategory || c.id === selectedCategory
  );

  useEffect(() => {
    document.title = currentCat
      ? `${currentCat.name} | هاي ماكس`
      : 'المتجر الكامل | هاي ماكس';
  }, [currentCat]);

  const filtered = useMemo(
    () =>
      filterProducts(products, {
        query: search,
        categoryId: currentCat ? currentCat.id : 'all',
        subcategory: selectedSubcategory,
        onlyOffers,
        onlyB2B,
        sort,
      }),
    [products, search, currentCat, selectedSubcategory, onlyOffers, onlyB2B, sort]
  );

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('all');
    setSelectedSubcategory('all');
    setOnlyOffers(false);
    setOnlyB2B(false);
    setSort('featured');
    navigate('/products');
  };

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-10 pb-12">
      <div className="border-b border-[#E4D8CF] pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#5E4F4A] mb-2">
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="hover:text-[#2A1F1D]"
            >
              الرئيسية
            </a>{' '}
            / <span>{currentCat ? currentCat.name : 'جميع المنتجات'}</span>
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#2A1F1D]">
            {currentCat ? currentCat.name : onlyOffers ? 'العروض والتخفيضات' : 'جميع منتجات هاي ماكس'}
          </h1>
          <p className="text-sm text-[#5E4F4A] mt-1.5 max-w-2xl">
            {currentCat
              ? currentCat.description
              : 'تصفّح تشكيلات الملابس النسائية والرجالية والأحذية والإكسسوارات وأدوات التجميل.'}
          </p>
        </div>

        <p className="text-sm text-[#5E4F4A] tabular-nums shrink-0">
          عرض <strong className="text-[#2A1F1D]">{filtered.length}</strong> منتج
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('all');
            setSelectedSubcategory('all');
            navigate('/products');
          }}
          className={`px-4 py-2 text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-[#6E2C3E] text-[#FAF6F2] border-[#6E2C3E]'
              : 'bg-[#FFFFFF] text-[#5E4F4A] border-[#E4D8CF] hover:border-[#6E2C3E] hover:text-[#2A1F1D]'
          }`}
        >
          الكل
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setSelectedCategory(cat.slug);
              setSelectedSubcategory('all');
              navigate(`/category/${cat.slug}`);
            }}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
              currentCat?.id === cat.id
                ? 'bg-[#6E2C3E] text-[#FAF6F2] border-[#6E2C3E]'
                : 'bg-[#FFFFFF] text-[#5E4F4A] border-[#E4D8CF] hover:border-[#6E2C3E] hover:text-[#2A1F1D]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Visible Subcategory Filter Strip */}
      {currentCat && currentCat.subcategories.length > 0 && (
        <div
          aria-label={`الأقسام الفرعية لقسم ${currentCat.name}`}
          className="bg-[#F3E5D8] border border-[#E4D8CF] p-3 mb-6 flex flex-wrap items-center gap-2"
        >
          <span className="text-xs font-bold text-[#2A1F1D] px-1">الأقسام الفرعية:</span>
          <button
            type="button"
            onClick={() => {
              setSelectedSubcategory('all');
              navigate(`/category/${currentCat.slug}`);
            }}
            className={`px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
              selectedSubcategory === 'all'
                ? 'bg-[#2A1F1D] text-[#FAF6F2] border-[#2A1F1D]'
                : 'bg-[#FFFFFF] text-[#5E4F4A] border-[#E4D8CF] hover:border-[#6E2C3E] hover:text-[#2A1F1D]'
            }`}
          >
            الكل
          </button>
          {currentCat.subcategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => {
                setSelectedSubcategory(sub);
                navigate(`/category/${currentCat.slug}?sub=${encodeURIComponent(sub)}`);
              }}
              className={`px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                selectedSubcategory === sub
                  ? 'bg-[#2A1F1D] text-[#FAF6F2] border-[#2A1F1D]'
                  : 'bg-[#FFFFFF] text-[#5E4F4A] border-[#E4D8CF] hover:border-[#6E2C3E] hover:text-[#2A1F1D]'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-[#FFFFFF] border border-[#E4D8CF] p-4 mb-8 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="size-4 text-[#5E4F4A] absolute top-1/2 -translate-y-1/2 start-3" aria-hidden />
            <label htmlFor="catalog-search" className="sr-only">
              ابحث بالاسم أو رقم الموديل أو الخامة
            </label>
            <input
              id="catalog-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث بالاسم أو الموديل أو الخامة..."
              className="w-full h-10 ps-9 pe-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm text-[#2A1F1D]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#2A1F1D] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyOffers}
              onChange={(e) => setOnlyOffers(e.target.checked)}
              className="accent-[#6E2C3E] size-4"
            />
            <span>العروض فقط</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#2A1F1D] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyB2B}
              onChange={(e) => setOnlyB2B(e.target.checked)}
              className="accent-[#6E2C3E] size-4"
            />
            <span>متاح للجملة</span>
          </label>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="size-4 text-[#5E4F4A]" aria-hidden />
            <select
              aria-label="ترتيب المنتجات"
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="h-10 px-3 bg-[#FAF6F2] border border-[#E4D8CF] text-sm text-[#2A1F1D]"
            >
              <option value="featured">المميزة</option>
              <option value="newest">الأحدث</option>
              <option value="price-asc">السعر: من الأقل للأعلى</option>
              <option value="price-desc">السعر: من الأعلى للأقل</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid or Empty */}
      {filtered.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E4D8CF] p-12 text-center space-y-4">
          <p className="text-lg font-semibold text-[#2A1F1D]">لم يتم العثور على منتجات مطابقة</p>
          <p className="text-sm text-[#5E4F4A]">جرّب تغيير كلمات البحث أو إزالة بعض المرشحات.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="h-10 px-6 bg-[#2A1F1D] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#6E2C3E] transition-colors cursor-pointer"
          >
            <X className="size-4" aria-hidden />
            <span>إعادة ضبط البحث</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}
