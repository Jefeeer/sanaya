import { requireAdmin } from "@/lib/auth";
import { demoMode, listInquiries } from "@/lib/store";
import { manilaToday } from "@/lib/validators";
import { AdminNav } from "@/components/admin/admin-nav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const inquiries = await listInquiries();
  const today = manilaToday();
  const newCount = inquiries.filter((i) => i.status === "new").length;
  const upcomingCount = inquiries.filter((i) => i.status === "booked" && i.date >= today).length;
  return (
    <div className="min-h-svh bg-[#f3f5f0] lg:grid lg:grid-cols-[264px_1fr] lg:bg-[linear-gradient(to_right,#1a2018_264px,#f4f1ea_264px)]">
      <AdminNav adminName={admin.name} newCount={newCount} upcomingCount={upcomingCount} />
      <main className="min-w-0 px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-14 lg:pt-10">
        <div className="mx-auto max-w-6xl">
          {demoMode && <p className="mb-6 flex items-start gap-2.5 rounded-xl border border-marigold/30 bg-marigold/10 px-4 py-3 text-sm text-ink/80">
            <span className="mt-0.5 shrink-0 rounded-full bg-marigold/25 px-2 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider text-ink">Demo</span>
            <span>Sample clients and bookings for trying things out. Changes you make may reset; nothing is sent to anyone.</span>
          </p>}
          {children}
        </div>
      </main>
    </div>
  );
}
