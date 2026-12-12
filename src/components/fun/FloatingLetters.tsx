// רקע דקורטיבי: כתמי צבע נעים ואותיות עבריות מרחפות
const LETTERS = ["א", "ב", "ג", "ד", "ה", "ו", "ש", "ל", "מ", "ת", "ק", "צ", "ר", "י"];
const COLORS = ["var(--c-tanakh)", "var(--c-mishnah)", "var(--c-bavli)", "var(--c-yerushalmi)"];

// מיקומים קבועים (ללא אקראיות) כדי שהשרת והדפדפן יציירו אותו דבר
const SPOTS = [
  [6, 18, 2.2], [14, 70, 1.6], [22, 35, 2.8], [31, 82, 1.4], [40, 12, 1.8], [48, 60, 2.4], [57, 26, 1.5],
  [64, 78, 2.6], [72, 44, 1.7], [80, 14, 2.1], [88, 66, 1.5], [94, 32, 2.5], [10, 50, 1.3], [85, 88, 1.9],
];

export default function FloatingLetters({ count = 14, blobs = true }: { count?: number; blobs?: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {blobs && (
        <>
          <div className="animate-drift absolute -top-24 start-[8%] h-72 w-72 rounded-full bg-sky opacity-40 blur-3xl" style={{ ["--dur" as string]: "22s" }} />
          <div className="animate-drift absolute top-10 end-[5%] h-64 w-64 rounded-full bg-pink opacity-40 blur-3xl" style={{ ["--dur" as string]: "26s" }} />
          <div className="animate-drift absolute -bottom-20 start-[40%] h-72 w-72 rounded-full bg-sun opacity-30 blur-3xl" style={{ ["--dur" as string]: "30s" }} />
          <div className="animate-drift absolute bottom-0 end-[30%] h-56 w-56 rounded-full bg-mint opacity-40 blur-3xl" style={{ ["--dur" as string]: "24s" }} />
        </>
      )}
      {SPOTS.slice(0, count).map(([x, y, size], i) => (
        <span
          key={i}
          className="float-letter animate-float absolute select-none font-serif font-bold"
          style={{
            insetInlineStart: `${x}%`,
            top: `${y}%`,
            fontSize: `${size}rem`,
            color: COLORS[i % COLORS.length],
            opacity: 0.22,
            ["--r" as string]: `${(i % 5) * 6 - 12}deg`,
            ["--dur" as string]: `${6 + (i % 4) * 1.7}s`,
            ["--delay" as string]: `${-(i * 0.9)}s`,
          }}
        >
          {LETTERS[i % LETTERS.length]}
        </span>
      ))}
    </div>
  );
}
