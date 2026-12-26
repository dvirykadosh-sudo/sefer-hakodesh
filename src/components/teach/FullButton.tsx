"use client";
export default function FullButton({ target }: { target: string }) {
  return <button type="button" className="btn btn-2" onClick={() => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.getElementById(target)?.requestFullscreen?.().catch(() => {}); }}>מסך מלא</button>;
}
