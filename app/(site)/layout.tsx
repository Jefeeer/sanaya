import { getContent } from "@/lib/store";
import { siteUrl } from "@/lib/site-url";
import { JsonLd } from "@/components/json-ld";
import { CartProvider } from "@/components/cart/cart-context";
import { CartBar, CartDrawer } from "@/components/cart/cart-drawer";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { business, hero } = await getContent();
  const venueLd = {
    "@context": "https://schema.org",
    "@type": ["EventVenue", "LocalBusiness"],
    name: business.name,
    description: business.description,
    slogan: business.tagline,
    url: siteUrl,
    image: hero.image.src,
    telephone: business.phoneHref.replace(/^tel:/, ""),
    email: business.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address.street,
      addressLocality: business.address.city,
      addressRegion: business.address.region,
      postalCode: business.address.postalCode,
      addressCountry: business.address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: business.geo.lat, longitude: business.geo.lng },
    hasMap: business.mapsUrl,
    sameAs: [business.facebook, business.instagram],
  };

  return (
    <CartProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-cream">
        Skip to content
      </a>
      {children}
      <CartDrawer />
      <CartBar />
      <JsonLd data={venueLd} />
    </CartProvider>
  );
}
