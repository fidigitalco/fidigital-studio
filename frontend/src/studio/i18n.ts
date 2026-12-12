export type Lang = 'en' | 'az';

export const T = {
  en: {
    nav: { work: 'Work', studio: 'Studio', contact: 'Contact' },
    hero: {
      eyebrow: 'Independent product studio',
      title1: 'Apps people',
      title2: 'actually keep.',
      body: 'fidigital designs, builds and ships mobile apps, AI features and games, from the first sketch to the store listing.',
      cta: 'See the work',
      cta2: 'Start a project',
    },
    stats: { products: 'products', platforms: 'platforms', inhouse: 'design to launch, in-house' },
    work: { title: 'Selected work', sub: 'Everything here is ours: designed, coded and run by the studio.', open: 'View project' },
    status: { live: 'Live', beta: 'Beta', building: 'In development' },
    kind: { app: 'App', game: 'Game' },
    detail: { features: 'What it does', stack: 'Built with', platforms: 'Platforms', close: 'Close', web: 'Website', appStore: 'App Store', googlePlay: 'Google Play', soon: 'Coming to the stores soon.' },
    studio: {
      title: 'What we do',
      items: [
        { t: 'Mobile apps', d: 'iOS and Android from one codebase with React Native and Expo, native where it counts: widgets, share sheets, notifications.' },
        { t: 'AI that earns its place', d: 'Summaries, search and assistants wired into the product, not bolted on, on Gemini and other models.' },
        { t: 'Backends and web', d: 'Python APIs with Django and FastAPI, React web apps and admin panels, deployed and monitored.' },
        { t: 'Games', d: 'Casual 3D games with real physics, generated and verified levels, and sound made in-house.' },
      ],
    },
    contact: {
      title: 'Have an idea?',
      sub: 'Tell us about it. Every message is read by the people who build the products.',
      name: 'Your name', email: 'Email', project: 'About', message: 'Message',
      general: 'A new project', send: 'Send message', sending: 'Sending…',
      ok: 'Thanks, your message is in. We will get back to you soon.',
      err: 'Could not send. Check the fields and try again.',
      slow: 'Too many messages in a minute. Try again shortly.',
    },
    footer: 'Made in-house by fidigital studio.',
  },
  az: {
    nav: { work: 'Layihələr', studio: 'Studiya', contact: 'Əlaqə' },
    hero: {
      eyebrow: 'Müstəqil məhsul studiyası',
      title1: 'İnsanların',
      title2: 'saxladığı tətbiqlər.',
      body: 'fidigital mobil tətbiqlər, AI funksiyaları və oyunlar dizayn edir, yazır və yayımlayır: ilk eskizdən mağaza səhifəsinə qədər.',
      cta: 'Layihələrə bax',
      cta2: 'Layihəyə başla',
    },
    stats: { products: 'məhsul', platforms: 'platforma', inhouse: 'dizayndan buraxılışa, öz komandamızla' },
    work: { title: 'Seçilmiş işlər', sub: 'Buradakıların hamısı bizimdir: studiyada dizayn edilib, yazılıb və idarə olunur.', open: 'Layihəyə bax' },
    status: { live: 'Yayımda', beta: 'Beta', building: 'Hazırlanır' },
    kind: { app: 'Tətbiq', game: 'Oyun' },
    detail: { features: 'Nə edir', stack: 'Texnologiyalar', platforms: 'Platformalar', close: 'Bağla', web: 'Sayt', appStore: 'App Store', googlePlay: 'Google Play', soon: 'Tezliklə mağazalarda.' },
    studio: {
      title: 'Nə edirik',
      items: [
        { t: 'Mobil tətbiqlər', d: 'React Native və Expo ilə bir koddan iOS və Android; lazım olan yerdə native: vidcetlər, paylaşma menyusu, bildirişlər.' },
        { t: 'Yerində olan AI', d: 'Xülasə, axtarış və köməkçilər məhsulun içində işləyir, sonradan yapışdırılmır: Gemini və digər modellərlə.' },
        { t: 'Backend və veb', d: 'Django və FastAPI ilə Python API-lər, React veb tətbiqləri və admin panellər: deploy və nəzarət daxil.' },
        { t: 'Oyunlar', d: 'Real fizikalı casual 3D oyunlar, yaradılıb yoxlanılmış səviyyələr və studiyada hazırlanan səslər.' },
      ],
    },
    contact: {
      title: 'İdeyan var?',
      sub: 'Bizə yaz. Hər mesajı məhsulları quran insanlar oxuyur.',
      name: 'Adın', email: 'E-poçt', project: 'Mövzu', message: 'Mesaj',
      general: 'Yeni layihə', send: 'Göndər', sending: 'Göndərilir…',
      ok: 'Təşəkkürlər, mesajın çatdı. Tezliklə cavab verəcəyik.',
      err: 'Göndərilmədi. Sahələri yoxla və yenidən cəhd et.',
      slow: 'Bir dəqiqədə çox mesaj göndərildi. Bir az sonra yenə cəhd et.',
    },
    footer: 'fidigital studio tərəfindən hazırlanıb.',
  },
} as const;

export type Strings = (typeof T)[Lang];
