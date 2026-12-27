import { X } from 'lucide-react';
import { useState } from 'react';
import { IMG_OFFICE } from '../lib/seedData';
import type { Category, Product } from '../lib/types';

interface Props {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSave: (product: Product) => Promise<void>;
}

export function AdminProductModal({ product, categories, onClose, onSave }: Props) {
  const isNew = !product;
  const [name, setName] = useState(product?.name || '');
  const [nameEn, setNameEn] = useState(product?.nameEn || '');
  const [sku, setSku] = useState(product?.sku || `ZW-${Math.floor(100 + Math.random() * 899)}`);
  const [categoryId, setCategoryId] = useState(product?.categoryId || categories[0]?.id || 'office');
  const [subcategory, setSubcategory] = useState(product?.subcategory || '');
  const [price, setPrice] = useState(String(product?.price ?? 1200));
  const [compareAtPrice, setCompareAtPrice] = useState(
    product?.compareAtPrice ? String(product.compareAtPrice) : ''
  );
  const [stock, setStock] = useState(String(product?.stock ?? 10));
  const [description, setDescription] = useState(product?.description || '');
  const [materials, setMaterials] = useState(product?.materials || '');
  const [deliveryDays, setDeliveryDays] = useState(product?.deliveryDays || '3 - 5 أيام عمل');
  const [installationAvailable, setInstallationAvailable] = useState(
    product?.installationAvailable ?? true
  );
  const [installationFee, setInstallationFee] = useState(String(product?.installationFee ?? 100));
  const [lengthCm, setLengthCm] = useState(String(product?.dimensions?.lengthCm ?? 120));
  const [widthCm, setWidthCm] = useState(String(product?.dimensions?.widthCm ?? 60));
  const [heightCm, setHeightCm] = useState(String(product?.dimensions?.heightCm ?? 75));
  const [imageUrl, setImageUrl] = useState(product?.images?.[0] || IMG_OFFICE);
  const [colorName, setColorName] = useState(product?.colors?.[0]?.name || 'جوزي طبيعي');
  const [colorHex, setColorHex] = useState(product?.colors?.[0]?.hex || '#6E4C30');
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [bestSeller, setBestSeller] = useState(product?.bestSeller ?? false);
  const [isNewFlag, setIsNewFlag] = useState(product?.isNew ?? true);
  const [b2bEligible, setB2bEligible] = useState(product?.b2bEligible ?? true);
  const [saving, setSaving] = useState(false);

  const selectedCat = categories.find((c) => c.id === categoryId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !sku.trim()) return;
    setSaving(true);
    try {
      const slugBase =
        product?.slug ||
        (nameEn || sku)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') ||
        `item-${Date.now()}`;
      const id = product?.id || `${slugBase}-${Date.now().toString().slice(-4)}`.slice(0, 60);

      await onSave({
        id,
        slug: product?.slug || id,
        sku: sku.trim().toUpperCase(),
        name: name.trim(),
        nameEn: nameEn.trim(),
        categoryId,
        subcategory: subcategory || selectedCat?.subcategories?.[0] || '',
        price: Math.max(0, Number(price) || 0),
        compareAtPrice: compareAtPrice ? Math.max(0, Number(compareAtPrice)) : null,
        stock: Math.max(0, Math.floor(Number(stock) || 0)),
        description: description.trim() || name.trim(),
        materials: materials.trim() || 'خشب طبيعي ومعادن مطلية',
        deliveryDays: deliveryDays.trim() || '3 - 5 أيام عمل',
        installationAvailable,
        installationFee: Math.max(0, Number(installationFee) || 0),
        featured,
        bestSeller,
        isNew: isNewFlag,
        b2bEligible,
        minWholesaleQty: product?.minWholesaleQty || 5,
        images: [imageUrl.trim() || IMG_OFFICE, ...(product?.images?.slice(1) || [])],
        colors:
          product?.colors && product.colors.length > 0
            ? [{ name: colorName.trim(), hex: colorHex }, ...product.colors.slice(1)]
            : [{ name: colorName.trim(), hex: colorHex }],
        dimensions: {
          lengthCm: Math.max(1, Number(lengthCm) || 100),
          widthCm: Math.max(1, Number(widthCm) || 60),
          heightCm: Math.max(1, Number(heightCm) || 75),
          weightKg: product?.dimensions?.weightKg,
        },
        specs: product?.specs || [{ label: 'الضمان', value: '3 سنوات ضد عيوب التصنيع' }],
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? 'إضافة منتج جديد' : 'تعديل منتج'}
      className="fixed inset-0 z-50 bg-[#331218]/60 flex items-center justify-center p-4"
    >
      <div className="bg-[#FFFFFF] border border-[#E6D6CE] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6D6CE] sticky top-0 bg-[#FFFFFF]">
          <h2 className="text-lg font-bold text-[#331218]">
            {isNew ? 'إضافة منتج جديد' : `تعديل: ${product.name}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="p-1.5 text-[#6C5357] hover:text-[#331218] cursor-pointer"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">اسم المنتج (عربي) *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">الاسم بالإنجليزية</label>
              <input
                dir="ltr"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="w-full h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-right"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">رقم الموديل (SKU) *</label>
              <input
                required
                dir="ltr"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-right uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">القسم الرئيسي</label>
              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setSubcategory('');
                }}
                className="w-full h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">القسم الفرعي</label>
              <select
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                className="w-full h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE]"
              >
                <option value="">— اختر —</option>
                {(selectedCat?.subcategories || []).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">المخزون المتوفر *</label>
              <input
                type="number"
                min={0}
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">السعر (ر.س قبل الضريبة) *</label>
              <input
                type="number"
                min={0}
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">السعر قبل الخصم (اختياري)</label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                className="w-full h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE] tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">الوصف *</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 bg-[#FBF5EE] border border-[#E6D6CE]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">الخامات</label>
              <input
                value={materials}
                onChange={(e) => setMaterials(e.target.value)}
                className="w-full h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">مدة التوصيل</label>
              <input
                value={deliveryDays}
                onChange={(e) => setDeliveryDays(e.target.value)}
                className="w-full h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">الطول (سم)</label>
              <input
                type="number"
                value={lengthCm}
                onChange={(e) => setLengthCm(e.target.value)}
                className="w-full h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">العرض (سم)</label>
              <input
                type="number"
                value={widthCm}
                onChange={(e) => setWidthCm(e.target.value)}
                className="w-full h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">الارتفاع (سم)</label>
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="w-full h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">رابط الصورة الرئيسية</label>
              <input
                dir="ltr"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE] text-right text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">رسوم التركيب (ر.س)</label>
              <input
                type="number"
                min={0}
                value={installationFee}
                onChange={(e) => setInstallationFee(e.target.value)}
                className="w-full h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">اللون الأساسي</label>
              <input
                value={colorName}
                onChange={(e) => setColorName(e.target.value)}
                className="w-full h-10 px-3 bg-[#FBF5EE] border border-[#E6D6CE]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">كود اللون (Hex)</label>
              <input
                type="color"
                value={colorHex}
                onChange={(e) => setColorHex(e.target.value)}
                className="w-full h-10 p-1 bg-[#FBF5EE] border border-[#E6D6CE]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-2 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={installationAvailable}
                onChange={(e) => setInstallationAvailable(e.target.checked)}
                className="accent-[#6A2433]"
              />
              <span>تركيب متاح</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="accent-[#6A2433]"
              />
              <span>منتج مميز</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={bestSeller}
                onChange={(e) => setBestSeller(e.target.checked)}
                className="accent-[#6A2433]"
              />
              <span>الأكثر مبيعاً</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isNewFlag}
                onChange={(e) => setIsNewFlag(e.target.checked)}
                className="accent-[#6A2433]"
              />
              <span>وصل حديثاً</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={b2bEligible}
                onChange={(e) => setB2bEligible(e.target.checked)}
                className="accent-[#6A2433]"
              />
              <span>مؤهل للجملة/B2B</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[#E6D6CE]">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 border border-[#E6D6CE] text-[#331218] hover:bg-[#F3EAE2] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 px-6 bg-[#6A2433] text-white font-semibold hover:bg-[#331218] cursor-pointer disabled:opacity-50"
            >
              {saving ? 'جاري الحفظ...' : 'حفظ المنتج'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
