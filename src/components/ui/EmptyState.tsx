import type { ReactNode } from "react";
import Link from "next/link";
import Icon, { type IconName } from "./Icon";

export interface NextStep { href: string; icon: IconName; title: string; text: string }

/** מסך ריק: מה יופיע כאן, ומה אפשר לעשות עכשיו */
export default function EmptyState({ title, children, steps = [] }: { title: string; children?: ReactNode; steps?: NextStep[] }) {
  return (
    <section className="mt-8 rounded-2xl border border-line bg-surface p-6 sm:p-8" data-empty>
      <h2 className="font-serif text-3xl font-bold">{title}</h2>
      {children && <div className="mt-2 max-w-2xl text-lg leading-relaxed text-muted">{children}</div>}
      {steps.length > 0 && <NextSteps steps={steps} />}
    </section>
  );
}

export function NextSteps({ steps }: { steps: NextStep[] }) {
  return (
    <ul className="mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
      {steps.map((s) => (
        <li key={s.href + s.title} className="border-t border-line">
          <Link href={s.href} className="group flex h-full items-start gap-4 py-4">
            <span className="mt-0.5 text-2xl text-accent"><Icon name={s.icon} /></span>
            <span>
              <span className="block font-serif text-xl font-bold group-hover:text-accent">{s.title}</span>
              <span className="mt-0.5 block text-sm leading-relaxed text-muted">{s.text}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
