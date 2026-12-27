/** הערה אישית: **הדגשה** ושורות של רשימה. טקסט בלבד, בלי HTML */
export default function NoteText({ children }: { children: string }) {
  return <span className="hand">{children.split(/(\*\*[^*\n]+\*\*)/).map((p, i) => (i % 2 ? <strong key={i}>{p.slice(2, -2)}</strong> : p))}</span>;
}
