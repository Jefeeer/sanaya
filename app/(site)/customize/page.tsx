import type { Metadata } from "next";
import { Suspense } from "react";
import { getContent } from "@/lib/store";
import { Kiosk } from "@/components/kiosk/kiosk";

export const metadata: Metadata = {
  title: "Create your event | Sanaya Catering",
  description: "Choose your catering, venue, style, chairs, host and suppliers, and see the total as you go.",
  alternates: { canonical: "/customize" },
};

export default async function CustomizePage() {
  const { inquiry, business } = await getContent();
  return (
    // The kiosk reads ?at= in the browser, so the page itself stays static.
    <Suspense fallback={<div className="min-h-dvh bg-mist" />}>
      <Kiosk inquiry={inquiry} business={business} />
    </Suspense>
  );
}
