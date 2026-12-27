/** שדרה וכריכה אחורית באותה שפה של הכריכה הקדמית: עור בצבע הספר, כתר, זהב ופס שנהב בתחתית. העיצוב ב-binding.css */
const Crown = () => <svg viewBox="0 0 60 30" className="bndg-crown" aria-hidden><path d="M9 24 3 7l12 8L30 1l15 14 12-8-6 17zM9 26h42v3H9z" /><circle cx="3" cy="6" r="2.5" /><circle cx="30" cy="2.500" r="2.5" /><circle cx="57" cy="6" r="2.5" /></svg>;
const Rose = () => <svg viewBox="-20 -20 40 40" className="bndg-rose" aria-hidden>{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M0-4Q5-11 0-18Q-5-11 0-4Z" transform={`rotate(${a})`} />)}<circle r="3" /></svg>;
const Corner = ({ r }: { r: number }) => <svg viewBox="0 0 60 60" className={`bndg-corner bndg-c${r}`} aria-hidden><path d="M4 56V4H56M12 44V12H44M12 12Q30 14 33 33Q14 30 12 12ZM20 44Q15 38 20 32Q27 36 20 44ZM44 20Q38 15 32 20Q36 27 44 20Z" /></svg>;

/** he נכתב כתוכן ממשי רק כשהשדרה היא שם הקישור. אחרת הוא קישוט, והשם כבר כתוב ליד */
export function SpineArt({ he, real = false }: { he: string; real?: boolean }) {
  return <span className="bndg bndg-spine" aria-hidden={real ? undefined : true}><span className="bndg-in"><Crown />{real ? <b>{he}</b> : <b data-text={he} />}<Rose /></span></span>;
}

export function BackArt({ he, verse, foot = "ספר הקודש" }: { he: string; verse?: string; foot?: string }) {
  return (
    <span className="bndg bndg-back" aria-hidden="true">
      {[0, 1, 2, 3].map((r) => <Corner key={r} r={r} />)}
      <span className="bndg-in"><Crown />
      <span className="bndg-ring"><b data-text={he} /></span>
      {verse ? <i className="bndg-verse" data-text={verse} /> : <Rose />}</span>
      <span className="bndg-foot"><b data-text={foot} /></span>
    </span>
  );
}
