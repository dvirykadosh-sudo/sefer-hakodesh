import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Certificates from "@/components/school/Certificates";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { hebrewDate, parseIso, todayIso } from "@/lib/halacha-days";

const description = "תעודות הצטיינות לכל הכיתה: כותבים שמות, בוחרים על מה, ומדפיסים.";
export const metadata: Metadata = { title: "תעודות לתלמידים", description, openGraph: { title: "תעודות לתלמידים", description, images: [ogPage("/teach/certificate")] } };
export const dynamic = "force-dynamic";

export default function CertificatePage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/teach", label: "למורים" }, { label: "תעודות לתלמידים" }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">תעודות לתלמידים</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{description} השמות נשארים בדף ולא נשמרים.</p>
        <p className="mt-2"><Link href="/siyum" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">תעודה אישית על סיום ספר או מסכת</Link></p></div>
      <Certificates date={hebrewDate(parseIso(todayIso())!)} />
    </main>
  );
}
