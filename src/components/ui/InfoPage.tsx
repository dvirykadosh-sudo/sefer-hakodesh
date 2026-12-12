import type { ReactNode } from "react";
import Breadcrumbs from "./Breadcrumbs";

/** מעטפת לדפי מידע (אודות, עזרה, נגישות, תודות) */
export default function InfoPage({ title, icon, lead, children }: { title: string; icon: string; lead: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs items={[{ label: title }]} />
      <h1 className="orn-h mt-3 font-serif text-4xl font-bold">
        <span aria-hidden>{icon}</span> {title}
      </h1>
      <p className="mt-2 text-lg text-muted">{lead}</p>
      <div className="info-prose mt-6 space-y-6 leading-relaxed">{children}</div>
    </main>
  );
}

export function InfoSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border-2 border-line bg-surface p-5">
      <h2 className="font-serif text-2xl font-bold">{title}</h2>
      <div className="mt-2 space-y-2">{children}</div>
    </section>
  );
}
