import ShareAll from "@/components/kit/ShareAll";
import Breadcrumbs from "./Breadcrumbs";
import PageScene, { type SceneName } from "./PageScene";
/** פתיחה אחידה לדף: ציור, מיקום, כותרת ושורת הסבר */
export default function TopHead({ t, d, scene, up, poster }: { t: string; d: string; poster?: boolean; scene?: SceneName; up?: { href: string; label: string } }) {
  return <>{scene && <PageScene name={scene} />}<div className="no-print"><Breadcrumbs items={[...(up ? [up] : []), { label: t }]} /></div>
    {poster ? <h1 className="poster">{t}</h1> : <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">{t}</h1>}<p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{d}</p><div className="no-print mt-2 -ms-2"><ShareAll title={t} /></div></>;
}
