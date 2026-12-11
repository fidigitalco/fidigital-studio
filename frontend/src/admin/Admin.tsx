import { useCallback, useEffect, useState, type FormEvent } from 'react';
import './admin.css';
import { api, type App, type Me } from './api';
import AppPage, { tabsFor, type Tab } from './AppPage';
import Overview from './Overview';

// The admin panel at /admin. The place lives in the hash:
//   #overview            all six apps
//   #vyntro              one app's overview
//   #vyntro/users        one of its sections

type Place = { slug: string | null; tab: Tab };

function readPlace(): Place {
  const [slug, tab] = location.hash.replace(/^#/, '').split('/');
  if (!slug || slug === 'overview') return { slug: null, tab: 'overview' };
  return { slug, tab: (tab as Tab) || 'overview' };
}

export default function Admin() {
  const [state, setState] = useState<'loading' | 'out' | 'in'>('loading');
  const [me, setMe] = useState<Me>({ appstore: false, connected: [] });
  const [apps, setApps] = useState<App[] | null>(null);
  const [place, setPlace] = useState<Place>(readPlace);

  useEffect(() => {
    document.title = 'fidigital · admin';
    api<Me>('/me')
      .then((d) => { setMe(d); setState('in'); return api<{ apps: App[] }>('/apps'); })
      .then((d) => setApps(d.apps))
      .catch(() => setState('out'));
    const onHash = () => setPlace(readPlace());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((slug: string | null, tab: Tab = 'overview') => {
    const hash = slug ? (tab === 'overview' ? slug : `${slug}/${tab}`) : 'overview';
    history.pushState(null, '', `#${hash}`);
    setPlace({ slug, tab });
    window.scrollTo(0, 0);
  }, []);

  const authLost = useCallback(() => setState('out'), []);

  async function logout() {
    await api('/logout', { method: 'POST' }).catch(() => {});
    setState('out');
  }

  if (state === 'loading') return <div className="adm-center"><p className="adm-muted">Yüklənir…</p></div>;
  if (state === 'out') return <Login onIn={() => location.reload()} />;

  const current = apps?.find((a) => a.slug === place.slug) ?? null;
  const tab = current && tabsFor(current.slug).includes(place.tab) ? place.tab : 'overview';

  return (
    <div className="adm-shell">
      <aside className="adm-side">
        <a className="logo adm-side-logo" href="/" aria-label="fidigital sayt">
          <span className="logo-mark" aria-hidden="true">fi<i /></span>
          <span className="logo-word">admin</span>
        </a>
        <nav className="adm-nav" aria-label="Tətbiqlər">
          <button type="button" className={!current ? 'on' : ''} onClick={() => go(null)}>
            <span className="adm-nav-ico" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
            </span>
            <span>Ümumi baxış</span>
          </button>
          <span className="adm-nav-label">Tətbiqlər</span>
          {apps?.map((a) => (
            <button key={a.slug} type="button" className={current?.slug === a.slug ? 'on' : ''} onClick={() => go(a.slug)}>
              <img src={a.icon} alt="" width={26} height={26} />
              <span>{a.name}</span>
              {me.connected.includes(a.slug) && <i className="adm-live" title="Server qoşulub" />}
            </button>
          ))}
        </nav>
        <button type="button" className="adm-link adm-logout" onClick={logout}>Çıxış</button>
      </aside>

      <main className="adm-main">
        {!apps ? <p className="adm-muted">Yüklənir…</p>
          : current ? (
            <AppPage
              key={current.slug}
              app={current}
              me={me}
              tab={tab}
              setTab={(t) => go(current.slug, t)}
              onSaved={(a) => setApps(apps.map((x) => (x.slug === a.slug ? a : x)))}
              onAuthLost={authLost}
            />
          ) : <Overview apps={apps} me={me} open={(s) => go(s)} onAuthLost={authLost} />}
      </main>
    </div>
  );
}

function Login({ onIn }: { onIn: () => void }) {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/login', { method: 'POST', body: JSON.stringify({ password }) });
      onIn();
    } catch {
      setError('Parol səhvdir.');
      setBusy(false);
    }
  }

  return (
    <div className="adm-center">
      <form className="adm-card adm-login" onSubmit={submit}>
        <span className="logo-mark" aria-hidden="true">fi<i /></span>
        <h1>fidigital admin</h1>
        <label className="adm-field">
          <span>Parol</span>
          <input type="password" autoComplete="current-password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="adm-error" role="alert">{error}</p>}
        <button className="adm-btn" type="submit" disabled={busy || !password}>{busy ? 'Yoxlanılır…' : 'Daxil ol'}</button>
      </form>
    </div>
  );
}
