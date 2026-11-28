export type Lang = 'en' | 'az';

export const T = {
  en: {
    title: 'Apps and games by fidigital',
    lead: 'Everything I make, in one place. Pick a section, read what each one does and download it.',
    tabs: { apps: 'Apps', games: 'Games' },
    status: { live: 'Available', beta: 'Beta', building: 'In development' },
    more: 'Details',
    less: 'Hide details',
    features: 'What it does',
    stack: 'Built with',
    get: { web: 'Open website', appStore: 'App Store', googlePlay: 'Google Play' },
    soon: 'Not in the stores yet. Coming soon.',
    empty: 'Nothing here yet. Coming soon.',
    error: 'Could not load the list. Refresh the page.',
    footer: 'Made by fidigital',
  },
  az: {
    title: 'fidigital tətbiq və oyunları',
    lead: 'Hazırladığım hər şey bir yerdə. Bölməni seç, hər birinin nə etdiyini oxu və yüklə.',
    tabs: { apps: 'Tətbiqlər', games: 'Oyunlar' },
    status: { live: 'Mövcuddur', beta: 'Beta', building: 'Hazırlanır' },
    more: 'Ətraflı',
    less: 'Gizlət',
    features: 'Nə edir',
    stack: 'Texnologiyalar',
    get: { web: 'Sayta keç', appStore: 'App Store', googlePlay: 'Google Play' },
    soon: 'Hələ mağazalarda deyil. Tezliklə.',
    empty: 'Hələ burada heç nə yoxdur. Tezliklə.',
    error: 'Siyahı yüklənmədi. Səhifəni yenilə.',
    footer: 'fidigital tərəfindən hazırlanıb',
  },
} as const;

export type Strings = (typeof T)[Lang];
