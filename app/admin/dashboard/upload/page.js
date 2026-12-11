import AdminLayout from "@/components/AdminLayout";
import UploadForm from "@/components/UploadForm";
import { requireAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function UploadPage() {
  await requireAdminSession();

  return (
    <AdminLayout activeItem="Upload Images" heading="Upload Images" subheading="Add jewellery photography and manage the catalogue.">
      <UploadForm />
    </AdminLayout>
  );
}
