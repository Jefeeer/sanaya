import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin | Sanaya Events Place", template: "%s | Sanaya Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="min-h-svh bg-cream text-ink">{children}</div>;
}
