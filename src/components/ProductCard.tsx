import { Plus } from 'lucide-react';
import { formatSAR, getDiscountPercent } from '../lib/pricing';
import { useStore } from '../lib/StoreContext';
import type { Product } from '../lib/types';
import { ImageWithFallback } from './ImageWithFallback';

export function ProductCard({ product }: { product: Product }) {
  const { navigate, addToCart, categories } = useStore();
  const category = categories.find((c) => c.id === product.categoryId);
  const discount = getDiscountPercent(product.price, product.compareAtPrice);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({
      productId: product.id,
      slug: product.slug,
      sku: product.sku,
      name: product.name,
      price: product.price,
      image: product.images[0] || '',
      color: product.colors[0]?.name || 'الافتراضي',
      qty: 1,
      installationAvailable: product.installationAvailable,
      installationFee: product.installationFee,
    });
  };

  return (
    <article className="group flex flex-col bg-[#FFFFFF] border border-[#E6D6CE] hover:border-[#6A2433]/50 transition-all duration-200 hover:-translate-y-0.5">
      <a
        href={`#/product/${product.slug}`}
        onClick={(e) => {
          e.preventDefault();
          navigate(`/product/${product.slug}`);
        }}
        className="block relative aspect-[4/3] overflow-hidden bg-[#F3EAE2]"
      >
        <ImageWithFallback
          src={product.images[0] || ''}
          alt={product.name}
          objectPosition={product.imagePosition}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {discount > 0 && (
          <span className="absolute top-3 start-3 bg-[#E3A23F] text-[#331218] text-xs font-bold px-2.5 py-1 tabular-nums">
            خصم {discount}%
          </span>
        )}
      </a>

      <div className="flex flex-col flex-1 p-5 gap-2">
        <div className="flex items-center gap-2 text-xs text-[#6C5357] truncate">
          <span className="truncate">{category?.name || 'أثاث'}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums shrink-0">{product.sku}</span>
        </div>

        <a
          href={`#/product/${product.slug}`}
          onClick={(e) => {
            e.preventDefault();
            navigate(`/product/${product.slug}`);
          }}
          className="text-base font-bold text-[#331218] leading-snug line-clamp-2 hover:text-[#6A2433] transition-colors min-h-[2.75rem]"
        >
          {product.name}
        </a>

        <div className="mt-auto pt-3 flex items-center justify-between gap-3 border-t border-[#F3EAE2]">
          <div className="flex flex-col">
            <span className="text-base font-extrabold text-[#6A2433] tabular-nums">
              {formatSAR(product.price)}
            </span>
            {discount > 0 && product.compareAtPrice && (
              <span className="text-xs text-[#8A7074] line-through tabular-nums">
                {formatSAR(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={product.stock <= 0}
            aria-label={`إضافة ${product.name} إلى السلة`}
            className="h-9 px-3.5 border border-[#6A2433] text-[#6A2433] text-xs font-bold flex items-center gap-1.5 hover:bg-[#6A2433] hover:text-[#FBF5EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus className="size-3.5" aria-hidden />
            <span>{product.stock > 0 ? 'أضف' : 'نفد'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
