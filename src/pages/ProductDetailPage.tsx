import {
  Check,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { ProductCard } from '../components/ProductCard';
import { buildWhatsAppLink, formatSAR, getDiscountPercent } from '../lib/pricing';
import { useStore } from '../lib/StoreContext';

export function ProductDetailPage({ slug }: { slug: string }) {
  const { products, categories, settings, addToCart, navigate, showToast } = useStore();
  const product = products.find((p) => p.slug === slug);
  const [selectedImage, setSelectedImage] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setSelectedImage(0);
    setQty(1);
    if (product) {
      setSelectedColor(product.colors[0]?.name || 'الافتراضي');
      document.title = product.seoTitle || `${product.name} | زوايا للأثاث`;
    }
  }, [slug, product]);

  if (!product) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-24 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#331218]">المنتج غير موجود</h1>
        <p className="text-sm text-[#6C5357]">ربما تم حذف هذا المنتج أو تحديث رابطه.</p>
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="h-11 px-6 bg-[#331218] text-white text-sm font-medium hover:bg-[#6A2433] transition-colors cursor-pointer"
        >
          العودة إلى المتجر
        </button>
      </main>
    );
  }

  const category = categories.find((c) => c.id === product.categoryId);
  const discount = getDiscountPercent(product.price, product.compareAtPrice);
  const images = product.images.length > 0 ? product.images : [''];
  const related = products
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
    .slice(0, 3);

  const handleAdd = (goCheckout = false) => {
    addToCart(
      {
        productId: product.id,
        slug: product.slug,
        sku: product.sku,
        name: product.name,
        price: product.price,
        image: images[0],
        color: selectedColor || product.colors[0]?.name || 'الافتراضي',
        qty,
        installationAvailable: product.installationAvailable,
        installationFee: product.installationFee,
      },
      !goCheckout
    );
    if (goCheckout) navigate('/checkout');
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('تم نسخ رابط المنتج للمشاركة');
    } catch {
      showToast('انسخ الرابط من شريط العنوان للمشاركة');
    }
  };

  const whatsappUrl = buildWhatsAppLink(
    settings.whatsapp,
    `مرحباً زوايا للأثاث، أرغب بالاستفسار عن المنتج:\n- الاسم: ${product.name}\n- رقم الموديل: ${product.sku}\n- اللون: ${selectedColor}\n- الكمية: ${qty}`
  );

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-8 pb-16">
      <nav aria-label="مسار التنقل" className="text-xs text-[#6C5357] mb-8 flex flex-wrap items-center gap-1.5">
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="hover:text-[#331218]"
        >
          الرئيسية
        </a>
        <span>/</span>
        {category && (
          <>
            <a
              href={`#/category/${category.slug}`}
              onClick={(e) => {
                e.preventDefault();
                navigate(`/category/${category.slug}`);
              }}
              className="hover:text-[#331218]"
            >
              {category.name}
            </a>
            <span>/</span>
          </>
        )}
        <span className="text-[#331218]">{product.name}</span>
      </nav>

      {/* Main Split Gallery + Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[4/3] bg-[#F3EAE2] border border-[#E6D6CE] overflow-hidden group">
            <ImageWithFallback
              src={images[selectedImage] || images[0]}
              alt={product.name}
              objectPosition={product.imagePosition}
              loading="eager"
              className="size-full object-cover"
            />
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="تكبير صورة المنتج"
              className="absolute bottom-4 start-4 h-10 px-3.5 bg-[#FFFFFF]/95 border border-[#E6D6CE] text-[#331218] text-xs font-medium flex items-center gap-1.5 hover:bg-[#331218] hover:text-white transition-colors cursor-pointer"
            >
              <Maximize2 className="size-3.5" aria-hidden />
              <span>تكبير</span>
            </button>
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  aria-label={`عرض الصورة ${idx + 1}`}
                  className={`aspect-[4/3] bg-[#F3EAE2] overflow-hidden border transition-colors cursor-pointer ${
                    selectedImage === idx
                      ? 'border-[#6A2433] ring-1 ring-[#6A2433]'
                      : 'border-[#E6D6CE] hover:border-[#331218]'
                  }`}
                >
                  <ImageWithFallback
                    src={img}
                    alt={`${product.name} ${idx + 1}`}
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E6D6CE] p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
          <div className="space-y-2 border-b border-[#F3EAE2] pb-5">
            <div className="flex items-center justify-between gap-3 text-xs text-[#6C5357]">
              <span>
                {product.subcategory || category?.name} · <span className="tabular-nums">{product.sku}</span>
              </span>
              <button
                type="button"
                onClick={handleShare}
                aria-label="مشاركة رابط المنتج"
                className="inline-flex items-center gap-1 hover:text-[#331218] cursor-pointer"
              >
                <Share2 className="size-3.5" aria-hidden />
                <span>مشاركة</span>
              </button>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#331218] leading-snug">
              {product.name}
            </h1>
            <div className="flex items-baseline gap-3 pt-2">
              <span className="text-2xl font-bold text-[#331218] tabular-nums">
                {formatSAR(product.price)}
              </span>
              {discount > 0 && product.compareAtPrice && (
                <>
                  <span className="text-base text-[#8A7074] line-through tabular-nums">
                    {formatSAR(product.compareAtPrice)}
                  </span>
                  <span className="text-xs font-semibold text-[#6A2433] tabular-nums">
                    وفّر {discount}%
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-[#6C5357]">
              السعر غير شامل ضريبة القيمة المضافة ({Math.round(settings.vatRate * 100)}%) · الكمية المتوفرة:{' '}
              <strong className="text-[#331218] tabular-nums">{product.stock}</strong>
            </p>
          </div>

          <p className="text-sm text-[#6C5357] leading-7">{product.description}</p>

          {/* Colors */}
          {product.colors.length > 0 && (
            <div className="space-y-2.5">
              <span className="text-xs font-semibold text-[#331218] block">
                اللون المختار: <span className="font-normal text-[#6C5357]">{selectedColor}</span>
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {product.colors.map((c) => {
                  const active = selectedColor === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      className={`h-9 px-3 border flex items-center gap-2 text-xs transition-colors cursor-pointer ${
                        active
                          ? 'border-[#331218] bg-[#FBF5EE] text-[#331218] font-medium'
                          : 'border-[#E6D6CE] text-[#6C5357] hover:border-[#331218]'
                      }`}
                    >
                      <span
                        className="size-3.5 border border-black/15 shrink-0"
                        style={{ backgroundColor: c.hex }}
                        aria-hidden
                      />
                      <span>{c.name}</span>
                      {active && <Check className="size-3 text-[#6A2433]" aria-hidden />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Qty & CTAs */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-[#E6D6CE] h-12">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="تقليل الكمية"
                  className="w-11 h-full flex items-center justify-center hover:bg-[#F3EAE2] cursor-pointer"
                >
                  <Minus className="size-4" aria-hidden />
                </button>
                <span className="w-12 text-center text-sm font-semibold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
                  aria-label="زيادة الكمية"
                  className="w-11 h-full flex items-center justify-center hover:bg-[#F3EAE2] cursor-pointer"
                >
                  <Plus className="size-4" aria-hidden />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => handleAdd(false)}
                className="flex-1 h-12 bg-[#6A2433] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#331218] transition-colors cursor-pointer disabled:opacity-40"
              >
                <ShoppingBag className="size-4" aria-hidden />
                <span>{product.stock > 0 ? 'أضف إلى السلة' : 'غير متوفر حالياً'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => handleAdd(true)}
                className="h-11 bg-[#331218] text-white text-sm font-medium hover:bg-[#4A1822] transition-colors cursor-pointer disabled:opacity-40"
              >
                الشراء الآن
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 border border-[#331218] text-[#331218] text-sm font-medium flex items-center justify-center gap-1.5 hover:bg-[#F3EAE2] transition-colors"
              >
                <MessageCircle className="size-4" aria-hidden />
                <span>واتساب</span>
              </a>
            </div>
          </div>

          {/* Delivery & Installation */}
          <div className="pt-5 border-t border-[#F3EAE2] space-y-2.5 text-xs text-[#6C5357]">
            <div className="flex items-start gap-2.5">
              <Truck className="size-4 text-[#6A2433] mt-0.5 shrink-0" aria-hidden />
              <span>مدة التوصيل المتوقعة: {product.deliveryDays}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <Wrench className="size-4 text-[#6A2433] mt-0.5 shrink-0" aria-hidden />
              <span>
                {product.installationAvailable
                  ? `خدمة التركيب الاحترافي متاحة (${formatSAR(product.installationFee)} للوحدة قبل الضريبة حسب المنطقة)`
                  : 'يُسلّم المنتج جاهزاً للاستخدام أو بتركيب مبسط'}
              </span>
            </div>
            {product.b2bEligible && (
              <div className="pt-2">
                <a
                  href="#/b2b"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/b2b');
                  }}
                  className="text-xs font-semibold text-[#6A2433] underline underline-offset-4"
                >
                  متاح للتوريد بالجملة والمشاريع (الحد الأدنى للجملة: {product.minWholesaleQty || 5} قطع) — اطلب عرض سعر
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Specs & Dimensions Table */}
      <section className="mt-16 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[#FFFFFF] border border-[#E6D6CE] p-6 sm:p-8">
          <h2 className="text-lg font-bold text-[#331218] mb-5">الأبعاد والخامات</h2>
          <dl className="divide-y divide-[#F3EAE2] text-sm">
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#6C5357]">الطول</dt>
              <dd className="font-medium text-[#331218] tabular-nums">
                {product.dimensions.lengthCm} سم
              </dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#6C5357]">العرض / العمق</dt>
              <dd className="font-medium text-[#331218] tabular-nums">
                {product.dimensions.widthCm} سم
              </dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#6C5357]">الارتفاع</dt>
              <dd className="font-medium text-[#331218] tabular-nums">
                {product.dimensions.heightCm} سم
              </dd>
            </div>
            {product.dimensions.weightKg && (
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#6C5357]">الوزن التقريبي</dt>
                <dd className="font-medium text-[#331218] tabular-nums">
                  {product.dimensions.weightKg} كجم
                </dd>
              </div>
            )}
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#6C5357] shrink-0">الخامات</dt>
              <dd className="font-medium text-[#331218] text-left">{product.materials}</dd>
            </div>
          </dl>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E6D6CE] p-6 sm:p-8">
          <h2 className="text-lg font-bold text-[#331218] mb-5">المواصفات الفنية</h2>
          <dl className="divide-y divide-[#F3EAE2] text-sm">
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#6C5357]">رقم الموديل</dt>
              <dd className="font-medium text-[#331218] tabular-nums">{product.sku}</dd>
            </div>
            {product.specs.map((spec) => (
              <div key={spec.label} className="py-3 flex justify-between gap-4">
                <dt className="text-[#6C5357] shrink-0">{spec.label}</dt>
                <dd className="font-medium text-[#331218] text-left">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="text-2xl font-bold text-[#331218] mb-6">منتجات مشابهة</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Zoom Modal */}
      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="عرض مكبر للصورة"
          className="fixed inset-0 z-50 bg-[#331218]/92 flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            aria-label="إغلاق التكبير"
            onClick={() => setZoomOpen(false)}
            className="absolute top-5 end-5 size-11 bg-white/10 text-white hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="size-6" aria-hidden />
          </button>
          <img
            src={images[selectedImage] || images[0]}
            alt={product.name}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] object-contain"
          />
        </div>
      )}
    </main>
  );
}
