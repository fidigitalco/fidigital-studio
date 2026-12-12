import { useEffect, useState } from 'react';
import { T, type Lang, type Strings } from './i18n';
import './styles.css';

type Group = 'apps' | 'games';
type Project = {
  slug: string;
  name: string;
  icon: string;
  color: string;
  group: Group;
  status: 'live' | 'beta' | 'building';
  platforms: string[];
  stack: string[];
  links: { web?: string; appStore?: string; googlePlay?: string };
  category: string;
  statusLine: string;
  tagline: string;
  summary: string;
  body: string;
  features: string[];
};

const GROUPS: Group[] = ['apps', 'games'];

// Footer links. A link left empty ('') is not shown: fill in WhatsApp
// (https://wa.me/<number with country code, digits only>) and LinkedIn to show them.
const SOCIAL: { name: string; href: string; icon: JSX.Element }[] = [
  {
    name: 'Telegram',
    href: 'https://t.me/FiDigitalCoSupportBot',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.9 4.3 18.7 19.4c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.2-8.3c.4-.4-.1-.6-.6-.2L6.1 13.1 1.2 11.6c-1.1-.3-1.1-1.1.2-1.6L20.6 2.6c.9-.3 1.7.2 1.3 1.7z"/></svg>,
  },
  {
    name: 'Instagram',
    href: 'https://instagram.com/fidigitalco',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>,
  },
  {
    name: 'WhatsApp',
    href: '',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z"/><path fill="currentColor" d="M9 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .5.4l.6 1.4c.1.2 0 .4-.1.6l-.4.5c-.1.1-.2.3 0 .5.6 1 1.4 1.7 2.4 2.2.2.1.4.1.5-.1l.5-.6c.2-.2.3-.2.6-.1l1.4.7c.2.1.3.2.3.4 0 .5-.2 1.1-.7 1.4-.5.3-1.2.5-2.2.1-1.4-.5-2.8-1.6-3.7-2.9-.7-1-1-1.9-.9-2.6 0-.6.3-1.1.6-1.5z"/></svg>,
  },
  {
    name: 'LinkedIn',
    href: '',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" strokeWidth="2"/><path fill="currentColor" d="M7 10h2v7H7zm1-3.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4zM11 10h2v1c.4-.7 1.2-1.2 2.2-1.2 1.7 0 2.3 1.1 2.3 2.8V17h-2v-4c0-.9-.3-1.5-1.1-1.5-.9 0-1.4.6-1.4 1.6V17h-2z"/></svg>,
  },
];

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem('lang');
    if (saved === 'en' || saved === 'az') return saved;
  } catch { /* storage blocked */ }
  return navigator.language?.toLowerCase().startsWith('az') ? 'az' : 'en';
}

// The section lives in the address (#apps, #games), so either can be shared.
function groupFromHash(): Group {
  return location.hash === '#games' ? 'games' : 'apps';
}

