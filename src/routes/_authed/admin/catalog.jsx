import { createFileRoute, useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { adminListProducts, deleteBrand, deleteCategory, saveBrand, saveCategory } from "@/lib/admin-fns";
import CatalogPanel from "@/components/admin/CatalogPanel";

export const Route = createFileRoute("/_authed/admin/catalog")({
  ssr: false,
  loader: () => adminListProducts(),
  component: AdminCatalog,
});

function AdminCatalog() {
  const { categories, brands } = Route.useLoaderData();
  const router = useRouter();

  const saveCategoryHandler = async (payload) => {
    try {
      await saveCategory({ data: { sort_order: 0, is_active: true, ...payload } });
      toast.success("تم حفظ التصنيف");
      await router.invalidate();
    } catch (error) {
      toast.error("تعذر حفظ التصنيف");
    }
  };

  const saveBrandHandler = async (payload) => {
    try {
      await saveBrand({ data: { sort_order: 0, is_active: true, ...payload } });
      toast.success("تم حفظ الماركة");
      await router.invalidate();
    } catch (error) {
      toast.error("تعذر حفظ الماركة");
    }
  };

  const deleteCategoryHandler = async (item) => {
    try {
      await deleteCategory({ data: { id: item.id } });
      toast.success("تم حذف التصنيف");
      await router.invalidate();
    } catch (error) {
      toast.error("تعذر حذف التصنيف — قد تكون هناك منتجات مرتبطة به");
    }
  };

  const deleteBrandHandler = async (item) => {
    try {
      await deleteBrand({ data: { id: item.id } });
      toast.success("تم حذف الماركة");
      await router.invalidate();
    } catch (error) {
      toast.error("تعذر حذف الماركة");
    }
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-extrabold sm:text-3xl">التصنيفات والماركات</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {categories.length} تصنيف و{brands.length} ماركة — تُستخدم في الفلاتر وصفحات المنتجات.
        </p>
      </header>

      <CatalogPanel
        categories={categories}
        brands={brands}
        onSaveCategory={saveCategoryHandler}
        onDeleteCategory={deleteCategoryHandler}
        onSaveBrand={saveBrandHandler}
        onDeleteBrand={deleteBrandHandler}
      />
    </div>
  );
}