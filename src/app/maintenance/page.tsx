import { MaintenanceView } from "@/components/maintenance-view";
import { getSettings } from "@/lib/cms/queries";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Coming Soon | Fast Prints Bengaluru",
  description:
    "Fast Prints website is currently being upgraded and will be back soon. Store open 10 AM – 7 PM (Mon–Sat) at BTM 2nd Stage, Bengaluru.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function MaintenancePage() {
  const settings = await getSettings();
  return <MaintenanceView settings={settings} />;
}
