import { requireAdmin } from "@/lib/auth";
import { listInquiries } from "@/lib/store";
import { manilaToday } from "@/lib/validators";
import { AdminNav } from "@/components/admin/admin-nav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const inquiries = await listInquiries();
  const today = manilaToday();
  const newCount = inquiries.filter((i) => i.status === "new").length;
  const upcomingCount = inquiries.filter((i) => i.status === "booked" && i.date >= today).length;
  return (
    <div className="min-h-svh bg-[#f4f1ea] lg:grid lg:grid-cols-[264px_1fr] lg:bg-[linear-gradient(to_right,#1a2018_264px,#f4f1ea_264px)]">
      <AdminNav adminName={admin.name} newCount={newCount} upcomingCount={upcomingCount} />
      <main className="min-w-0 px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-14 lg:pt-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
