"use client";

import { useState } from "react";

/** הנגן של YouTube נטען רק בלחיצה, ממצב הפרטיות (youtube-nocookie) */
export default function YouTubeLite({ id, title, channel }: { id: string; title: string; channel?: string }) {
  const [on, setOn] = useState(false);
  return (
    <figure className="src-yt sifrei-noprint">
      {on ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`} title={title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
      ) : (
        <button type="button" onClick={() => setOn(true)}>להשמעת השיעור: {title}</button>
      )}
      <figcaption>
        {channel && <>{channel} · </>}
        <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer">ב-YouTube</a>
      </figcaption>
    </figure>
  );
}
