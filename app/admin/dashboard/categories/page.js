import AdminLayout from "@/components/AdminLayout";
import CategoryManager from "@/components/CategoryManager";
import { requireAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  await requireAdminSession();

  return (
    <AdminLayout activeItem="Categories" heading="Categories" subheading="Create and maintain your jewellery category list.">
      <CategoryManager />
    </AdminLayout>
  );
}
