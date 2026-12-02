const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const PAGE_SIZE = 12;
const ACCESSORY_CATEGORIES = ["chargers", "headphones", "cases", "screen-protectors", "accessories"];

const asList = (page) => (Array.isArray(page) ? page : page?.items || []);

async function offersWithProducts(base44, limit = 12) {
  const offers = asList(await base44.entities.Offer.filter({ is_active: true }, { sort: "-created_date", limit }));
  const ids = [...new Set(offers.flatMap((offer) => offer.product_ids || []))];
  if (!ids.length) return offers.map((offer) => ({ ...offer, products: [] }));

  const products = asList(
    await base44.entities.Product.filter({ id: { $in: ids } }, { limit: 100 }),
  );
  const byId = new Map(products.map((product) => [product.id, product]));

  return offers.map((offer) => ({
    ...offer,
    products: (offer.product_ids || []).map((id) => byId.get(id)).filter(Boolean),
  }));
}

export const getHomeData = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const base44 = context.getBase44();

  const [featured, latest, accessories, offers, branches, brands, productCount, branchCount] = await Promise.all([
    base44.entities.Product.filter({ status: "active", is_featured: true }, { sort: "-created_date", limit: 8 }),
    base44.entities.Product.filter({ status: "active" }, { sort: "-created_date", limit: 4 }),
    base44.entities.Product.filter(
      { status: "active", category: { $in: ACCESSORY_CATEGORIES } },
      { sort: "-created_date", limit: 6 },
    ),
    offersWithProducts(base44, 3),
    base44.entities.Branch.filter({ is_active: true }, { limit: 12 }),
    base44.entities.Brand.filter({ is_active: true }, { sort: "sort_order", limit: 20 }),
    base44.entities.Product.count({ status: "active" }),
    base44.entities.Branch.count({ is_active: true }),
  ]);

  return {
    featured: asList(featured),
    latest: asList(latest),
    accessories: asList(accessories),
    offers,
    branches: asList(branches),
    brands: asList(brands),
    productCount,
    branchCount,
  };
});

export const listProducts = createServerFn({ method: "GET" })
  .validator(
    z.object({
      q: z.string().max(80).optional(),
      brand: z.string().max(60).optional(),
      category: z.string().max(60).optional(),
      minPrice: z.number().min(0).max(1000000).optional(),
      maxPrice: z.number().min(0).max(1000000).optional(),
      availability: z.string().max(30).optional(),
      sort: z.enum(["newest", "price_asc", "price_desc"]).optional(),
      cursor: z.string().max(400).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();

    const query = { status: "active" };
    if (data.category) query.category = data.category;
    if (data.brand) query.brand = data.brand;
    if (data.availability) query.stock_status = data.availability;
    if (data.q) query.name = { $regex: data.q };
    if (data.minPrice != null || data.maxPrice != null) {
      const range = {};
      if (data.minPrice != null) range.$gte = data.minPrice;
      if (data.maxPrice != null) range.$lte = data.maxPrice;
      query.price = range;
    }

    const sort = data.sort === "price_asc" ? "price" : data.sort === "price_desc" ? "-price" : "-created_date";

    const [page, total, categories, brands] = await Promise.all([
      base44.entities.Product.filter(query, {
        sort,
        limit: PAGE_SIZE,
        ...(data.cursor ? { cursor: data.cursor } : {}),
      }),
      base44.entities.Product.count(query),
      base44.entities.Category.filter({ is_active: true }, { sort: "sort_order", limit: 30 }),
      base44.entities.Brand.filter({ is_active: true }, { sort: "sort_order", limit: 30 }),
    ]);

    return {
      items: asList(page),
      hasMore: Boolean(page?.has_more),
      nextCursor: page?.next_cursor || null,
      total,
      categories: asList(categories),
      brands: asList(brands),
    };
  });

export const getProductDetail = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().min(1).max(160) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();

    const found = asList(await base44.entities.Product.filter({ slug: data.slug }, { limit: 1 }));
    const product = found[0];
    if (!product) return null;

    const [specs, branchLinks, branches, related] = await Promise.all([
      base44.entities.ProductSpec.filter({ product_id: product.id }, { sort: "sort_order", limit: 40 }),
      base44.entities.BranchProduct.filter({ product_id: product.id }, { limit: 40 }),
      base44.entities.Branch.filter({ is_active: true }, { limit: 20 }),
      base44.entities.Product.filter(
        { status: "active", category: product.category, id: { $ne: product.id } },
        { sort: "-created_date", limit: 4 },
      ),
    ]);

    const linksByBranch = new Map(asList(branchLinks).map((link) => [link.branch_id, link]));
    const availability = asList(branches).map((branch) => {
      const link = linksByBranch.get(branch.id);
      return {
        branch_id: branch.id,
        name: branch.name,
        city: branch.city,
        area: branch.area,
        phone: branch.phone,
        whatsapp: branch.whatsapp,
        maps_url: branch.maps_url,
        working_hours: branch.working_hours,
        availability: link?.availability || "out",
        price_override: link?.price_override ?? null,
        note: link?.note || "",
      };
    });

    return {
      product,
      specs: asList(specs),
      availability,
      related: asList(related),
    };
  });

