import { useEffect, useMemo, useRef, useState } from 'react';
import { T, type Lang, type Strings } from './i18n';
import './styles.css';

type Project = {
  slug: string;
  name: string;
  icon: string;
  color: string;
  status: 'live' | 'beta' | 'building';
  kind: 'app' | 'game';
  platforms: string[];
  stack: string[];
  links: { web?: string; appStore?: string; googlePlay?: string };
  tagline: string;
  summary: string;
  features: string[];
};

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem('lang');
    if (saved === 'en' || saved === 'az') return saved;
  } catch { /* storage blocked */ }
  return navigator.language?.toLowerCase().startsWith('az') ? 'az' : 'en';
}

export default function App() {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<string | null>(() => new URLSearchParams(location.search).get('p'));
  const t = T[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem('lang', lang); } catch { /* storage blocked */ }
    let live = true;
    fetch(`/api/projects?lang=${lang}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => { if (live) { setProjects(d.projects.map((p: Project & { group?: string }) => ({ ...p, kind: p.kind ?? (p.group === 'games' ? 'game' : 'app') }))); setFailed(false); } })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [lang]);

  // ?p=<slug> opens a project, so a project has a link of its own.
  useEffect(() => {
    const url = new URL(location.href);
    if (open) url.searchParams.set('p', open); else url.searchParams.delete('p');
    history.replaceState(null, '', url);
  }, [open]);

  const current = projects?.find((p) => p.slug === open) ?? null;
  const platformCount = useMemo(
    () => new Set((projects ?? []).flatMap((p) => p.platforms)).size,
    [projects],
  );

  return (
    <>
      <header className="nav">
        <div className="wrap nav-in">
          <a className="logo" href="#top" aria-label="fidigital studio">
            <span className="logo-mark" aria-hidden="true">fi<i /></span>
            <span className="logo-word">fidigital<span> studio</span></span>
          </a>
          <nav className="nav-links" aria-label="Main">
            <a href="#work">{t.nav.work}</a>
            <a href="#studio">{t.nav.studio}</a>
            <a href="#contact">{t.nav.contact}</a>
          </nav>
          <div className="lang" role="group" aria-label="Language">
            {(['en', 'az'] as const).map((l) => (
              <button key={l} type="button" className={l === lang ? 'on' : ''} aria-pressed={l === lang} onClick={() => setLang(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="wrap">
            <p className="eyebrow">{t.hero.eyebrow}</p>
            <h1>{t.hero.title1}<br /><span className="grad">{t.hero.title2}</span></h1>
            <p className="lead">{t.hero.body}</p>
            <div className="hero-cta">
              <a className="btn primary" href="#work">{t.hero.cta}</a>
              <a className="btn ghost" href="#contact">{t.hero.cta2}</a>
            </div>
            {projects && (
              <dl className="stats">
                <div><dt>{projects.length}</dt><dd>{t.stats.products}</dd></div>
                <div><dt>{platformCount}</dt><dd>{t.stats.platforms}</dd></div>
                <div><dt>100%</dt><dd>{t.stats.inhouse}</dd></div>
              </dl>
            )}
            {projects && (
              <div className="icon-row" aria-hidden="true">
                {projects.map((p, i) => (
                  <img key={p.slug} src={p.icon} alt="" style={{ animationDelay: `${i * 90}ms` }} />
                ))}
              </div>
            )}
          </div>
        </section>

        <section id="work" className="section">
          <div className="wrap">
            <h2>{t.work.title}</h2>
            <p className="sub">{t.work.sub}</p>
            {failed && <p className="sub">{lang === 'az' ? 'Layihələr yüklənmədi. Səhifəni yenilə.' : 'Could not load the projects. Refresh the page.'}</p>}
            <div className="grid">
              {(projects ?? Array.from({ length: 5 }, () => null)).map((p, i) =>
                p ? <Card key={p.slug} p={p} t={t} onOpen={() => setOpen(p.slug)} /> : <div key={i} className="card skeleton" />,
              )}
            </div>
          </div>
        </section>

        <section id="studio" className="section alt">
          <div className="wrap">
            <h2>{t.studio.title}</h2>
            <div className="services">
              {t.studio.items.map((s, i) => (
                <div key={s.t} className="service">
                  <span className="num">0{i + 1}</span>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="section">
          <div className="wrap contact">
            <div>
              <h2>{t.contact.title}</h2>
              <p className="sub">{t.contact.sub}</p>
            </div>
            <ContactForm t={t} projects={projects ?? []} />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-in">
          <span>© {new Date().getFullYear()} fidigital studio</span>
          <span>{t.footer}</span>
        </div>
      </footer>

      {current && <Detail p={current} t={t} onClose={() => setOpen(null)} />}
    </>
  );
}

function Card({ p, t, onOpen }: { p: Project; t: Strings; onOpen: () => void }) {
  return (
    <button type="button" className="card" onClick={onOpen} style={{ ['--c' as string]: p.color }}>
      <div className="card-top">
        <img src={p.icon} alt="" width={72} height={72} />
        <span className={`pill ${p.status}`}>{t.status[p.status]}</span>
      </div>
      <h3>{p.name}</h3>
      <p className="tagline">{p.tagline}</p>
      <p className="summary">{p.summary}</p>
      <div className="card-foot">
        <span className="meta">{t.kind[p.kind]} · {p.platforms.join(' · ')}</span>
        <span className="arrow" aria-hidden="true">→</span>
      </div>
    </button>
  );
}

function Detail({ p, t, onClose }: { p: Project; t: Strings; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus();
    };
  }, [onClose]);
  const links = (['web', 'appStore', 'googlePlay'] as const).filter((k) => p.links[k]);
  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabIndex={-1} ref={ref}
        onClick={(e) => e.stopPropagation()} style={{ ['--c' as string]: p.color }}>
        <button type="button" className="close" onClick={onClose} aria-label={t.detail.close}>×</button>
        <div className="sheet-head">
          <img src={p.icon} alt="" width={96} height={96} />
          <div>
            <span className={`pill ${p.status}`}>{t.status[p.status]}</span>
            <h2 id="sheet-title">{p.name}</h2>
            <p className="tagline">{p.tagline}</p>
          </div>
        </div>
        <p className="lead small">{p.summary}</p>
        <h4>{t.detail.features}</h4>
        <ul className="features">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
        <div className="two">
          <div>
            <h4>{t.detail.platforms}</h4>
            <div className="chips">{p.platforms.map((x) => <span key={x} className="chip">{x}</span>)}</div>
          </div>
          <div>
            <h4>{t.detail.stack}</h4>
            <div className="chips">{p.stack.map((x) => <span key={x} className="chip">{x}</span>)}</div>
          </div>
        </div>
        <div className="sheet-links">
          {links.length
            ? links.map((k) => <a key={k} className="btn primary" href={p.links[k]} target="_blank" rel="noopener noreferrer">{t.detail[k]} ↗</a>)
            : <p className="soon">{t.detail.soon}</p>}
        </div>
      </div>
    </div>
  );
}

function ContactForm({ t, projects }: { t: Strings; projects: Project[] }) {
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'err' | 'slow'>('idle');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setState('sending');
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (r.status === 429) return setState('slow');
      if (!r.ok) return setState('err');
      form.reset();
      setState('ok');
    } catch {
      setState('err');
    }
  }
  return (
    <form className="form" onSubmit={submit}>
      <label>{t.contact.name}<input name="name" required maxLength={120} autoComplete="name" /></label>
      <label>{t.contact.email}<input name="email" type="email" required maxLength={200} autoComplete="email" /></label>
      <label>{t.contact.project}
        <select name="project" defaultValue="">
          <option value="">{t.contact.general}</option>
          {projects.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
        </select>
      </label>
      <label>{t.contact.message}<textarea name="message" required minLength={5} maxLength={4000} rows={5} /></label>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="btn primary" type="submit" disabled={state === 'sending'}>
        {state === 'sending' ? t.contact.sending : t.contact.send}
      </button>
      <p className={`form-msg ${state}`} role="status" aria-live="polite">
        {state === 'ok' ? t.contact.ok : state === 'err' ? t.contact.err : state === 'slow' ? t.contact.slow : ''}
      </p>
    </form>
  );
}
