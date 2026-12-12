// מעבר עדין בין דפים (שקיפות בלבד — transform היה שובר אלמנטים fixed)
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-page">{children}</div>;
}
