import Breadcrumbs from "./Breadcrumbs";
import PageScene, { type SceneName } from "./PageScene";
/** פתיחה אחידה לדף: ציור, מיקום, כותרת ושורת הסבר */
export default function TopHead({ t, d, scene, up }: { t: string; d: string; scene?: SceneName; up?: { href: string; label: string } }) {
  return <>{scene && <PageScene name={scene} />}<div className="no-print"><Breadcrumbs items={[...(up ? [up] : []), { label: t }]} /></div>
    <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">{t}</h1><p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{d}</p></>;
}
