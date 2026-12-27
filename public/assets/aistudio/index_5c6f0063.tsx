import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, ChevronLeft, ChevronRight, MessageCircle, Star, Truck } from "lucide-react";
import { useState } from "react";

import { ProductGrid } from "@/components/store/products";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/catalog";
import { homeQuery, shellQuery } from "@/lib/queries";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(homeQuery),
  head: () => pageHead("متجر زوايا | تسوّق للبيت والمطبخ والأزياء في جدة", "أدوات منزلية ومطبخ وجمال وأحذية وإكسسوارات مع توصيل داخل جدة وأسعار واضحة بالريال السعودي."),
  component: Home,
});

function Section({ title, products, offers = false }: { title: string; products: Product[]; offers?: boolean }) {
  if (!products.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 pt-14">
      <div className="mb-6 flex items-end justify-between gap-4"><h2 className="text-2xl font-bold">{title}</h2><Link to="/products" search={offers ? { offers: true } : {}} className="shrink-0 text-sm font-semibold text-primary underline underline-offset-4">عرض الكل</Link></div>
      <ProductGrid products={products} />
    </section>
  );
}

function Home() {
  const { data } = useSuspenseQuery(homeQuery);
  const { categories } = useSuspenseQuery(shellQuery).data;
  const [slide, setSlide] = useState(0);
  const banner = data.banners[slide % Math.max(1, data.banners.length)];
  return (
    <main>
      {banner && (
        <section aria-label="العروض" className="relative bg-deep text-primary-foreground">
          <img src={banner.image_url} alt="" fetchPriority="high" className="h-60 w-full object-cover object-left sm:h-80 md:h-[30rem]" />
          <div className="md:absolute md:inset-0 md:bg-linear-to-l md:from-deep/85 md:via-deep/40 md:to-transparent">
            <div className="mx-auto flex h-full max-w-7xl flex-col items-start justify-center gap-4 px-4 py-7">
              <h1 className="max-w-md font-display text-3xl font-extrabold leading-tight md:text-5xl md:leading-tight">{banner.title}</h1>
              <p className="max-w-sm leading-7 md:text-lg md:leading-8">{banner.subtitle}</p>
              <Button asChild size="lg" className="mt-2 h-12 bg-sun px-8 text-base font-bold text-sun-foreground hover:bg-sun/90"><a href={banner.link}>{banner.button_text}</a></Button>
            </div>
          </div>
          {data.banners.length > 1 && (
            <div className="absolute end-4 top-4 flex gap-2 md:bottom-6 md:top-auto">
              <Button size="icon" variant="secondary" aria-label="العرض السابق" onClick={() => setSlide((s) => (s + data.banners.length - 1) % data.banners.length)}><ChevronRight /></Button>
              <Button size="icon" variant="secondary" aria-label="العرض التالي" onClick={() => setSlide((s) => (s + 1) % data.banners.length)}><ChevronLeft /></Button>
            </div>
          )}
        </section>
      )}
      <section className="mx-auto max-w-7xl px-4 pt-12">
        <h2 className="mb-6 text-2xl font-bold">تصفّح حسب القسم</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-2 md:gap-4">
          {categories.map((c, i) => (
            <Link key={c.id} to="/category/$slug" params={{ slug: c.slug }} className={`corner group relative min-h-40 overflow-hidden bg-deep ${i === 0 ? "col-span-2 row-span-2 min-h-64" : ""}`}>
              <img src={c.image_url ?? "/favicon.svg"} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute inset-0 bg-linear-to-t from-deep/90 to-transparent to-65%" />
              <span className="absolute inset-x-0 bottom-0 p-4 ps-5 text-primary-foreground"><span className={`block font-display font-bold ${i === 0 ? "text-2xl" : "text-base"}`}>{c.name}</span>{i === 0 && <span className="mt-1 block text-sm">{c.description}</span>}</span>
            </Link>
          ))}
        </div>
      </section>
      <Section title="الأكثر مبيعاً" products={data.best} />
      {data.offers.length > 0 && <div className="mt-14 bg-secondary pb-14"><Section title="عروض وخصومات" products={data.offers} offers /></div>}
      <Section title="وصل حديثاً" products={data.latest} />
      <Section title="مقترحات لك" products={data.featured} />
      <section className="mx-auto max-w-7xl px-4 pt-16">
        <h2 className="mb-6 text-2xl font-bold">آراء العملاء</h2>
        {data.reviews.length ? (
          <div className="grid gap-4 md:grid-cols-3">
            {data.reviews.map((r) => <figure key={r.id} className="corner bg-secondary p-6"><div className="flex text-sun" role="img" aria-label={`${r.rating} من 5`}>{Array.from({ length: r.rating }, (_, i) => <Star key={i} className="size-4 fill-current" />)}</div><blockquote className="my-3 leading-7">{r.comment}</blockquote><figcaption className="text-sm font-semibold">{r.name}</figcaption></figure>)}
          </div>
        ) : <p className="corner bg-secondary p-8 leading-7">ننشر هنا آراء من اشتروا فعلاً. بعد استلام طلبك يمكنك كتابة رأيك من <Link to="/track" className="font-semibold text-primary underline underline-offset-4">صفحة تتبع الطلب</Link>.</p>}
      </section>
      <section className="mx-auto grid max-w-7xl gap-6 px-4 pt-16 md:grid-cols-3" aria-label="لماذا زوايا">
        {[{ I: Truck, t: "رسوم التوصيل واضحة", d: "تختار منطقتك وترى الرسوم والمدة قبل التأكيد." }, { I: BadgeCheck, t: "طلبك أمامك", d: "تابع حالة الطلب برقمه ورقم جوالك." }, { I: MessageCircle, t: "نتفق عبر واتساب", d: "أرسل تفاصيل طلبك ونتفق معك على الدفع." }].map(({ I, t, d }) => <div key={t} className="flex gap-4 border-t-2 border-primary pt-5"><I className="size-7 shrink-0 text-primary" aria-hidden /><div><h3 className="font-bold">{t}</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">{d}</p></div></div>)}
      </section>
    </main>
  );
}
