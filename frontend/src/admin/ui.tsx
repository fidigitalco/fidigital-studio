import { useState, type ReactNode } from 'react';

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="adm-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Kpi({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="adm-card adm-kpi">
      <span>{label}</span>
      <strong>{value}</strong>
      {sub && <small>{sub}</small>}
    </div>
  );
}

export function Card({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="adm-card adm-section">
      <div className="adm-section-head">
        <h2>{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** One series over time: thin bars from the baseline, the hovered bar's value in the header. */
export function Bars({ points, color, unit, empty }: { points: { label: string; value: number }[]; color: string; unit: string; empty?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(0, ...points.map((p) => p.value));
  const total = points.reduce((s, p) => s + p.value, 0);
  const w = 100 / Math.max(1, points.length);
  const shown = hover === null ? null : points[hover];
  return (
    <div className="adm-bars" style={{ ['--c' as string]: color }}>
      <div className="adm-bars-read" aria-live="polite">
        {shown ? <><b>{shown.value.toLocaleString('az-AZ')}</b> {unit} · {shown.label}</> : <><b>{total.toLocaleString('az-AZ')}</b> {unit} cəmi</>}
      </div>
      {max === 0 ? (
        <p className="adm-muted adm-small adm-bars-empty">{empty ?? 'Bu dövrdə məlumat yoxdur.'}</p>
      ) : (
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" onMouseLeave={() => setHover(null)} role="img"
          aria-label={`${unit}: ${points.map((p) => `${p.label} ${p.value}`).join(', ')}`}>
          <line x1="0" y1="39.5" x2="100" y2="39.5" className="base" />
          {points.map((p, i) => {
            const h = (p.value / max) * 37;
            return (
              <g key={p.label} onMouseEnter={() => setHover(i)} onTouchStart={() => setHover(i)}>
                <rect className="hit" x={i * w} width={w} y={0} height={40} />
                {p.value > 0 && <rect className={`bar${hover === i ? ' on' : ''}`} x={i * w + w * 0.18} width={w * 0.64} y={39.5 - h} height={h} />}
              </g>
            );
          })}
        </svg>
      )}
      {points.length > 1 && (
        <div className="adm-bars-axis"><span>{points[0].label}</span><span>{points[points.length - 1].label}</span></div>
      )}
    </div>
  );
}

/** Parts of a whole as labelled rows (sign-in methods, features). */
export function Split({ rows, color }: { rows: { label: string; value: number }[]; color: string }) {
  const total = rows.reduce((s, r) => s + r.value, 0) || 1;
  return (
    <div className="adm-split" style={{ ['--c' as string]: color }}>
      {rows.map((r) => (
        <div key={r.label} className="adm-split-row">
          <span className="adm-split-label">{r.label}</span>
          <span className="adm-split-track"><i style={{ width: `${(r.value / total) * 100}%` }} /></span>
          <span className="adm-split-val">{r.value.toLocaleString('az-AZ')}</span>
        </div>
      ))}
    </div>
  );
}
