"use client";
import { EcoToggle, ecoPrint } from "@/components/ui/EcoPrint";
import { PreviewButton } from "@/components/print/Preview";
import Icon from "@/components/ui/Icon";
export default function PrintButton({ label, primary = false }: { label: string; primary?: boolean }) {
  return <><button type="button" onClick={ecoPrint} data-print className={`press no-print inline-flex min-h-12 items-center gap-2 rounded-lg px-6 font-semibold ${primary ? "bg-accent text-bg" : "border border-line hover:border-accent"}`}><Icon name="print" /> {label}</button><PreviewButton /><EcoToggle /></>;
}
