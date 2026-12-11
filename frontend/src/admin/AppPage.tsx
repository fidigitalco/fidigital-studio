import { useEffect, useMemo, useState } from 'react';
import { api, AuthError, fmtAgo, fmtDate, fmtInt, fmtUsd, lastDays, SERVER, STATUS, type App, type Me, type Row } from './api';
import Editor from './Editor';
import { ManualForm, ManualTable, PeriodSelect } from './Overview';
import { Bars, Card, Kpi, Split } from './ui';

export type Tab = 'overview' | 'users' | 'shop' | 'site';
const TAB_LABEL: Record<Tab, string> = { overview: 'İcmal', users: 'İstifadəçilər', shop: 'Mağaza', site: 'Sayt kartı' };

const PROVIDER: Record<string, string> = { email: 'E-poçt', apple: 'Apple', google: 'Google' };
const FEATURE: Record<string, string> = { coach: 'AI məşqçi', food_scan: 'Qida skanı' };

export function tabsFor(slug: string): Tab[] {
  const s = SERVER[slug];
  return ['overview', ...(s && 'sections' in s ? s.sections : []), 'site'];
}

export default function AppPage({ app, me, tab, setTab, onSaved, onAuthLost }: {
  app: App; me: Me; tab: Tab; setTab: (t: Tab) => void; onSaved: (a: App) => void; onAuthLost: () => void;
}) {
  const tabs = tabsFor(app.slug);
  const connected = me.connected.includes(app.slug);
  return (
    <div style={{ ['--c' as string]: app.color }}>
      <div className="adm-app-head">
        <img src={app.icon} alt="" width={56} height={56} />
        <div>
          <h1>{app.name}</h1>
          <div className="adm-badges">
            <span className={`pill ${app.status}`}>{STATUS[app.status]}</span>
            <span className={`adm-dot ${app.visible ? 'on' : ''}`}>{app.visible ? 'Saytda' : 'Saytda gizli'}</span>
            {app.platforms.map((p) => <span key={p} className="adm-dot">{p}</span>)}
          </div>
        </div>
      </div>

      <nav className="adm-subtabs" aria-label={`${app.name} bölmələri`}>
        {tabs.map((t) => (
          <button key={t} type="button" className={t === tab ? 'on' : ''} aria-current={t === tab ? 'page' : undefined} onClick={() => setTab(t)}>{TAB_LABEL[t]}</button>
        ))}
      </nav>

      {tab === 'overview' && <AppOverview app={app} me={me} connected={connected} onAuthLost={onAuthLost} />}
      {tab === 'users' && (connected ? <Users slug={app.slug} onAuthLost={onAuthLost} /> : <NotConnected slug={app.slug} />)}
      {tab === 'shop' && (connected ? <Shop slug={app.slug} onAuthLost={onAuthLost} /> : <NotConnected slug={app.slug} />)}
      {tab === 'site' && <Editor app={app} onSaved={onSaved} onAuthLost={onAuthLost} />}
    </div>
  );
}

function NotConnected({ slug }: { slug: string }) {
  const s = SERVER[slug];
  if (s && 'none' in s) return <p className="adm-note">{s.none}</p>;
  const env = slug.toUpperCase();
  return (
    <p className="adm-note">
      {slug === 'vyntro' ? 'Vyntro' : slug} serveri hələ panelə qoşulmayıb. Serverdə <code>/etc/fidigital.env</code> faylına <code>{env}_ADMIN_URL</code> və <code>{env}_ADMIN_KEY</code> yaz, sonra <code>systemctl restart fidigital</code>.
    </p>
  );
}

/* ---------- overview ---------- */

type RemoteOverview = {
  users: { total: number; verified: number; newToday: number; new7: number; new30: number; active1: number; active7: number; active30: number };
  signups: { day: string; count: number }[];
  providers: Record<string, number>;
  ai: { month: string; byFeature: Record<string, number>; users: number; history: { month: string; feature: string; count: number }[] };
  referrals: { codes: number; redemptions: number; offerCodes: { kind: string; platform: string; total: number; assigned: number }[] };
  shop: { total: number; active: number };
};

