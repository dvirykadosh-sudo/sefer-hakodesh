import type { Metadata } from "next";
import PlansClient from "@/components/progress/PlansClient";

export const metadata: Metadata = { title: "תוכניות לימוד", description: "תהילים בחודש, חומש בחצי שנה, מסכת ברכות עמוד ביום — או תוכנית משלכם." };

export default function PlansPage() {
  return <PlansClient />;
}
