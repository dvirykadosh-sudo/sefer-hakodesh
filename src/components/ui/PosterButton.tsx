"use client";

/** הדפסת הכריכה לבדה על דף שלם, לתלייה */
export default function PosterButton({ src }: { src: string }) {
  const print = () => {
    const img = document.createElement("img"), html = document.documentElement;
    img.src = src; img.alt = ""; img.className = "poster-img";
    const end = () => { html.classList.remove("poster"); img.remove(); };
    img.onload = () => { document.body.append(img); html.classList.add("poster"); addEventListener("afterprint", end, { once: true }); window.print(); };
  };
  return <button type="button" onClick={print} data-poster className="press rounded-lg border border-line bg-surface px-6 py-3 font-semibold hover:border-accent">הכריכה כפוסטר להדפסה</button>;
}
