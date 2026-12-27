import { Children, isValidElement, type ReactNode } from "react";
import Link from "next/link";
import Breadcrumbs from "./Breadcrumbs";
import EasyRead from "./EasyRead";
import Icon, { type IconName } from "./Icon";

const SIBLINGS: { href: string; title: string; text: string; icon: IconName }[] = [
  { href: "/guide", title: "מדריך מאויר", text: "שישה מסכים, עם תמונות", icon: "image" },
  { href: "/help", title: "עזרה", text: "איך משתמשים, וקיצורי מקלדת", icon: "help" },
  { href: "/changelog", title: "מה חדש", text: "מה נוסף לאתר", icon: "spark" },
  { href: "/about", title: "אודות", text: "מה יש כאן, ומאיפה הטקסטים", icon: "info" },
  { href: "/accessibility", title: "הצהרת נגישות", text: "ההתאמות באתר, ואיך מדווחים", icon: "access" },
  { href: "/credits", title: "תודות", text: "המקורות והכלים", icon: "heart" },
];

const slug = (t: string) => "s-" + t.replace(/[^א-תa-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "");

/** מעטפת לדפי מידע: כותרת, תוכן עניינים נצמד בצד, ומעבר לדפי המידע האחרים */
export default function InfoPage({ title, lead, children }: { title: string; icon: string; lead: string; children: ReactNode }) {
  const toc = Children.toArray(children).flatMap((c) => {
    const t = isValidElement<{ title?: string }>(c) ? c.props.title : undefined;
    return t ? [t] : [];
  });
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ label: title }]} />
      <header className="border-b border-line pb-8">
        <h1 className="mt-3 font-serif text-5xl font-bold sm:text-6xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-xl leading-relaxed text-muted">{lead}</p>
      </header>
      <EasyRead title={title}><div className={toc.length > 2 ? "lg:grid lg:grid-cols-[minmax(0,1fr)_14rem] lg:gap-14" : ""}>
        <div className="info-prose min-w-0 leading-relaxed">{children}</div>
        {toc.length > 2 && (
          <nav aria-label="בדף הזה" className="hidden lg:block">
            <div className="sticky top-24 mt-10 max-h-[calc(100vh-8rem)] overflow-y-auto border-s border-line ps-5" data-info-toc>
              <p className="text-sm font-semibold text-muted">בדף הזה</p>
              <ol className="mt-3 space-y-2.5">
                {toc.map((t) => (
                  <li key={t}><a href={`#${slug(t)}`} className="block leading-snug hover:text-accent">{t}</a></li>
                ))}
              </ol>
            </div>
          </nav>
        )}
      </div></EasyRead>
      <nav aria-label="דפי מידע נוספים" className="mt-14 border-t border-line pt-8">
        <h2 className="font-serif text-2xl font-bold">עוד על האתר</h2>
        <ul className="mt-4 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {SIBLINGS.filter((s) => s.title !== title).map((s) => (
            <li key={s.href} className="border-t border-line">
              <Link href={s.href} className="group flex items-start gap-3 py-4">
                <span className="mt-0.5 text-xl text-accent"><Icon name={s.icon} /></span>
                <span>
                  <span className="block font-semibold group-hover:text-accent">{s.title}</span>
                  <span className="block text-sm text-muted">{s.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}

export function InfoSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section id={slug(title)} className="scroll-mt-24 border-b border-line py-8 last:border-b-0">
      <h2 className="font-serif text-3xl font-bold">{title}</h2>
      <div className="mt-3 space-y-3 text-lg">{children}</div>
    </section>
  );
}
