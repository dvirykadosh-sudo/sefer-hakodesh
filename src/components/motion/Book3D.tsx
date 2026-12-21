"use client";

/** כריכה תלת-ממדית: נפתחת בכניסה, ונפתחת עוד בריחוף. כולל עובי (שדרה) וצל */
export default function Book3D({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="book3d" data-book3d>
      <div className="book3d-body">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={260} height={368} className="book3d-cover" />
        <span className="book3d-spine" aria-hidden="true" />
        <span className="book3d-pages" aria-hidden="true" />
      </div>
      <span className="book3d-shadow" aria-hidden="true" />
    </div>
  );
}