function AppOverview({ app, me, connected, onAuthLost }: { app: App; me: Me; connected: boolean; onAuthLost: () => void }) {
  const [days, setDays] = useState(30);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [remote, setRemote] = useState<RemoteOverview | null>(null);
  const [remoteError, setRemoteError] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let live = true;
    api<{ rows: Row[] }>(`/stats?days=${days}`)
      .then((s) => { if (live) setRows(s.rows.filter((r) => r.slug === app.slug)); })
      .catch((e) => { if (e instanceof AuthError) onAuthLost(); });
    return () => { live = false; };
  }, [app.slug, days, reload, onAuthLost]);

  useEffect(() => {
    if (!connected) return;
    let live = true;
    setRemoteError('');
    api<RemoteOverview>(`/remote/${app.slug}/overview?days=${days}`)
      .then((d) => { if (live) setRemote(d); })
      .catch((e) => { if (e instanceof AuthError) onAuthLost(); else if (live) setRemoteError(e.message); });
    return () => { live = false; };
  }, [app.slug, connected, days, onAuthLost]);

  const dayList = useMemo(() => lastDays(days), [days]);
  const downloads = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rows ?? []) m.set(r.day, (m.get(r.day) ?? 0) + r.downloads);
    return dayList.map((d) => ({ label: d.slice(5), value: m.get(d) ?? 0 }));
  }, [rows, dayList]);

  const dl = (rows ?? []).reduce((s, r) => s + r.downloads, 0);
  const rev = (rows ?? []).reduce((s, r) => s + r.proceeds, 0);
  const manual = (rows ?? []).filter((r) => r.source === 'manual').sort((x, y) => y.day.localeCompare(x.day));
  const server = SERVER[app.slug];

  return (
    <>
      <div className="adm-head adm-head-row">
        <p className="adm-muted">Son {days} gün</p>
        <PeriodSelect days={days} setDays={setDays} />
      </div>

      {remote && (
        <div className="adm-kpis adm-kpis-4">
          <Kpi label="Hesablar" value={fmtInt(remote.users.total)} sub={`bu gün +${fmtInt(remote.users.newToday)}`} />
          <Kpi label="Yeni (7 gün)" value={fmtInt(remote.users.new7)} sub={`30 gündə ${fmtInt(remote.users.new30)}`} />
          <Kpi label="Aktiv (7 gün)" value={fmtInt(remote.users.active7)} sub={`bu gün ${fmtInt(remote.users.active1)} · 30 gündə ${fmtInt(remote.users.active30)}`} />
          <Kpi label="AI sorğuları" value={fmtInt(Object.values(remote.ai.byFeature).reduce((s, n) => s + n, 0))} sub={`bu ay, ${fmtInt(remote.ai.users)} nəfər`} />
        </div>
      )}

      <div className="adm-kpis adm-kpis-2">
        <Kpi label="Yükləmələr" value={fmtInt(dl)} sub={me.appstore && app.appleId ? 'App Store + əl ilə' : 'əl ilə yazılan'} />
        <Kpi label="Gəlir" value={fmtUsd(rev)} sub="əl ilə yazılan" />
      </div>

      <div className="adm-two">
        <Card title="Gündəlik yükləmələr">
          <Bars points={downloads} color={app.color} unit="yükləmə" empty={app.appleId || !me.appstore ? undefined : 'Apple ID yazılmayıb (Sayt kartı bölməsində).'} />
        </Card>
        {remote && (
          <Card title="Yeni hesablar">
            <Bars points={remote.signups.map((s) => ({ label: s.day.slice(5), value: s.count }))} color={app.color} unit="qeydiyyat" />
          </Card>
        )}
      </div>

      {remoteError && <p className="adm-note adm-error">Serverdən məlumat gəlmədi: {remoteError}</p>}
      {!connected && server && <NotConnected slug={app.slug} />}

      {remote && (
        <div className="adm-two">
          <Card title="Giriş üsulları">
            <Split color={app.color} rows={Object.entries(remote.providers).map(([k, v]) => ({ label: PROVIDER[k] ?? k, value: v }))} />
            <p className="adm-muted adm-small">E-poçtu təsdiqlənmiş: {fmtInt(remote.users.verified)}</p>
          </Card>
          <Card title={`AI istifadəsi · ${remote.ai.month}`}>
            {Object.keys(remote.ai.byFeature).length
              ? <Split color={app.color} rows={Object.entries(remote.ai.byFeature).map(([k, v]) => ({ label: FEATURE[k] ?? k, value: v }))} />
              : <p className="adm-muted adm-small">Bu ay AI istifadə olunmayıb.</p>}
            <AiHistory history={remote.ai.history} />
          </Card>
          <Card title="Referallar">
            <div className="adm-mini">
              <div><span>Dəvət kodları</span><b>{fmtInt(remote.referrals.codes)}</b></div>
              <div><span>İstifadə olunub</span><b>{fmtInt(remote.referrals.redemptions)}</b></div>
            </div>
            {remote.referrals.offerCodes.length ? (
              <table className="adm-table">
                <thead><tr><th>Təklif kodları</th><th>Platforma</th><th>Verilib</th><th>Qalıb</th></tr></thead>
                <tbody>
                  {remote.referrals.offerCodes.map((o) => (
                    <tr key={o.kind + o.platform}>
                      <td>{o.kind === 'invitee' ? 'Dəvət olunan' : 'Dəvət edən'}</td>
                      <td>{o.platform === 'ios' ? 'iOS' : 'Android'}</td>
                      <td>{fmtInt(o.assigned)}</td>
                      <td className={o.total - o.assigned < 10 ? 'adm-warn' : ''}>{fmtInt(o.total - o.assigned)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="adm-muted adm-small">Təklif kodu yüklənməyib.</p>}
          </Card>
          <Card title="Mağaza">
            <div className="adm-mini">
              <div><span>Aktiv məhsul</span><b>{fmtInt(remote.shop.active)}</b></div>
              <div><span>Cəmi</span><b>{fmtInt(remote.shop.total)}</b></div>
            </div>
          </Card>
        </div>
      )}

      <ManualForm apps={[app]} fixed={app.slug} onSaved={() => setReload((n) => n + 1)} onAuthLost={onAuthLost} />
      {manual.length > 0 && <ManualTable rows={manual} onChanged={() => setReload((n) => n + 1)} />}
    </>
  );
}

function AiHistory({ history }: { history: RemoteOverview['ai']['history'] }) {
  const months = [...new Set(history.map((h) => h.month))].slice(-6);
  if (months.length < 2) return null;
  const features = [...new Set(history.map((h) => h.feature))];
  const get = (m: string, f: string) => history.find((h) => h.month === m && h.feature === f)?.count ?? 0;
  return (
    <div className="adm-table-wrap">
      <table className="adm-table">
        <thead><tr><th>Ay</th>{features.map((f) => <th key={f}>{FEATURE[f] ?? f}</th>)}</tr></thead>
        <tbody>{months.slice().reverse().map((m) => <tr key={m}><td>{m}</td>{features.map((f) => <td key={f}>{fmtInt(get(m, f))}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

/* ---------- users ---------- */

type UserRow = { id: string; email: string | null; name: string | null; verified: boolean; createdAt: string; lastSeen: string | null; providers: string[]; aiThisMonth: number };
type UserDetail = {
  id: string; email: string | null; name: string | null; verified: boolean; hasPassword: boolean; createdAt: string;
  identities: { provider: string; email: string | null; createdAt: string }[];
  lastSeen: string | null; activeSessions: number;
  signIns: { provider: string; at: string }[];
  ai: { month: string; feature: string; count: number }[];
};

function Users({ slug, onAuthLost }: { slug: string; onAuthLost: () => void }) {
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: UserRow[]; total: number; pages: number } | null>(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => { setQuery(q.trim()); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    let live = true;
    const p = new URLSearchParams({ page: String(page), per: '25' });
    if (query) p.set('q', query);
    api<{ items: UserRow[]; total: number; pages: number }>(`/remote/${slug}/users?${p}`)
      .then((d) => { if (live) { setData(d); setError(''); } })
      .catch((e) => { if (e instanceof AuthError) onAuthLost(); else if (live) setError(e.message); });
    return () => { live = false; };
  }, [slug, page, query, onAuthLost]);

  return (
    <>
      <div className="adm-head adm-head-row">
        <p className="adm-muted">{data ? `${fmtInt(data.total)} hesab` : 'Yüklənir…'}</p>
        <input className="adm-search" type="search" placeholder="E-poçt, ad və ya ID ilə axtar" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Axtar" />
      </div>
      {error && <p className="adm-error">{error}</p>}
      {data && (
        <section className="adm-card adm-section">
          {data.items.length === 0 ? <p className="adm-muted">Heç kim tapılmadı.</p> : (
            <div className="adm-table-wrap">
              <table className="adm-table adm-table-click">
                <thead><tr><th>İstifadəçi</th><th>Giriş</th><th>Qeydiyyat</th><th>Son giriş</th><th>AI (bu ay)</th></tr></thead>
                <tbody>
                  {data.items.map((u) => (
                    <tr key={u.id} onClick={() => setOpen(u.id)} tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') setOpen(u.id); }}>
                      <td>
                        <div className="adm-user">
                          <span className="adm-avatar" aria-hidden="true">{(u.name || u.email || '?').slice(0, 1).toUpperCase()}</span>
                          <span><b>{u.name || '—'}</b><small>{u.email || 'e-poçt paylaşılmayıb'}{u.email && !u.verified ? ' · təsdiqlənməyib' : ''}</small></span>
                        </div>
                      </td>
                      <td>{u.providers.map((p) => PROVIDER[p] ?? p).join(', ')}</td>
                      <td>{fmtDate(u.createdAt)}</td>
                      <td>{fmtAgo(u.lastSeen)}</td>
                      <td>{fmtInt(u.aiThisMonth)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {data.pages > 1 && (
            <div className="adm-pager">
              <button type="button" className="adm-link" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Əvvəlki</button>
              <span className="adm-muted adm-small">{page} / {data.pages}</span>
              <button type="button" className="adm-link" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Növbəti →</button>
            </div>
          )}
        </section>
      )}
      {open && <UserDrawer slug={slug} id={open} onClose={() => setOpen(null)} onAuthLost={onAuthLost} />}
    </>
  );
}

function UserDrawer({ slug, id, onClose, onAuthLost }: { slug: string; id: string; onClose: () => void; onAuthLost: () => void }) {
  const [u, setU] = useState<UserDetail | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api<UserDetail>(`/remote/${slug}/users/${id}`)
      .then(setU)
      .catch((e) => (e instanceof AuthError ? onAuthLost() : setError(e.message)));
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [slug, id, onClose, onAuthLost]);

  return (
    <div className="adm-drawer-bg" onClick={onClose}>
      <aside className="adm-drawer" role="dialog" aria-modal="true" aria-label="İstifadəçi" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="adm-link adm-drawer-x" onClick={onClose} aria-label="Bağla">✕</button>
        {error && <p className="adm-error">{error}</p>}
        {!u && !error && <p className="adm-muted">Yüklənir…</p>}
        {u && (
          <>
            <div className="adm-user adm-user-lg">
              <span className="adm-avatar" aria-hidden="true">{(u.name || u.email || '?').slice(0, 1).toUpperCase()}</span>
              <span><b>{u.name || '—'}</b><small>{u.email || 'e-poçt paylaşılmayıb'}</small></span>
            </div>
            <dl className="adm-dl">
              <dt>Qeydiyyat</dt><dd>{fmtDate(u.createdAt)}</dd>
              <dt>Son giriş</dt><dd>{fmtAgo(u.lastSeen)}</dd>
              <dt>E-poçt</dt><dd>{u.email ? (u.verified ? 'Təsdiqlənib' : 'Təsdiqlənməyib') : '—'}</dd>
              <dt>Parol</dt><dd>{u.hasPassword ? 'Var' : 'Yoxdur'}</dd>
              <dt>Aktiv sessiyalar</dt><dd>{fmtInt(u.activeSessions)}</dd>
              <dt>ID</dt><dd className="adm-mono">{u.id}</dd>
            </dl>
            {u.identities.length > 0 && (
              <>
                <h3>Bağlı hesablar</h3>
                <ul className="adm-list">{u.identities.map((i) => <li key={i.provider}>{PROVIDER[i.provider] ?? i.provider}{i.email ? ` · ${i.email}` : ''}<small>{fmtDate(i.createdAt)}</small></li>)}</ul>
              </>
            )}
            <h3>AI istifadəsi</h3>
            {u.ai.length ? (
              <ul className="adm-list">{u.ai.map((a) => <li key={a.month + a.feature}>{a.month} · {FEATURE[a.feature] ?? a.feature}<small>{fmtInt(a.count)}</small></li>)}</ul>
            ) : <p className="adm-muted adm-small">İstifadə etməyib.</p>}
            <h3>Son girişlər</h3>
            {u.signIns.length ? (
              <ul className="adm-list">{u.signIns.slice(0, 10).map((s, i) => <li key={i}>{PROVIDER[s.provider] ?? s.provider}<small>{fmtAgo(s.at)}</small></li>)}</ul>
            ) : <p className="adm-muted adm-small">Yoxdur.</p>}
          </>
        )}
      </aside>
    </div>
  );
}

/* ---------- shop ---------- */

type Product = { id: string; category: string; partner: string; title: string; price: string | null; imageUrl: string | null; url: string; regions: string[] | null; active: boolean };

function Shop({ slug, onAuthLost }: { slug: string; onAuthLost: () => void }) {
  const [items, setItems] = useState<Product[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api<{ items: Product[] }>(`/remote/${slug}/shop`)
      .then((d) => setItems(d.items))
      .catch((e) => (e instanceof AuthError ? onAuthLost() : setError(e.message)));
  }, [slug, onAuthLost]);

  async function toggle(p: Product) {
    setItems((xs) => xs?.map((x) => (x.id === p.id ? { ...x, active: !p.active } : x)) ?? null);
    try {
      await api(`/remote/${slug}/shop/${encodeURIComponent(p.id)}`, { method: 'PATCH', body: JSON.stringify({ active: !p.active }) });
    } catch (e) {
      if (e instanceof AuthError) return onAuthLost();
      setItems((xs) => xs?.map((x) => (x.id === p.id ? { ...x, active: p.active } : x)) ?? null);
      setError((e as Error).message);
    }
  }

  if (error && !items) return <p className="adm-error">{error}</p>;
  if (!items) return <p className="adm-muted">Yüklənir…</p>;
  return (
    <>
      <p className="adm-muted adm-head">Tətbiqdəki mağaza məhsulları. Söndürülən məhsul tətbiqdə görünmür. Yeni məhsullar serverdə <code>import-shop</code> əmri ilə əlavə olunur.</p>
      {error && <p className="adm-error">{error}</p>}
      {items.length === 0 ? <p className="adm-note">Mağazada məhsul yoxdur.</p> : (
        <div className="adm-grid">
          {items.map((p) => (
            <div key={p.id} className={`adm-card adm-product${p.active ? '' : ' off'}`}>
              {p.imageUrl ? <img src={p.imageUrl} alt="" loading="lazy" /> : <span className="adm-product-ph" aria-hidden="true" />}
              <div className="adm-product-text">
                <b>{p.title}</b>
                <small>{p.partner} · {p.category}{p.price ? ` · ${p.price}` : ''}</small>
                {p.regions && <small>Ölkələr: {p.regions.join(', ')}</small>}
              </div>
              <label className="adm-switch">
                <input type="checkbox" checked={p.active} onChange={() => toggle(p)} />
                <span>{p.active ? 'Görünür' : 'Gizli'}</span>
              </label>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
