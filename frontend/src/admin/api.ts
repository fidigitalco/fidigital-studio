// Types and the fetch helper for /api/admin.

export type Status = 'live' | 'beta' | 'building';
export type Texts = { category: string; statusLine: string; tagline: string; summary: string; body: string; features: string[] };
export type App = {
  slug: string;
  name: string;
  icon: string;
  color: string;
  group: 'apps' | 'games';
  status: Status;
  visible: boolean;
  appleId: string;
  playId: string;
  platforms: string[];
  stack: string[];
  links: { web?: string; appStore?: string; googlePlay?: string };
  en: Texts;
  az: Texts;
};
export type Row = { slug: string; day: string; source: 'appstore' | 'manual'; downloads: number; proceeds: number };
export type Me = { appstore: boolean; connected: string[] };

// What each app's own server offers the panel (backend/app/remote.py ROUTES),
// and why an app has no such section.
export const SERVER: Record<string, { sections: ('users' | 'shop')[] } | { none: string }> = {
  vyntro: { sections: ['users', 'shop'] },
  safetalk: { none: 'SafeTalk-ın serveri var, amma admin API-si hələ yazılmayıb.' },
  devpulse: { none: 'DevPulse-un serveri var, amma admin API-si hələ yazılmayıb.' },
  droplio: { none: 'Droplio oyun hadisələrini games serverinə göndərir, amma admin API-si hələ yazılmayıb.' },
  jellypebble: { none: 'JellyPebble-ın serveri yoxdur: oyun tam telefonda işləyir.' },
  foltiva: { none: 'Foltiva-nın serveri yoxdur: bütün kartlar telefonda qalır.' },
};

export const STATUS: Record<Status, string> = { live: 'Yayımda', beta: 'Beta', building: 'Hazırlanır' };

export class AuthError extends Error {}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(`/api/admin${path}`, {
    credentials: 'same-origin',
    ...init,
    headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
  });
  if (r.status === 401) throw new AuthError();
  if (!r.ok) {
    const d = await r.json().catch(() => null);
    throw new Error(typeof d?.detail === 'string' ? d.detail : `Xəta ${r.status}`);
  }
  return r.json();
}

export const fmtInt = (n: number) => n.toLocaleString('az-AZ');
export const fmtUsd = (n: number) => `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
export const isoDay = (d: Date) => d.toISOString().slice(0, 10);

export function lastDays(days: number): string[] {
  const out: string[] = [];
  const now = Date.now();
  for (let i = days; i >= 1; i--) out.push(isoDay(new Date(now - i * 864e5)));
  return out;
}

// Browsers have patchy Azerbaijani month names, so they are spelled out here.
const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avq', 'sen', 'okt', 'noy', 'dek'];

export function fmtDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function fmtAgo(iso: string | null | undefined): string {
  if (!iso) return 'heç vaxt';
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} dəq əvvəl`;
  if (s < 86400) return `${Math.round(s / 3600)} saat əvvəl`;
  if (s < 86400 * 30) return `${Math.round(s / 86400)} gün əvvəl`;
  return fmtDate(iso);
}