export const listBranches = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const base44 = context.getBase44();
  const branches = await base44.entities.Branch.filter({ is_active: true }, { sort: "city", limit: 30 });
  return asList(branches);
});

export const listOffers = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const base44 = context.getBase44();
  return offersWithProducts(base44, 24);
});

const CATALOG_LIMIT = 40;

export const askAssistant = createServerFn({ method: "POST" })
  .validator(
    z.object({
      messages: z
        .array(
          z.object({
            role: z.enum(["user", "assistant"]),
            content: z.string().min(1).max(1200),
          }),
        )
        .min(1)
        .max(10),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();

    try {
      const [productsPage, branchesPage] = await Promise.all([
        base44.entities.Product.filter({ status: "active" }, { sort: "-is_featured", limit: CATALOG_LIMIT }),
        base44.entities.Branch.filter({ is_active: true }, { limit: 20 }),
      ]);

      const products = asList(productsPage);
      const branches = asList(branchesPage);

      const catalog = products
        .map(
          (p) =>
            `- slug: ${p.slug} | الاسم: ${p.name} | الماركة: ${p.brand} | التصنيف: ${p.category} | السعر: ${p.price} ج.م | بعد الخصم: ${p.discount_price ? `${p.discount_price} ج.م` : "لا يوجد"} | الحالة: ${p.stock_status} | المواصفات: ${p.specs_summary || "غير متاحة"}`,
        )
        .join("\n");

      const branchText = branches.map((b) => `- ${b.name} (${b.city} - ${b.area}): ${b.working_hours || ""}`).join("\n");

      const conversation = data.messages
        .map((message) => `${message.role === "user" ? "العميل" : "المساعد"}: ${message.content}`)
        .join("\n");

      const prompt = `أنت "مساعد مدار"، خبير مبيعات في متجر موبايلات وأكسسوارات مصري اسمه "مدار تِك".

قواعد إلزامية:
1. استخدم بيانات الكتالوج المرفقة فقط. لا تخترع أي سعر أو مواصفة أو خصم أو توفر غير مذكور فيها.
2. لو المعلومة غير موجودة، قل بوضوح إنها غير متوفرة في بياناتنا واقترح التواصل مع الفرع.
3. لا تؤكد توفر منتج في فرع معيّن — التوفر بالفرع يتأكد من صفحة المنتج أو بالتواصل مع الفرع.
4. اكتب بالعربية المصرية المبسطة، بحد أقصى ٦ أسطر، وبنقاط عند المقارنة.
5. اذكر الأسعار كما هي في الكتالوج فقط، بالجنيه المصري.
6. اختر من ١ إلى ٣ منتجات فقط من الكتالوج وضع الـ slug الخاص بها كما هو بالحرف في product_slugs.
7. لا تطلب أي بيانات شخصية من العميل.

الكتالوج الحالي:
${catalog || "لا توجد منتجات متاحة حاليًا."}

الفروع:
${branchText || "لا توجد فروع مسجلة."}

المحادثة:
${conversation}

اكتب ردك الآن بصيغة JSON تحتوي على reply (نص الرد) و product_slugs (قائمة slugs مختارة، ممكن تكون فاضية).`;

      const result = await db.asServiceRole.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            reply: { type: "string" },
            product_slugs: { type: "array", items: { type: "string" } },
          },
          required: ["reply", "product_slugs"],
        },
      });

      const reply = typeof result?.reply === "string" ? result.reply : "";
      const slugs = Array.isArray(result?.product_slugs) ? result.product_slugs.slice(0, 3) : [];
      const picked = products.filter((product) => slugs.includes(product.slug)).slice(0, 3);

      return {
        reply: reply || "معلش، مقدرتش أفهم طلبك. ممكن توضح أكتر إيه اللي بتدور عليه؟",
        products: picked.map((p) => ({
          slug: p.slug,
          name: p.name,
          brand: p.brand,
          price: p.price,
          discount_price: p.discount_price ?? null,
          image_url: (p.images || [])[0] || "",
          stock_status: p.stock_status,
          specs_summary: p.specs_summary || "",
        })),
        failed: false,
      };
    } catch (error) {
      return {
        reply:
          "المساعد الذكي مش متاح دلوقتي بسبب مشكلة مؤقتة. جرّب تاني بعد شوية، أو اتصل بأقرب فرع وهنساعدك على طول.",
        products: [],
        failed: true,
      };
    }
  });