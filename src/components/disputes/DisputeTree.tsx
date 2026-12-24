"use client";

import Icon from "@/components/ui/Icon";
import { useRef, useState } from "react";
import { clampZoom } from "@/lib/reading-tools";

import type { DisputeDTO } from "@/lib/disputes";
import { positionColor } from "@/lib/disputes";
import { ERA_LABELS, type Era } from "@/lib/commentators";
import Avatar from "@/components/fun/Avatar";

const ERA_RANK: Record<Era, number> = {
  TANNAIM_AMORAIM: 0,
  TARGUM: 1,
  GEONIM: 2,
  RISHONIM: 3,
  ACHARONIM: 4,
  OTHER: 5,
};

/**
 * עץ המחלוקת: השאלה בשורש, השיטות כענפים, והמחזיקים בכל שיטה כעלים — מסודרים לפי הדורות,
 * כך שרואים במבט אחד מי פתח שיטה ומי הלך בעקבותיו.
 */
export default function DisputeTree({
  dispute,
  onPick,
}: {
  dispute: DisputeDTO;
  onPick?: (pos: number, slug: string) => void;
}) {
  const n = dispute.positions.length;
  const [z, setZ] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragMoved = useRef(false);
  const drag = useRef<{
    x: number;
    y: number;
    px: number;
    py: number;
    moved: boolean;
  } | null>(null);
  const reset = () => (setZ(1), setPan({ x: 0, y: 0 }));
  const btn =
    "press h-7 w-7 rounded-full border border-line bg-surface text-sm leading-none hover:border-accent";
  return (
    <div className="relative px-3 pb-4" data-tree-viewport>
      <div
        className="no-print absolute end-3 top-0 z-10 flex gap-1"
        role="group"
        aria-label="זום לעץ"
      >
        <button
          type="button"
          className={btn}
          onClick={() => setZ((v) => clampZoom(v * 1.25))}
          aria-label="הגדלת העץ"
          data-tree-zoom-in
        >
          +
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => setZ((v) => clampZoom(v / 1.25))}
          aria-label="הקטנת העץ"
          data-tree-zoom-out
        >
          −
        </button>
        {(z !== 1 || pan.x || pan.y) && (
          <button
            type="button"
            className={`${btn} w-auto px-2 text-xs`}
            onClick={reset}
            data-tree-reset
          >
            איפוס
          </button>
        )}
      </div>
      <div
        className={`overflow-hidden pt-8 ${z > 1 || pan.x || pan.y ? "cursor-grab active:cursor-grabbing" : ""}`}
        style={{ touchAction: z > 1 ? "none" : undefined }}
        onWheel={(e) => {
          if (!e.ctrlKey && !e.metaKey) return;
          e.preventDefault();
          setZ((v) => clampZoom(v * (e.deltaY < 0 ? 1.1 : 0.9)));
        }}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          drag.current = {
            x: e.clientX,
            y: e.clientY,
            px: pan.x,
            py: pan.y,
            moved: false,
          };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          const dy = e.clientY - d.y;
          if (!d.moved && Math.hypot(dx, dy) < 5) return;
          if (!d.moved)
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          d.moved = true;
          setPan({ x: d.px + dx, y: d.py + dy });
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onClickCapture={(e) => {
          // גרירה שהסתיימה על כפתור אינה לחיצה
          if (dragMoved.current)
            (e.stopPropagation(), (dragMoved.current = false));
        }}
        onPointerUpCapture={() => (dragMoved.current = !!drag.current?.moved)}
        onDoubleClick={reset}
        data-tree-pan
      >
        <div
          role="tree"
          aria-label={`עץ המחלוקת: ${dispute.topic}`}
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${z})`,
            transformOrigin: "top center",
          }}
          data-tree-zoom={z}
        >
          <div className="mx-auto w-fit max-w-full rounded-2xl bg-accent px-4 py-2 text-center text-sm font-semibold text-bg shadow">
            <Icon name="help" /> {dispute.question}
          </div>
          {/* גזע */}
          <div aria-hidden className="mx-auto h-4 w-0.5 bg-line" />
          <div
            className="relative grid gap-3"
            style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
          >
            {/* קו אופקי שמחבר את הענפים */}
            {n > 1 && (
              <div
                aria-hidden
                className="absolute top-0 h-0.5 bg-line"
                style={{
                  insetInlineStart: `${50 / n}%`,
                  insetInlineEnd: `${50 / n}%`,
                }}
              />
            )}
            {dispute.positions.map((p, i) => {
              const holders = [...p.holders].sort(
                (a, b) => ERA_RANK[a.era] - ERA_RANK[b.era],
              );
              return (
                <div
                  key={p.id}
                  role="treeitem"
                  aria-expanded
                  className="flex min-w-0 flex-col items-center"
                >
                  <div
                    aria-hidden
                    className="h-4 w-0.5"
                    style={{ background: positionColor(i) }}
                  />
                  <div
                    className="w-full rounded-xl border px-2 py-1.5 text-center text-xs font-bold"
                    style={{
                      borderColor: positionColor(i),
                      color: positionColor(i),
                    }}
                  >
                    {p.label}
                  </div>
                  <ol className="mt-1 w-full space-y-0">
                    {holders.map((h, k) => (
                      <li key={h.slug} className="flex flex-col items-center">
                        <div
                          aria-hidden
                          className="h-3 w-0.5 opacity-50"
                          style={{ background: positionColor(i) }}
                        />
                        <button
                          onClick={() => onPick?.(i, h.slug)}
                          className="press flex w-full items-center gap-1.5 rounded-full border border-line bg-surface py-0.5 pe-2 ps-0.5 text-start text-xs transition hover:shadow"
                          title={
                            k === 0
                              ? "המקור הקדום ביותר בשיטה זו"
                              : "הולך בשיטה זו"
                          }
                        >
                          <Avatar name={h.nameHe} colorKey={h.slug} size="sm" />
                          <span className="min-w-0 flex-1 truncate font-semibold">
                            {h.nameHe}
                          </span>
                          {h.era !== "OTHER" && (
                            <span className="shrink-0 text-[10px] text-muted">
                              {ERA_LABELS[h.era]}
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
