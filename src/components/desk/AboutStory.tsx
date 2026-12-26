import Link from "next/link";
import type { ReactNode } from "react";
import TopHead from "@/components/ui/TopHead";
import type { SceneName } from "@/components/ui/PageScene";

export interface Chapter { scene: SceneName; k: string; t: string; x: string[]; href?: string; l?: string }
/** האודות כסיפור: פרק אחר פרק, ואחריו הפרטים היבשים */
export function PageStory({ story, children }: { story: Chapter[]; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <TopHead t="איך נבנה ספר הקודש" d="סיפור קצר בשבעה פרקים. בלי הרשמה, בלי עלות ובלי פרסומות." />
      <ol className="abt">{story.map((c, i) => <li key={c.t} className="fx-in"><div className="abt-p">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/scenes/${c.scene}.webp`} alt="" width={1600} height={900} loading={i ? "lazy" : "eager"} /></div><div className="abt-t"><p className="abt-k">{c.k}</p><h2>{c.t}</h2>{c.x.map((p) => <p key={p}>{p}</p>)}{c.href && <Link href={c.href}>{c.l}</Link>}</div></li>)}</ol>
      <h2 className="mt-20 font-serif text-4xl font-bold sm:text-5xl">הפרטים</h2>
      <div className="mt-6 max-w-3xl">{children}</div>
    </main>
  );
}