export default function App() {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [group, setGroup] = useState<Group>(groupFromHash);
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [failed, setFailed] = useState(false);
  const t = T[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lang === 'az' ? 'fidigital · tətbiqlər və oyunlar' : 'fidigital · apps and games';
    try { localStorage.setItem('lang', lang); } catch { /* storage blocked */ }
    let live = true;
    fetch(`/api/projects?lang=${lang}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => { if (live) { setProjects(d.projects); setFailed(false); } })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [lang]);

  useEffect(() => {
    const onHash = () => setGroup(groupFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  function pick(g: Group) {
    setGroup(g);
    history.replaceState(null, '', `#${g}`);
  }

  const count = (g: Group) => projects?.filter((p) => p.group === g).length ?? 0;
  const shown = projects?.filter((p) => p.group === group) ?? null;

  return (
    <>
      <header className="top">
        <div className="wrap top-in">
          <a className="logo" href="#apps" onClick={() => pick('apps')} aria-label="fidigital">
            <svg className="logo-mark" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="120" className="lm-bg" /><path className="lm-fg" d="M196.20270270270274 381.0V248.56756756756758H153.63513513513516V213.43243243243245H196.20270270270274V182.35135135135135Q196.20270270270274 165.1216216216216 206.50675675675677 154.81756756756755Q216.81081081081084 144.51351351351352 233.3648648648649 144.51351351351352H277.2837837837838V179.64864864864865H248.22972972972974Q238.77027027027032 179.64864864864865 238.77027027027032 189.78378378378378V213.43243243243245H282.6891891891892V248.56756756756758H238.77027027027032V381.0Z M315.7972972972973 381.0V213.43243243243245H358.36486486486484V381.0Z" /><circle className="lm-dot" cx="337.08" cy="163.09" r="32.09" /></svg>
            <span className="logo-word">fidigital</span>
          </a>
          <div className="lang" role="group" aria-label="Language">
            {(['az', 'en'] as const).map((l) => (
              <button key={l} type="button" className={l === lang ? 'on' : ''} aria-pressed={l === lang} onClick={() => setLang(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="wrap">
        <section className="intro">
          <h1>{t.title}</h1>
          <p>{t.lead}</p>
        </section>

        <div className="tabs" role="tablist" aria-label={t.title}>
          {GROUPS.map((g) => (
            <button key={g} type="button" role="tab" id={`tab-${g}`} aria-selected={g === group} aria-controls="list"
              className={g === group ? 'on' : ''} onClick={() => pick(g)}>
              {t.tabs[g]}
              {projects && <span className="count">{count(g)}</span>}
            </button>
          ))}
        </div>

        <section id="list" role="tabpanel" aria-labelledby={`tab-${group}`} className="list">
          {failed && <p className="note">{t.error}</p>}
          {!shown && !failed && [0, 1, 2].map((i) => <div key={i} className="item skeleton" />)}
          {shown && shown.length === 0 && <p className="note">{t.empty}</p>}
          {shown?.map((p) => <Item key={p.slug} p={p} t={t} />)}
        </section>
      </main>

      <footer className="foot">
        <div className="wrap foot-in">
          <span>© {new Date().getFullYear()} · {t.footer}</span>
          <nav className="social" aria-label="Social">
            {SOCIAL.filter((x) => x.href).map((x) => (
              <a key={x.name} href={x.href} target="_blank" rel="noopener noreferrer" aria-label={x.name}>
                {x.icon}
                <span>{x.name}</span>
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </>
  );
}

function Item({ p, t }: { p: Project; t: Strings }) {
  const [open, setOpen] = useState(false);
  const links = (['appStore', 'googlePlay', 'web'] as const).filter((k) => p.links[k]);
  return (
    <article className="item" style={{ ['--c' as string]: p.color }} id={p.slug}>
      <div className="item-main">
        <img className="icon" src={p.icon} alt="" width={88} height={88} />
        <div className="item-text">
          <div className="item-meta">
            <span className="cat">{p.category}</span>
            <span className={`pill ${p.status}`}>{t.status[p.status]}</span>
          </div>
          <h2>{p.name}</h2>
          <p className="tagline">{p.tagline}</p>
          <p className="summary">{p.summary}</p>
          <p className="status-line">{p.statusLine}</p>
        </div>
      </div>

      <div className="actions">
        {links.length
          ? links.map((k) => (
              <a key={k} className={`get ${k}`} href={p.links[k]} target="_blank" rel="noopener noreferrer">
                {k === 'appStore' && <AppleGlyph />}
                {k === 'googlePlay' && <PlayGlyph />}
                {t.get[k]}
              </a>
            ))
          : <span className="soon">{t.soon}</span>}
        <button type="button" className="more" aria-expanded={open} aria-controls={`more-${p.slug}`} onClick={() => setOpen(!open)}>
          {open ? t.less : t.more}
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" style={{ transform: open ? 'rotate(180deg)' : 'none' }}>
            <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {open && (
        <div className="details" id={`more-${p.slug}`}>
          <p>{p.body}</p>
          <h3>{t.features}</h3>
          <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
          <h3>{t.stack}</h3>
          <div className="chips">
            {[...p.platforms, ...p.stack].map((x) => <span key={x} className="chip">{x}</span>)}
          </div>
        </div>
      )}
    </article>
  );
}

const AppleGlyph = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M16.4 12.6c0-2.4 2-3.6 2.1-3.6-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.6-1-2.6-4zM14 5.4c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.6 2.8-1.4z" />
  </svg>
);

const PlayGlyph = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M4 2.8v18.4c0 .6.6.9 1.1.6l15.4-9.2c.5-.3.5-1 0-1.3L5.1 2.2C4.6 1.9 4 2.2 4 2.8z" />
  </svg>
);
