import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PlansClient from "@/components/progress/PlansClient";

export const metadata: Metadata = { openGraph: { images: [ogPage("/plans")] }, title: "תוכניות לימוד", description: "תהילים בחודש, חומש בחצי שנה, מסכת ברכות עמוד ביום — או תוכנית משלכם." };

export default function PlansPage() {
  return <>
      <div className="no-print mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs items={[{ label: "תוכניות לימוד" }]} />
      </div>
      <PlansClient />
    </>;
}
