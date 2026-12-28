import { useStore } from '../lib/StoreContext';

export function PoliciesPage() {
  const { settings } = useStore();

  return (
    <main className="mx-auto max-w-4xl px-4 sm:px-6 pt-12 pb-16 space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-[#2A1F1D]">سياسات البيع والتوصيل والاستبدال</h1>
        <p className="text-sm text-[#5E4F4A] mt-2">
          توضيح كامل لشروط الشراء والشحن والاستبدال والخصوصية في متجر هاي ماكس.
        </p>
      </div>

      <section className="bg-[#FFFFFF] border border-[#E4D8CF] p-6 sm:p-8 space-y-3">
        <h2 className="text-xl font-bold text-[#2A1F1D]">الشحن والتوصيل</h2>
        <p className="text-sm text-[#5E4F4A] leading-7">
          نوفر خدمة توصيل سريعة وآمنة مع تغليف مرتب يحافظ على جودة الملابس والأحذية والإكسسوارات ومستحضرات التجميل. تُحتسب الرسوم تلقائياً حسب منطقتك في صفحة السلة وإتمام الطلب، والشحن مجاني للطلبات التي تتجاوز قيمتها {settings.freeShippingThreshold.toLocaleString('en-US')} ر.س.
        </p>
        <div className="overflow-x-auto pt-3">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E4D8CF] text-[#5E4F4A] text-xs">
                <th className="py-2.5 text-right font-semibold">النطاق</th>
                <th className="py-2.5 text-right font-semibold">رسوم التوصيل</th>
                <th className="py-2.5 text-right font-semibold">مدة التوصيل المتوقعة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3E5D8]">
              {settings.shippingZones.map((z) => (
                <tr key={z.id}>
                  <td className="py-2.5 font-medium text-[#2A1F1D]">{z.region}</td>
                  <td className="py-2.5 tabular-nums">{z.baseFee} ر.س</td>
                  <td className="py-2.5 text-[#5E4F4A]">{z.deliveryWindow}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-[#FFFFFF] border border-[#E4D8CF] p-6 sm:p-8 space-y-3">
        <h2 className="text-xl font-bold text-[#2A1F1D]">الاستبدال والاسترجاع</h2>
        <p className="text-sm text-[#5E4F4A] leading-7">
          يحق للعميل طلب استبدال المقاس أو الاسترجاع خلال 7 أيام من تاريخ الاستلام للملابس والأحذية والإكسسوارات غير المستخدمة وفي حالتها وعبوتها الأصلية. حفاظاً على السلامة الصحية، لا تُستبدل أو تُسترجع أدوات التجميل ومستحضرات العناية بعد فتح غلافها الأصلي.
        </p>
      </section>

      <section className="bg-[#FFFFFF] border border-[#E4D8CF] p-6 sm:p-8 space-y-3">
        <h2 className="text-xl font-bold text-[#2A1F1D]">الخصوصية والتواصل</h2>
        <p className="text-sm text-[#5E4F4A] leading-7">
          تُحفظ بيانات العملاء والطلبات ضمن صلاحيات وصول مقيدة تقتصر على صاحب الطلب وإدارة متجر هاي ماكس فقط. موقعنا: <strong className="text-[#2A1F1D]">{settings.city}</strong> — للاستفسار المباشر يمكنكم التواصل عبر الهاتف أو واتساب: <span dir="ltr" className="font-bold text-[#6E2C3E]">{settings.phone}</span>.
        </p>
      </section>
    </main>
  );
}
