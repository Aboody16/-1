import { Minus, Plus, Trash2, X } from 'lucide-react';
import { formatSAR } from '../lib/pricing';
import { useStore } from '../lib/StoreContext';
import { ImageWithFallback } from './ImageWithFallback';

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateCartQty, removeFromCart, navigate } = useStore();

  if (!cartOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="سلة المشتريات"
    >
      <div
        className="absolute inset-0 bg-[#2A1F1D]/55 backdrop-blur-[1px]"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#FFFFFF] h-full flex flex-col border-s border-[#E4D8CF] shadow-2xl">
        <div className="h-16 px-5 border-b border-[#E4D8CF] flex items-center justify-between bg-[#FAF6F2]">
          <h2 className="text-lg font-extrabold text-[#2A1F1D]">
            سلة المشتريات ({cart.reduce((s, i) => s + i.qty, 0)})
          </h2>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="إغلاق السلة"
            className="p-2 text-[#5E4F4A] hover:text-[#2A1F1D] cursor-pointer"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="text-sm text-[#5E4F4A]">سلة المشتريات فارغة حالياً.</p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/products');
                }}
                className="h-10 px-6 bg-[#2A1F1D] text-[#FAF6F2] text-sm font-semibold hover:bg-[#6E2C3E] transition-colors cursor-pointer"
              >
                تصفّح المنتجات
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.productId}-${item.color}`}
                className="flex gap-3.5 pb-4 border-b border-[#F3E5D8]"
              >
                <ImageWithFallback
                  src={item.image}
                  alt={item.name}
                  className="size-20 object-cover bg-[#F3E5D8] shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-[#2A1F1D] leading-snug line-clamp-2">
                      {item.name}
                    </p>
                    <button
                      type="button"
                      aria-label={`حذف ${item.name}`}
                      onClick={() => removeFromCart(item.productId, item.color)}
                      className="text-[#8C7B75] hover:text-red-700 p-0.5 cursor-pointer"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>
                  <p className="text-xs text-[#5E4F4A]">
                    {item.color} · {item.sku}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <div className="inline-flex items-center border border-[#E4D8CF]">
                      <button
                        type="button"
                        aria-label="إنقاص الكمية"
                        onClick={() => updateCartQty(item.productId, item.color, item.qty - 1)}
                        className="size-7 flex items-center justify-center hover:bg-[#F3E5D8] cursor-pointer"
                      >
                        <Minus className="size-3.5" aria-hidden />
                      </button>
                      <span className="w-8 text-center text-xs font-bold tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        aria-label="زيادة الكمية"
                        onClick={() => updateCartQty(item.productId, item.color, item.qty + 1)}
                        className="size-7 flex items-center justify-center hover:bg-[#F3E5D8] cursor-pointer"
                      >
                        <Plus className="size-3.5" aria-hidden />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-[#2A1F1D] tabular-nums">
                      {formatSAR(item.price * item.qty)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-[#E4D8CF] bg-[#FAF6F2] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5E4F4A]">المجموع الفرعي</span>
              <strong className="text-base font-extrabold text-[#2A1F1D] tabular-nums">
                {formatSAR(subtotal)}
              </strong>
            </div>
            <p className="text-[11px] text-[#5E4F4A]">
              تُحسب رسوم التوصيل والخصومات في صفحة إتمام الطلب.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/cart');
                }}
                className="h-11 border border-[#2A1F1D] text-[#2A1F1D] text-sm font-semibold hover:bg-[#F3E5D8] transition-colors cursor-pointer"
              >
                عرض السلة
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/checkout');
                }}
                className="h-11 bg-[#6E2C3E] text-[#FAF6F2] text-sm font-bold hover:bg-[#4E1E2B] transition-colors cursor-pointer"
              >
                إتمام الطلب
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
