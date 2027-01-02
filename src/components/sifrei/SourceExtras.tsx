import type { Attribution, Footnote, Video } from "@/lib/sifrei";
import YouTubeLite from "./YouTubeLite";

const https = (u?: string) => (u && /^https:\/\//.test(u) ? u : undefined);

/** "אמר … בשם …". בלי אימות אין שורה */
export function Byline({ by }: { by?: Attribution }) {
  if (!by?.verified || !by.said) return null;
  const url = https(by.url);
  return (
    <p className="src-by">
      אמר {by.said}{by.inName ? <> בשם {by.inName}</> : null}
      {url && <> · <a href={url} target="_blank" rel="noopener noreferrer">למקור</a></>}
    </p>
  );
}

/** הערות שוליים: מספר עילי שפותח חלונית (popover של הדפדפן, בלי סקריפט) */
export function Notes({ id, notes }: { id: string; notes?: Footnote[] }) {
  const ok = notes?.filter((n) => n.verified && n.x) ?? [];
  return (
    <>
      {ok.map((n, i) => {
        const key = `fn-${id}-${i}`, url = https(n.url);
        return (
          <span key={key}>
            <button type="button" className="src-fn" popoverTarget={key} aria-label={`הערה ${i + 1}`}>{i + 1}</button>
            <span id={key} popover="auto" className="src-fnote">
              {n.x}
              {url && <> · <a href={url} target="_blank" rel="noopener noreferrer">למקור</a></>}
            </span>
          </span>
        );
      })}
    </>
  );
}

export function VideoNote({ video }: { video?: Video }) {
  if (!video?.verified || !/^[\w-]{11}$/.test(video.id)) return null;
  return <YouTubeLite id={video.id} title={video.title} channel={video.channel} />;
}
