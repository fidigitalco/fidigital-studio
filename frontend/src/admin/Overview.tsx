import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { api, AuthError, fmtInt, fmtUsd, isoDay, lastDays, STATUS, type App, type Me, type Row } from './api';
import { Bars, Card, Field, Kpi } from './ui';

type RemoteUsers = { users: { total: number; new7: number; active7: number } };

/** All six apps at once: store numbers, users where a server is connected, hand-entered rows. */
export default function Overview({ apps, me, open, onAuthLost }: { apps: App[]; me: Me; open: (slug: string) => void; onAuthLost: () => void }) {
  const [days, setDays] = useState(30);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [remote, setRemote] = useState<Record<string, RemoteUsers | 'error'>>({});
  const [error, setError] = useState('');
  const [syncMsg, setSyncMsg] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let live = true;
    api<{ rows: Row[] }>(`/stats?days=${days}`)
      .then((s) => { if (live) { setRows(s.rows); setError(''); } })
      .catch((e) => { if (e instanceof AuthError) onAuthLost(); else if (live) setError(e.message); });
    return () => { live = false; };
  }, [days, reload, onAuthLost]);

  useEffect(() => {
    for (const slug of me.connected) {
      api<RemoteUsers>(`/remote/${slug}/overview`)
        .then((d) => setRemote((r) => ({ ...r, [slug]: d })))
        .catch(() => setRemote((r) => ({ ...r, [slug]: 'error' })));
    }
  }, [me.connected]);

  async function sync() {
    setSyncing(true);
    setSyncMsg('');
    try {
      const d = await api<{ days: number; apps: number }>('/sync', { method: 'POST' });
      setSyncMsg(d.apps ? `App Store: ${d.days} yeni gün oxundu.` : 'Heç bir tətbiqə Apple ID yazılmayıb (Sayt kartı bölməsində).');
      setReload((n) => n + 1);
    } catch (e) {
      if (e instanceof AuthError) return onAuthLost();
      setSyncMsg((e as Error).message);
    } finally {
      setSyncing(false);
    }
  }

  const dayList = useMemo(() => lastDays(days), [days]);
  const per = useMemo(() => {
    const m = new Map<string, { downloads: number; proceeds: number }>();
    for (const a of apps) m.set(a.slug, { downloads: 0, proceeds: 0 });
    for (const r of rows ?? []) {
      const e = m.get(r.slug);
      if (e) { e.downloads += r.downloads; e.proceeds += r.proceeds; }
    }
    return m;
  }, [apps, rows]);
  const byDay = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rows ?? []) m.set(r.day, (m.get(r.day) ?? 0) + r.downloads);
    return dayList.map((d) => ({ label: d.slice(5), value: m.get(d) ?? 0 }));
  }, [rows, dayList]);

  if (error) return <p className="adm-error">{error}</p>;
  if (!rows) return <p className="adm-muted">Yüklənir…</p>;

  const totalDl = [...per.values()].reduce((s, e) => s + e.downloads, 0);
  const totalRev = [...per.values()].reduce((s, e) => s + e.proceeds, 0);
  const totalUsers = Object.values(remote).reduce((s, r) => s + (r === 'error' ? 0 : r.users.total), 0);
  const manual = rows.filter((r) => r.source === 'manual').sort((x, y) => y.day.localeCompare(x.day));
  const nameOf = (slug: string) => apps.find((a) => a.slug === slug)?.name ?? slug;

  return (
    <>
      <div className="adm-head adm-head-row">
        <div>
          <h1>Ümumi baxış</h1>
          <p className="adm-muted">fidigital-studio-nun 6 tətbiqi, son {days} gün.</p>
        </div>
        <div className="adm-actions">
          <PeriodSelect days={days} setDays={setDays} />
          {me.appstore && <button type="button" className="adm-btn" onClick={sync} disabled={syncing}>{syncing ? 'Yenilənir…' : 'App Store-dan yenilə'}</button>}
        </div>
      </div>

      {syncMsg && <p className="adm-note" role="status">{syncMsg}</p>}
      {!me.appstore && (
        <p className="adm-note">App Store Connect hələ serverə qoşulmayıb. Hələlik yükləmə və gəliri aşağıdan əl ilə yaz. Qoşulandan sonra yükləmələr avtomatik gələcək.</p>
      )}

      <div className="adm-kpis adm-kpis-3">
        <Kpi label="Yükləmələr" value={fmtInt(totalDl)} sub={`son ${days} gün`} />
        <Kpi label="Gəlir" value={fmtUsd(totalRev)} sub={`son ${days} gün`} />
        <Kpi label="Hesablar" value={me.connected.length ? fmtInt(totalUsers) : '—'} sub={me.connected.length ? 'qoşulmuş serverlərdə' : 'heç bir server qoşulmayıb'} />
      </div>

      <Card title="Gündəlik yükləmələr">
        <Bars points={byDay} color="var(--accent)" unit="yükləmə" />
      </Card>

      <div className="adm-grid adm-gap-top">
        {apps.map((a) => {
          const e = per.get(a.slug)!;
          const r = remote[a.slug];
          return (
            <button key={a.slug} type="button" className="adm-card adm-stat" style={{ ['--c' as string]: a.color }} onClick={() => open(a.slug)}>
              <span className="adm-stat-head">
                <img src={a.icon} alt="" width={40} height={40} />
                <span>
                  <strong>{a.name}</strong>
                  <span className="adm-badges">
                    <span className={`pill ${a.status}`}>{STATUS[a.status]}</span>
                    {!a.visible && <span className="adm-dot">Saytda gizli</span>}
                  </span>
                </span>
              </span>
              <span className="adm-stat-nums">
                <span><span>Yükləmə</span><b>{fmtInt(e.downloads)}</b></span>
                <span><span>Gəlir</span><b>{fmtUsd(e.proceeds)}</b></span>
                <span><span>Hesablar</span><b>{r && r !== 'error' ? fmtInt(r.users.total) : '—'}</b></span>
              </span>
              {r && r !== 'error' && <span className="adm-muted adm-small">Son 7 gün: +{fmtInt(r.users.new7)} yeni, {fmtInt(r.users.active7)} aktiv</span>}
              {r === 'error' && <span className="adm-error adm-small">Serverə qoşulmaq alınmadı</span>}
            </button>
          );
        })}
      </div>

      <ManualForm apps={apps} onSaved={() => setReload((n) => n + 1)} onAuthLost={onAuthLost} />
      {manual.length > 0 && <ManualTable rows={manual} nameOf={nameOf} onChanged={() => setReload((n) => n + 1)} />}
    </>
  );
}

