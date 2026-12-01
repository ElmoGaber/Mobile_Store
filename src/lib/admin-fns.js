import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const asList = (page) => (Array.isArray(page) ? page : page?.items || []);

function adminDb(context) {
  if (!context.user || context.user.role !== "admin") {
    throw Object.assign(new Error("غير مصرح لك بهذا الإجراء"), { status: 403 });
  }
  return context.getBase44().asServiceRole;
}

const optionalText = (max) => z.string().max(max).optional().nullable();
const slugOrAuto = (prefix) => `p-${prefix}-${Date.now().toString(36)}`;

export const getAdminStats = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const db = adminDb(context);

    const [products, categories, brands, branches, activeOffers, lowStock, recentProducts, recentOffers] =
      await Promise.all([
        db.entities.Product.count({}),
        db.entities.Category.count({}),
        db.entities.Brand.count({}),
        db.entities.Branch.count({}),
        db.entities.Offer.count({ is_active: true }),
        db.entities.Product.count({ stock_status: { $ne: "in_stock" } }),
        db.entities.Product.list("-updated_date", 6),
        db.entities.Offer.list("-updated_date", 4),
      ]);

    return {
      products,
      categories,
      brands,
      branches,
      activeOffers,
      lowStock,
      recentProducts: asList(recentProducts),
      recentOffers: asList(recentOffers),
    };
  });

export const adminListProducts = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const db = adminDb(context);
    const [products, categories, brands] = await Promise.all([
      db.entities.Product.list("-updated_date", 200),
      db.entities.Category.list("sort_order", 50),
      db.entities.Brand.list("sort_order", 50),
    ]);
    return {
      products: asList(products),
      categories: asList(categories),
      brands: asList(brands),
    };
  });

export const saveProduct = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().optional(),
      name: z.string().min(2).max(160),
      slug: optionalText(160),
      brand: z.string().min(1).max(80),
      category: z.string().min(1).max(80),
      price: z.number().min(0).max(1000000),
      discount_price: z.number().min(0).max(1000000).nullable().optional(),
      description: optionalText(4000),
      specs_summary: optionalText(300),
      images: z.array(z.string().max(600)).max(6).optional(),
      warranty: optionalText(200),
      status: z.enum(["active", "draft", "archived"]).optional(),
      stock_status: z.enum(["in_stock", "low_stock", "out_of_stock"]).optional(),
      is_featured: z.boolean().optional(),
      is_new: z.boolean().optional(),
      specs: z
        .array(z.object({ label: z.string().min(1).max(80), value: z.string().min(1).max(200) }))
        .max(30)
        .optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const db = adminDb(context);
    const { id, specs, ...fields } = data;

    const payload = {
      ...fields,
      slug: fields.slug?.trim() ? fields.slug.trim() : slugOrAuto("item"),
      discount_price: fields.discount_price ?? null,
    };

    const record = id
      ? await db.entities.Product.update(id, payload)
      : await db.entities.Product.create(payload);

    if (specs) {
      await db.entities.ProductSpec.deleteMany({ product_id: record.id });
      if (specs.length) {
        await db.entities.ProductSpec.bulkCreate(
          specs.map((spec, index) => ({ ...spec, product_id: record.id, sort_order: index })),
        );
      }
    }

    return { id: record.id, slug: record.slug };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const db = adminDb(context);
    await db.entities.ProductSpec.deleteMany({ product_id: data.id });
    await db.entities.BranchProduct.deleteMany({ product_id: data.id });
    await db.entities.Product.delete(data.id);
    return { success: true };
  });

export const adminListOffers = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const db = adminDb(context);
    const [offers, products] = await Promise.all([
      db.entities.Offer.list("-updated_date", 100),
      db.entities.Product.list("name", 300),
    ]);
    const allProducts = asList(products);
    const byId = new Map(allProducts.map((product) => [product.id, product]));
    return {
      offers: asList(offers).map((offer) => ({
        ...offer,
        products: (offer.product_ids || []).map((id) => byId.get(id)).filter(Boolean),
      })),
      products: allProducts.map((product) => ({ id: product.id, name: product.name, price: product.price })),
    };
  });

