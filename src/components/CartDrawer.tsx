import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { calculateOrderTotals, formatSAR } from '../lib/pricing';
import { useStore } from '../lib/StoreContext';
import { ImageWithFallback } from './ImageWithFallback';

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    settings,
    navigate,
  } = useStore();

  if (!cartOpen) return null;

  const totals = calculateOrderTotals({
    items: cart,
    shippingZone: null,
    needsInstallation: false,
    coupon: null,
    vatRate: settings.vatRate,
    freeShippingThreshold: settings.freeShippingThreshold,
  });

  const remainingForFree = Math.max(0, settings.freeShippingThreshold - totals.subtotal);

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="سلة المشتريات">
      <div
        className="absolute inset-0 bg-[#331218]/55 backdrop-blur-[1px]"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#FFFFFF] h-full flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E6D6CE]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="size-5 text-[#6A2433]" aria-hidden />
            <h2 className="text-lg font-bold text-[#331218]">سلة المشتريات</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="إغلاق السلة"
            className="p-2 text-[#6C5357] hover:text-[#6A2433] transition-colors cursor-pointer"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
            <ShoppingBag className="size-12 text-[#D9A79A]" strokeWidth={1.35} aria-hidden />
            <p className="text-base font-bold text-[#331218]">سلة المشتريات فارغة</p>
            <p className="text-sm text-[#6C5357]">تصفّح تشكيلة الأثاث المكتبي والمنزلي والمشاريع.</p>
            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                navigate('/products');
              }}
              className="mt-2 px-6 py-2.5 bg-[#6A2433] text-[#FBF5EE] text-sm font-semibold hover:bg-[#331218] transition-colors cursor-pointer"
            >
              تصفّح المنتجات
            </button>
          </div>
        ) : (
          <>
            {settings.freeShippingThreshold > 0 && (
              <div className="px-6 py-3 bg-[#F3EAE2] text-xs text-[#331218] border-b border-[#E6D6CE]">
                {remainingForFree === 0 ? (
                  <p className="font-bold text-[#6A2433]">
                    طلبك مؤهل للشحن المجاني داخل المملكة
                  </p>
                ) : (
                  <p className="tabular-nums">
                    أضف منتجات بقيمة <strong>{formatSAR(remainingForFree)}</strong> للحصول على شحن مجاني
                  </p>
                )}
              </div>
            )}

            <ul className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#F3EAE2]">
              {cart.map((item) => (
                <li key={`${item.productId}-${item.color}`} className="py-4 flex gap-4">
                  <div className="size-20 shrink-0 bg-[#F3EAE2] overflow-hidden">
                    <ImageWithFallback
                      src={item.image}
                      alt={item.name}
                      className="size-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <a
                      href={`#/product/${item.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/product/${item.slug}`);
                      }}
                      className="text-sm font-bold text-[#331218] line-clamp-1 hover:text-[#6A2433]"
                    >
                      {item.name}
                    </a>
                    <p className="text-xs text-[#6C5357] mt-0.5">
                      اللون: {item.color} · {item.sku}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center border border-[#E6D6CE]">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, item.color, item.qty - 1)}
                          aria-label={`تقليل كمية ${item.name}`}
                          className="h-8 w-8 flex items-center justify-center hover:bg-[#F3EAE2] cursor-pointer"
                        >
                          <Minus className="size-3.5" aria-hidden />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, item.color, item.qty + 1)}
                          aria-label={`زيادة كمية ${item.name}`}
                          className="h-8 w-8 flex items-center justify-center hover:bg-[#F3EAE2] cursor-pointer"
                        >
                          <Plus className="size-3.5" aria-hidden />
                        </button>
                      </div>

                      <span className="text-sm font-extrabold text-[#6A2433] tabular-nums">
                        {formatSAR(item.price * item.qty)}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.color)}
                        aria-label={`حذف ${item.name} من السلة`}
                        className="p-1.5 text-[#8A7074] hover:text-red-700 transition-colors cursor-pointer"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="p-6 border-t border-[#E6D6CE] bg-[#FBF5EE] space-y-3">
              <div className="flex justify-between text-sm text-[#6C5357]">
                <span>المجموع قبل الضريبة</span>
                <span className="tabular-nums font-semibold text-[#331218]">
                  {formatSAR(totals.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-[#6C5357]">
                <span>ضريبة القيمة المضافة ({Math.round(settings.vatRate * 100)}%)</span>
                <span className="tabular-nums">{formatSAR(totals.vatAmount)}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#331218] pt-2 border-t border-[#E6D6CE]">
                <span>التقديري (قبل الشحن والتركيب)</span>
                <span className="tabular-nums text-[#6A2433]">{formatSAR(totals.total)}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/cart')}
                  className="h-11 border border-[#6A2433] text-[#6A2433] text-sm font-semibold hover:bg-[#F3EAE2] transition-colors cursor-pointer"
                >
                  عرض السلة
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/checkout')}
                  className="h-11 bg-[#E3A23F] text-[#331218] text-sm font-bold hover:bg-[#C98A29] transition-colors cursor-pointer"
                >
                  إتمام الطلب
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