export function PeriodSelect({ days, setDays }: { days: number; setDays: (n: number) => void }) {
  return (
    <select value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Dövr">
      <option value={7}>7 gün</option>
      <option value={30}>30 gün</option>
      <option value={90}>90 gün</option>
      <option value={365}>1 il</option>
    </select>
  );
}

export function ManualForm({ apps, fixed, onSaved, onAuthLost }: { apps: App[]; fixed?: string; onSaved: () => void; onAuthLost: () => void }) {
  const [slug, setSlug] = useState(fixed ?? apps[0]?.slug ?? '');
  const [day, setDay] = useState(isoDay(new Date(Date.now() - 864e5)));
  const [downloads, setDownloads] = useState('');
  const [proceeds, setProceeds] = useState('');
  const [msg, setMsg] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMsg('');
    try {
      await api(`/stats/${slug}`, { method: 'PUT', body: JSON.stringify({ day, downloads: Number(downloads || 0), proceeds: Number(proceeds || 0) }) });
      setDownloads('');
      setProceeds('');
      setMsg('Əlavə olundu.');
      onSaved();
    } catch (err) {
      if (err instanceof AuthError) return onAuthLost();
      setMsg((err as Error).message);
    }
  }

  return (
    <form className="adm-card adm-section adm-gap-top" onSubmit={submit}>
      <h2>Əl ilə əlavə et</h2>
      <p className="adm-muted adm-small">Google Play, gəlir və ya başqa mənbədən olan rəqəmlər üçün. Eyni gün və tətbiq üçün yenidən yazsan, köhnəsini əvəz edir.</p>
      <div className={`adm-row ${fixed ? 'adm-row-3' : 'adm-row-4'}`}>
        {!fixed && (
          <Field label="Tətbiq">
            <select value={slug} onChange={(e) => setSlug(e.target.value)}>
              {apps.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}
            </select>
          </Field>
        )}
        <Field label="Tarix"><input type="date" value={day} onChange={(e) => setDay(e.target.value)} required /></Field>
        <Field label="Yükləmə"><input type="number" min={0} inputMode="numeric" value={downloads} onChange={(e) => setDownloads(e.target.value)} /></Field>
        <Field label="Gəlir ($)"><input type="number" min={0} step="0.01" inputMode="decimal" value={proceeds} onChange={(e) => setProceeds(e.target.value)} /></Field>
      </div>
      <div className="adm-save">
        {msg && <p className="adm-muted" role="status">{msg}</p>}
        <button className="adm-btn" type="submit" disabled={!slug || (!downloads && !proceeds)}>Əlavə et</button>
      </div>
    </form>
  );
}

export function ManualTable({ rows, nameOf, onChanged }: { rows: Row[]; nameOf?: (s: string) => string; onChanged: () => void }) {
  return (
    <Card title="Əl ilə yazılanlar">
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead><tr><th>Tarix</th>{nameOf && <th>Tətbiq</th>}<th>Yükləmə</th><th>Gəlir</th><th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={`${r.slug}-${r.day}`}>
                <td>{r.day}</td>
                {nameOf && <td>{nameOf(r.slug)}</td>}
                <td>{fmtInt(r.downloads)}</td>
                <td>{fmtUsd(r.proceeds)}</td>
                <td className="adm-td-end">
                  <button type="button" className="adm-link adm-danger" onClick={async () => {
                    if (!confirm(`${r.day} tarixli yazı silinsin?`)) return;
                    await api(`/stats/${r.slug}/${r.day}`, { method: 'DELETE' }).catch(() => {});
                    onChanged();
                  }}>Sil</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
