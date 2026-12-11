import { useState, type FormEvent } from 'react';
import { api, AuthError, STATUS, type App, type Status, type Texts } from './api';
import { Field } from './ui';

const lines = (s: string) => s.split('\n');
const commas = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);

/** How the app appears on the public site, plus its store IDs. */
export default function Editor({ app, onSaved, onAuthLost }: { app: App; onSaved: (a: App) => void; onAuthLost: () => void }) {
  const [a, setA] = useState<App>(app);
  const [platforms, setPlatforms] = useState(app.platforms.join(', '));
  const [stack, setStack] = useState(app.stack.join(', '));
  const [features, setFeatures] = useState({ az: app.az.features.join('\n'), en: app.en.features.join('\n') });
  const [lang, setLang] = useState<'az' | 'en'>('az');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof App>(k: K, v: App[K]) => setA((x) => ({ ...x, [k]: v }));
  const setText = (k: keyof Texts, v: string) => setA((x) => ({ ...x, [lang]: { ...x[lang], [k]: v } }));
  const setLink = (k: 'web' | 'appStore' | 'googlePlay', v: string) => setA((x) => ({ ...x, links: { ...x.links, [k]: v } }));

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const body = {
      name: a.name, color: a.color, group: a.group, status: a.status, visible: a.visible,
      appleId: a.appleId.trim(), playId: a.playId.trim(),
      platforms: commas(platforms), stack: commas(stack),
      links: { web: a.links.web ?? '', appStore: a.links.appStore ?? '', googlePlay: a.links.googlePlay ?? '' },
      az: { ...a.az, features: lines(features.az) },
      en: { ...a.en, features: lines(features.en) },
    };
    try {
      const d = await api<{ app: App }>(`/apps/${a.slug}`, { method: 'PUT', body: JSON.stringify(body) });
      onSaved(d.app);
      setA(d.app);
      setMsg({ ok: true, text: 'Yadda saxlandı. Saytda dərhal görünür.' });
    } catch (err) {
      if (err instanceof AuthError) return onAuthLost();
      setMsg({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  const t = a[lang];
  return (
    <form className="adm-editor" onSubmit={save}>
      <section className="adm-card adm-section">
        <h2>Əsas</h2>
        <label className="adm-switch">
          <input type="checkbox" checked={a.visible} onChange={(e) => set('visible', e.target.checked)} />
          <span>Saytda göstər</span>
        </label>
        <div className="adm-row">
          <Field label="Ad"><input value={a.name} onChange={(e) => set('name', e.target.value)} required maxLength={80} /></Field>
          <Field label="Rəng">
            <span className="adm-color">
              <input type="color" value={a.color} onChange={(e) => set('color', e.target.value.toUpperCase())} aria-label="Rəng seç" />
              <input value={a.color} onChange={(e) => set('color', e.target.value)} pattern="#[0-9A-Fa-f]{6}" />
            </span>
          </Field>
        </div>
        <div className="adm-row">
          <Field label="Status">
            <select value={a.status} onChange={(e) => set('status', e.target.value as Status)}>
              {(Object.keys(STATUS) as Status[]).map((s) => <option key={s} value={s}>{STATUS[s]}</option>)}
            </select>
          </Field>
          <Field label="Bölmə">
            <select value={a.group} onChange={(e) => set('group', e.target.value as App['group'])}>
              <option value="apps">Tətbiqlər</option>
              <option value="games">Oyunlar</option>
            </select>
          </Field>
        </div>
        <div className="adm-row">
          <Field label="Platformalar" hint="Vergüllə: iOS, Android"><input value={platforms} onChange={(e) => setPlatforms(e.target.value)} /></Field>
          <Field label="Texnologiyalar" hint="Vergüllə"><input value={stack} onChange={(e) => setStack(e.target.value)} /></Field>
        </div>
      </section>

      <section className="adm-card adm-section">
        <h2>Mağaza linkləri</h2>
        <p className="adm-muted adm-small">Boş qalan link saytda göstərilmir. Hər biri https:// ilə başlamalıdır.</p>
        <Field label="App Store"><input type="url" value={a.links.appStore ?? ''} onChange={(e) => setLink('appStore', e.target.value)} placeholder="https://apps.apple.com/app/id…" /></Field>
        <Field label="Google Play"><input type="url" value={a.links.googlePlay ?? ''} onChange={(e) => setLink('googlePlay', e.target.value)} placeholder="https://play.google.com/store/apps/details?id=…" /></Field>
        <Field label="Veb sayt"><input type="url" value={a.links.web ?? ''} onChange={(e) => setLink('web', e.target.value)} placeholder="https://…" /></Field>
        <div className="adm-row">
          <Field label="Apple ID" hint="App Store linkindəki rəqəm. Yükləmə statistikası bununla gəlir.">
            <input inputMode="numeric" value={a.appleId} onChange={(e) => set('appleId', e.target.value.replace(/\D/g, ''))} placeholder="6799036939" />
          </Field>
          <Field label="Google Play paket adı"><input value={a.playId} onChange={(e) => set('playId', e.target.value)} placeholder="com.fidigital…" /></Field>
        </div>
      </section>

      <section className="adm-card adm-section">
        <div className="adm-section-head">
          <h2>Mətnlər</h2>
          <div className="lang" role="group" aria-label="Dil">
            {(['az', 'en'] as const).map((l) => (
              <button key={l} type="button" className={l === lang ? 'on' : ''} aria-pressed={l === lang} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
            ))}
          </div>
        </div>
        <div className="adm-row">
          <Field label="Kateqoriya"><input value={t.category} onChange={(e) => setText('category', e.target.value)} maxLength={120} /></Field>
          <Field label="Status sətri"><input value={t.statusLine} onChange={(e) => setText('statusLine', e.target.value)} maxLength={200} /></Field>
        </div>
        <Field label="Şüar"><input value={t.tagline} onChange={(e) => setText('tagline', e.target.value)} maxLength={200} /></Field>
        <Field label="Qısa təsvir"><textarea rows={3} value={t.summary} onChange={(e) => setText('summary', e.target.value)} maxLength={600} /></Field>
        <Field label="Ətraflı mətn"><textarea rows={5} value={t.body} onChange={(e) => setText('body', e.target.value)} maxLength={3000} /></Field>
        <Field label="Nə edir" hint="Hər sətir bir xüsusiyyət">
          <textarea rows={6} value={features[lang]} onChange={(e) => setFeatures({ ...features, [lang]: e.target.value })} />
        </Field>
      </section>

      <div className="adm-save">
        {msg && <p className={msg.ok ? 'adm-ok' : 'adm-error'} role="status">{msg.text}</p>}
        <button className="adm-btn" type="submit" disabled={busy}>{busy ? 'Saxlanılır…' : 'Yadda saxla'}</button>
      </div>
    </form>
  );
}
