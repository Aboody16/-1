import { useStore } from '../lib/StoreContext';

export function PoliciesPage() {
  const { settings } = useStore();

  return (
    <main className="mx-auto max-w-4xl px-4 sm:px-6 pt-12 pb-16 space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-[#331218]">سياسات البيع والتوصيل والضمان</h1>
        <p className="text-sm text-[#6C5357] mt-2">
          توضيح كامل لشروط الشراء والتوريد والتركيب وضريبة القيمة المضافة في المملكة العربية السعودية.
        </p>
      </div>

      <section className="bg-[#FFFFFF] border border-[#E6D6CE] p-6 sm:p-8 space-y-3">
        <h2 className="text-xl font-bold text-[#331218]">الشحن والتوصيل والتركيب</h2>
        <p className="text-sm text-[#6C5357] leading-7">
          نوفر خدمة الشحن والتوصيل إلى كافة مناطق المملكة. تُحتسب الرسوم تلقائياً حسب منطقتك في صفحة السلة وإتمام الطلب، وتتوفر خدمة التركيب الاحترافي للمنتجات التي تتطلب تركيباً. الشحن مجاني للطلبات التي تتجاوز قيمتها {settings.freeShippingThreshold.toLocaleString('en-US')} ر.س قبل الضريبة.
        </p>
        <div className="overflow-x-auto pt-3">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E6D6CE] text-[#6C5357] text-xs">
                <th className="py-2.5 text-right font-semibold">المنطقة</th>
                <th className="py-2.5 text-right font-semibold">رسوم الشحن الأساسية</th>
                <th className="py-2.5 text-right font-semibold">مدة التوصيل المتوقعة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EAE2]">
              {settings.shippingZones.map((z) => (
                <tr key={z.id}>
                  <td className="py-2.5 font-medium text-[#331218]">{z.region}</td>
                  <td className="py-2.5 tabular-nums">{z.baseFee} ر.س</td>
                  <td className="py-2.5 text-[#6C5357]">{z.deliveryWindow}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-[#FFFFFF] border border-[#E6D6CE] p-6 sm:p-8 space-y-3">
        <h2 className="text-xl font-bold text-[#331218]">ضريبة القيمة المضافة (15%)</h2>
        <p className="text-sm text-[#6C5357] leading-7">
          تخضع جميع المبيعات والخدمات لضريبة القيمة المضافة المعمول بها في المملكة العربية السعودية بنسبة {Math.round(settings.vatRate * 100)}%، ويُعرض السعر قبل الضريبة ومبلغ الضريبة والإجمالي النهائي بوضوح قبل تأكيد الطلب.
        </p>
      </section>

      <section className="bg-[#FFFFFF] border border-[#E6D6CE] p-6 sm:p-8 space-y-3">
        <h2 className="text-xl font-bold text-[#331218]">الاستبدال والاسترجاع والضمان</h2>
        <p className="text-sm text-[#6C5357] leading-7">
          يحق للعميل طلب الاستبدال أو الاسترجاع خلال 7 أيام من تاريخ الاستلام للمنتجات غير المستخدمة وفي تغليفها الأصلي، باستثناء القطع المصنعة أو المخصصة حسب الطلب للمشاريع. تخضع منتجات الأثاث لضمان المصنع ضد عيوب التصنيع حسب المدة الموضحة في صفحة كل منتج.
        </p>
      </section>

      <section className="bg-[#FFFFFF] border border-[#E6D6CE] p-6 sm:p-8 space-y-3">
        <h2 className="text-xl font-bold text-[#331218]">الخصوصية وحماية البيانات</h2>
        <p className="text-sm text-[#6C5357] leading-7">
          تُحفظ بيانات العملاء وطلبات عروض الأسعار (الأسماء، أرقام التواصل، العناوين) ضمن صلاحيات وصول مقيدة تقتصر على صاحب الطلب وإدارة المتجر فقط ولا تُعرض للعامة.
        </p>
      </section>
    </main>
  );
}
