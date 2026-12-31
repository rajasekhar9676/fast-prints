import { MaintenanceView } from "@/components/maintenance-view";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CustomerAuthProvider } from "@/context/customer-auth-context";
import { StoreDataProvider } from "@/context/store-data-context";
import { getCategories, getSettings } from "@/lib/cms/queries";
import { getSeoSettings } from "@/lib/cms/seo-store";
import { isScheduledMaintenanceActive } from "@/lib/maintenance-schedule";
import { buildLocalBusinessJsonLd, buildWebSiteJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();

  if (isScheduledMaintenanceActive()) {
    return <MaintenanceView settings={settings} />;
  }

  const [categories, seo] = await Promise.all([getCategories(), getSeoSettings()]);
  const localBusinessJsonLd = buildLocalBusinessJsonLd(settings);
  const webSiteJsonLd = buildWebSiteJsonLd();
  const footerSeoLinks = (seo.customPages || [])
    .filter((p) => p.showInFooter && !p.noIndex)
    .map((p) => ({
      slug: p.slug,
      label: p.focusKeyword || p.h1Title,
    }));

  return (
    <StoreDataProvider categories={categories} settings={settings}>
      <CustomerAuthProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
        />
        <div className="flex min-h-screen flex-1 flex-col bg-white">
          <SiteHeader />
          <main className="flex-1 w-full">{children}</main>
          <SiteFooter seoLinks={footerSeoLinks} />
        </div>
      </CustomerAuthProvider>
    </StoreDataProvider>
  );
}
