import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/ui/InfoPage";
import { CHANGELOG } from "@/data/changelog";

export const metadata: Metadata = { title: "מה חדש", description: "יומן השינויים של ספר הקודש — מה נוסף לאתר בכל גרסה." };

export default function ChangelogPage() {
  return (
    <InfoPage title="מה חדש" icon="🆕" lead="מה נוסף לאתר, מהחדש לישן. כל שורה מובילה ישר לדבר עצמו.">
      {CHANGELOG.map((e) => (
        <InfoSection key={e.version} title={e.title}>
          <ul className="list-disc space-y-1 ps-6">
            {e.items.map((it) => (
              <li key={it.text}>
                {it.href ? (
                  <Link href={it.href} className="underline decoration-dotted underline-offset-4 hover:text-accent">
                    {it.text}
                  </Link>
                ) : (
                  it.text
                )}
              </li>
            ))}
          </ul>
        </InfoSection>
      ))}
    </InfoPage>
  );
}
