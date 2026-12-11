import { ArrowRight, Clock3, Sparkles } from "lucide-react";
import Link from "next/link";
import AdminLayout from "@/components/AdminLayout";
import DashboardStats from "@/components/DashboardStats";
import { listCatalogImages } from "@/lib/catalog-repository";
import { requireAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireAdminSession();

  const images = await listCatalogImages();
  const recentUploads = images.slice(0, 4);
  const totalsInCents = images.reduce(
    (current, image) => ({
      originalCost: current.originalCost + Math.round((image.originalCost || 0) * 100),
      retailCost: current.retailCost + Math.round((image.retailCost || 0) * 100),
    }),
    { originalCost: 0, retailCost: 0 },
  );
  const totals = {
    originalCost: totalsInCents.originalCost / 100,
    retailCost: totalsInCents.retailCost / 100,
  };
  const stats = {
    ...totals,
    profit: totals.retailCost - totals.originalCost,
    recentUploads,
  };

  return (
    <AdminLayout activeItem="Dashboard" heading="Dashboard" subheading="A quick overview of the jewellery catalogue inventory.">
      <div className="space-y-6">
        <DashboardStats stats={stats} />

        <section className="rounded-[30px] border border-[#f0dcc0] bg-white p-5 shadow-[0_20px_50px_rgba(38,29,20,0.05)]">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#7a5e36]">Recently uploaded</p>
              <h3 className="mt-2 text-2xl font-semibold text-[#292522]">Latest uploads</h3>
            </div>
            <Link href="/admin/dashboard/images" className="inline-flex items-center gap-2 rounded-full bg-[#fff7eb] px-3 py-2 text-sm font-medium text-[#292522]">
              Manage Images
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {recentUploads.map((upload) => (
              <div key={upload.id} className="overflow-hidden rounded-[26px] border border-[#f0dcc0] bg-[#fffaf3]">
                <div className="relative h-40 overflow-hidden">
                  <img src={upload.imageUrl} alt={upload.imageCode} className="h-full w-full object-cover" />
                </div>
                <div className="space-y-2 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-[#292522]">{upload.imageCode}</p>
                    <Sparkles className="h-4 w-4 text-[#7a5e36]" />
                  </div>
                  <p className="text-sm text-[#5c544d]">{upload.category}</p>
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#7a5e36]">
                    <Clock3 className="h-3.5 w-3.5" />
                    {new Date(upload.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