export const saveOffer = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().optional(),
      title: z.string().min(2).max(160),
      description: optionalText(1500),
      discount_percent: z.number().min(1).max(90),
      start_date: optionalText(40),
      end_date: optionalText(40),
      product_ids: z.array(z.string().max(80)).max(60).optional(),
      is_active: z.boolean().optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const db = adminDb(context);
    const { id, ...fields } = data;
    const payload = { ...fields, product_ids: fields.product_ids || [] };
    const record = id ? await db.entities.Offer.update(id, payload) : await db.entities.Offer.create(payload);
    return { id: record.id };
  });

export const deleteOffer = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const db = adminDb(context);
    await db.entities.Offer.delete(data.id);
    return { success: true };
  });

export const adminListBranches = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const db = adminDb(context);
    const branches = await db.entities.Branch.list("city", 50);
    return asList(branches);
  });

export const saveBranch = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().optional(),
      name: z.string().min(2).max(140),
      city: z.string().min(1).max(80),
      area: optionalText(80),
      address: z.string().min(3).max(300),
      phone: z.string().min(5).max(40),
      whatsapp: optionalText(40),
      working_hours: optionalText(160),
      maps_url: optionalText(600),
      is_active: z.boolean().optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const db = adminDb(context);
    const { id, ...fields } = data;
    const record = id ? await db.entities.Branch.update(id, fields) : await db.entities.Branch.create(fields);
    return { id: record.id };
  });

export const deleteBranch = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const db = adminDb(context);
    await db.entities.BranchProduct.deleteMany({ branch_id: data.id });
    await db.entities.Branch.delete(data.id);
    return { success: true };
  });

export const saveCategory = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().optional(),
      name: z.string().min(2).max(80),
      slug: z.string().min(2).max(80),
      icon: optionalText(60),
      description: optionalText(300),
      sort_order: z.number().min(0).max(999).optional(),
      is_active: z.boolean().optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const db = adminDb(context);
    const { id, ...fields } = data;
    const record = id
      ? await db.entities.Category.update(id, fields)
      : await db.entities.Category.create(fields);
    return { id: record.id };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const db = adminDb(context);
    await db.entities.Category.delete(data.id);
    return { success: true };
  });

export const saveBrand = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().optional(),
      name: z.string().min(1).max(80),
      slug: z.string().min(1).max(80),
      logo_url: optionalText(600),
      sort_order: z.number().min(0).max(999).optional(),
      is_active: z.boolean().optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const db = adminDb(context);
    const { id, ...fields } = data;
    const record = id ? await db.entities.Brand.update(id, fields) : await db.entities.Brand.create(fields);
    return { id: record.id };
  });

export const deleteBrand = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const db = adminDb(context);
    await db.entities.Brand.delete(data.id);
    return { success: true };
  });

export const listBranchStock = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ branch_id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const db = adminDb(context);
    const [links, products] = await Promise.all([
      db.entities.BranchProduct.filter({ branch_id: data.branch_id }, { limit: 300 }),
      db.entities.Product.list("name", 300),
    ]);

    const byProduct = new Map(asList(links).map((link) => [link.product_id, link]));
    return asList(products).map((product) => {
      const link = byProduct.get(product.id);
      return {
        product_id: product.id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        link_id: link?.id || null,
        availability: link?.availability || "out",
        price_override: link?.price_override ?? null,
      };
    });
  });

export const setBranchStock = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      branch_id: z.string().min(1),
      product_id: z.string().min(1),
      availability: z.enum(["available", "low", "out"]),
      price_override: z.number().min(0).max(1000000).nullable().optional(),
      link_id: z.string().optional().nullable(),
    }),
  )
  .handler(async ({ data, context }) => {
    const db = adminDb(context);
    const payload = {
      branch_id: data.branch_id,
      product_id: data.product_id,
      availability: data.availability,
      price_override: data.price_override ?? null,
    };

    if (data.link_id) {
      await db.entities.BranchProduct.update(data.link_id, payload);
    } else {
      const existing = asList(
        await db.entities.BranchProduct.filter(
          { branch_id: data.branch_id, product_id: data.product_id },
          { limit: 1 },
        ),
      )[0];
      if (existing) await db.entities.BranchProduct.update(existing.id, payload);
      else await db.entities.BranchProduct.create(payload);
    }

    return { success: true };
  });