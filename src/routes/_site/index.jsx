import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/home/Hero";
import BrandRow from "@/components/home/BrandRow";
import OfferBanner from "@/components/home/OfferBanner";
import AssistantCta from "@/components/home/AssistantCta";
import BranchTeaser from "@/components/home/BranchTeaser";
import SectionHeading from "@/components/site/SectionHeading";
import ProductCard from "@/components/site/ProductCard";
import { getHomeData } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "مدار تِك | موبايلات وأكسسوارات أصلية بضمان" },
      {
        name: "description",
        content:
          "تسوّق أحدث الموبايلات والتابلت والأكسسوارات الأصلية في مصر، بأسعار واضحة وتوفر حقيقي في فروع القاهرة والجيزة والإسكندرية.",
      },
    ],
  }),
  loader: () => getHomeData(),
  component: HomePage,
});

function HomePage() {
  const data = Route.useLoaderData();
  const phones = data.featured.length ? data.featured : data.latest;

  return (
    <div className="flex flex-col gap-16 pb-4 sm:gap-20">
      <Hero productCount={data.productCount} branchCount={data.branchCount} />
      <BrandRow brands={data.brands} />

      {phones.length ? (
        <section className="shell">
          <SectionHeading
            eyebrow="الأكثر طلبًا"
            title="موبايلات مختارة بعناية"
            description="أجهزة أصلية بضمان الوكيل، مع مقارنة سريعة للمواصفات قبل ما تقرر."
            to="/products"
            action="كل الموبايلات"
          />
          <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {phones.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      <OfferBanner offers={data.offers} />

      {data.accessories.length ? (
        <section className="shell">
          <SectionHeading
            eyebrow="كمّل تجهيزك"
            title="أكسسوارات تليق بجهازك"
            description="شواحن سريعة، سماعات، جرابات وحمايات شاشة — كلها أصلية ومجرّبة."
            to="/products"
            action="كل الأكسسوارات"
          />
          <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-3">
            {data.accessories.slice(0, 6).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      <AssistantCta />

      {data.latest.length ? (
        <section className="shell">
          <SectionHeading
            eyebrow="وصل حديثًا"
            title="آخر ما نزل المتجر"
            description="تابع الجديد أولًا بأول — التحديثات بتوصل من لوحة تحكم المتجر لحظيًا."
            to="/products"
            action="شوف الكل"
          />
          <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {data.latest.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      {data.branches.length ? (
        <section className="shell">
          <SectionHeading
            eyebrow="فروعنا"
            title="جرّب الجهاز قبل ما تشتريه"
            description="فروع في القاهرة والجيزة والإسكندرية — كل فرع له مخزونه وأسعاره."
            to="/branches"
            action="كل الفروع"
          />
          <div className="mt-7">
            <BranchTeaser branches={data.branches} />
          </div>
        </section>
      ) : null}
    </div>
  );
}