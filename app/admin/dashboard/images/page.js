import AdminLayout from "@/components/AdminLayout";
import ImageManager from "@/components/ImageManager";
import { requireAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function ManageImagesPage() {
  await requireAdminSession();

  return (
    <AdminLayout activeItem="Manage Images" heading="Manage Images" subheading="Search, filter, edit and remove catalogue entries.">
      <ImageManager />
    </AdminLayout>
  );
}
