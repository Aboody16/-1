import { ShoppingBag } from 'lucide-react';
import { formatSAR, getDiscountPercent } from '../lib/pricing';
import { useStore } from '../lib/StoreContext';
import type { Product } from '../lib/types';
import { ImageWithFallback } from './ImageWithFallback';

export function ProductCard({ product }: { product: Product }) {
  const { categories, navigate, addToCart } = useStore();
  const discount = getDiscountPercent(product.price, product.compareAtPrice);
  const categoryName = categories.find((c) => c.id === product.categoryId)?.name || '';
  const defaultColor = product.colors[0]?.name || 'افتراضي';

  return (
    <article className="group bg-[#FFFFFF] border border-[#E4D8CF] flex flex-col transition-colors hover:border-[#6E2C3E]">
      <a
        href={`#/product/${product.slug}`}
        onClick={(e) => {
          e.preventDefault();
          navigate(`/product/${product.slug}`);
        }}
        className="relative aspect-[4/3] overflow-hidden bg-[#F3E5D8] block"
      >
        <ImageWithFallback
          src={product.images[0]}
          alt={product.name}
          objectPosition={product.imagePosition}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {discount > 0 && (
          <span className="absolute top-3 end-3 bg-[#6E2C3E] text-[#FAF6F2] text-xs font-bold px-2.5 py-1 tabular-nums">
            خصم {discount}%
          </span>
        )}
      </a>

      <div className="p-4 flex flex-col flex-1 gap-2.5">
        <div className="flex items-center gap-2 text-xs text-[#5E4F4A]">
          <span>{categoryName}</span>
          <span aria-hidden>·</span>
          <span className="tabular-nums">{product.sku}</span>
        </div>

        <a
          href={`#/product/${product.slug}`}
          onClick={(e) => {
            e.preventDefault();
            navigate(`/product/${product.slug}`);
          }}
          className="text-base font-bold text-[#2A1F1D] leading-snug hover:text-[#6E2C3E] transition-colors line-clamp-2"
        >
          {product.name}
        </a>

        <div className="mt-auto pt-3 border-t border-[#F3E5D8] flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-base font-extrabold text-[#2A1F1D] tabular-nums">
              {formatSAR(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-[#8C7B75] line-through tabular-nums">
                {formatSAR(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock <= 0}
            aria-label={`إضافة ${product.name} إلى السلة`}
            onClick={() =>
              addToCart({
                productId: product.id,
                slug: product.slug,
                sku: product.sku,
                name: product.name,
                price: product.price,
                image: product.images[0] || '',
                color: defaultColor,
                qty: 1,
                installationAvailable: product.installationAvailable,
                installationFee: product.installationFee,
              })
            }
            className="h-9 px-3.5 bg-[#2A1F1D] text-[#FAF6F2] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#6E2C3E] transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="size-3.5 text-[#C89D5C]" aria-hidden />
            <span>{product.stock > 0 ? 'أضف' : 'نفذت'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
