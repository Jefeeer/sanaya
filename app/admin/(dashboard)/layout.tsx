import { requireAdmin } from "@/lib/auth";
import { listInquiries } from "@/lib/store";
import { AdminNav } from "@/components/admin/admin-nav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const newCount = (await listInquiries()).filter((i) => i.status === "new").length;
  return (
    <div className="lg:grid lg:min-h-svh lg:grid-cols-[248px_1fr]">
      <AdminNav adminName={admin.name} newCount={newCount} />
      <main className="min-w-0 px-4 py-6 sm:px-8 lg:py-10">{children}</main>
    </div>
  );
}
