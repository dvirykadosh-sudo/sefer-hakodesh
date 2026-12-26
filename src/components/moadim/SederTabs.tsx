import Link from "next/link";
const NAV = [["/haggadah", "ההגדה עם פירוש"], ["/haggadah/kids", "הסדר לילדים"], ["/haggadah/questions", "שאלות לפי גיל"]];
const Tabs = ({ at }: { at: string }) => <nav aria-label="חלקי ליל הסדר" className="no-print mt-6 flex flex-wrap gap-x-8 border-b border-line text-lg">{NAV.map(([h, t]) => <Link key={h} href={h} aria-current={h === at ? "page" : undefined} className={`inline-flex min-h-12 items-center border-b-2 ${h === at ? "border-accent font-bold" : "border-transparent text-accent"}`}>{t}</Link>)}</nav>;
export default Tabs;
