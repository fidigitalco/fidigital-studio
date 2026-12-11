"""Six apps whose site entries live in the database (store.py), as first written there.

After the first start the database is the source of truth: change an entry
with a one-time migration in store.MIGRATIONS, not here. Droplio, JellyPebble and SafeTalk are copied from PROJECTS (so the
site looks the same); DevPulse starts hidden from the site until it is
switched on; Foltiva and Vyntro (formerly SetPilot) are shown.
"""
import copy

from .projects import PROJECTS

_by_slug = {p["slug"]: p for p in PROJECTS}


def _from_site(slug: str):
    p = copy.deepcopy(_by_slug[slug])
    p.update(visible=True, appleId="", playId="")
    return p


FOLTIVA = {
    "slug": "foltiva",
    "name": "Foltiva",
    "icon": "/projects/foltiva.png",
    "color": "#0F766E",
    "group": "apps",
    "status": "building",
    "platforms": ["iOS", "Android"],
    "stack": ["React Native", "Expo", "SQLite"],
    "links": {},
    "visible": True,
    "appleId": "",
    "playId": "",
    "en": {
        "category": "Utilities · Wallet",
        "statusLine": "In development for iOS and Android",
        "tagline": "Every card, one place.",
        "summary": "An offline, private wallet for loyalty, membership, gym, coffee shop, pharmacy and store cards.",
        "body": "Plastic cards and key tags pile up, and the one you need is never with you. Foltiva scans each card's barcode once and keeps it on your phone, ready to show at the till. No account, no server and no tracking: everything stays in a database on the device.",
        "features": [
            "Scan a card's barcode or QR code with the camera",
            "Shows the code full-screen and bright at the till",
            "Loyalty, membership, gym, coffee, pharmacy and store cards",
            "Works offline with no account",
            "Nothing leaves the phone",
        ],
    },
    "az": {
        "category": "Alətlər · Pul kisəsi",
        "statusLine": "iOS və Android üçün hazırlanır",
        "tagline": "Bütün kartlar bir yerdə.",
        "summary": "Bonus, üzvlük, idman zalı, kafe, aptek və mağaza kartları üçün internetsiz, məxfi pul kisəsi.",
        "body": "Plastik kartlar yığılır, lazım olan isə heç vaxt yanında olmur. Foltiva hər kartın barkodunu bir dəfə skan edib telefonunda saxlayır, kassada göstərməyə hazır. Hesab, server və izləmə yoxdur: hər şey cihazdakı bazada qalır.",
        "features": [
            "Kartın barkodunu və ya QR kodunu kamera ilə skan et",
            "Kassada kodu tam ekranda və parlaq göstərir",
            "Bonus, üzvlük, idman, kafe, aptek və mağaza kartları",
            "İnternetsiz və hesabsız işləyir",
            "Heç nə telefondan çıxmır",
        ],
    },
}

DEVPULSE = {
    "slug": "devpulse",
    "name": "DevPulse",
    "icon": "/projects/devpulse.svg",
    "color": "#10B981",
    "group": "apps",
    "status": "building",
    "platforms": ["Web"],
    "stack": ["React", "FastAPI", "PostgreSQL"],
    "links": {},
    "visible": False,
    "appleId": "",
    "playId": "",
    "en": {
        "category": "Indie developer · Analytics",
        "statusLine": "In development for the web",
        "tagline": "All your app numbers, one dashboard.",
        "summary": "Revenue, subscriptions, ads and downloads from App Store Connect, Google Play, AdMob, RevenueCat and Stripe in one place.",
        "body": "An indie developer checks five consoles every morning to answer one question: how are my apps doing? DevPulse brings revenue, subscriptions, advertising and app analytics together on one screen, per app and in total.",
        "features": [
            "App Store Connect, Google Play, AdMob, RevenueCat and Stripe",
            "Revenue, subscriptions and downloads per app and in total",
            "Charts over days, weeks and months",
            "Built for indie developers and small studios",
        ],
    },
    "az": {
        "category": "Indie developer · Analitika",
        "statusLine": "Veb üçün hazırlanır",
        "tagline": "Tətbiqlərinin bütün rəqəmləri bir paneldə.",
        "summary": "App Store Connect, Google Play, AdMob, RevenueCat və Stripe-dan gəlir, abunəlik, reklam və yükləmələr bir yerdə.",
        "body": "Indie developer hər səhər bir sualın cavabı üçün beş konsola baxır: tətbiqlərim necə gedir? DevPulse gəliri, abunəlikləri, reklamı və tətbiq analitikasını bir ekranda, hər tətbiq üzrə və ümumi göstərir.",
        "features": [
            "App Store Connect, Google Play, AdMob, RevenueCat və Stripe",
            "Hər tətbiq üzrə və ümumi gəlir, abunəlik və yükləmələr",
            "Gün, həftə və ay üzrə qrafiklər",
            "Indie developerlər və kiçik studiyalar üçün",
        ],
    },
}

VYNTRO = {
    "slug": "vyntro",
    "name": "Vyntro",
    "icon": "/projects/vyntro.png",
    "color": "#F97316",
    "group": "apps",
    "status": "building",
    "platforms": ["iOS", "Android"],
    "stack": ["React Native", "Expo", "SQLite", "Apple Health", "AI"],
    "links": {},
    "visible": True,
    "appleId": "",
    "playId": "",
    "en": {
        "category": "Health & Fitness",
        "statusLine": "In development for iOS and Android",
        "tagline": "Train with purpose. Track real progress.",
        "summary": "A gym, cardio, food and water tracker with an AI coach that reads your history and suggests the next step.",
        "body": "Vyntro logs strength and cardio workouts, meals and water, keeps it on your phone and saves workouts to Apple Health. An AI coach you can talk to by voice reads your history and tells you what to do next.",
        "features": [
            "Strength sets, and cardio by minutes and distance",
            "Animated exercise figures and the muscles each one works",
            "Food and water tracking, with a water target from body weight",
            "An AI coach with voice input",
            "Workouts saved to Apple Health; backups to iCloud or Google Drive",
            "16 languages",
        ],
    },
    "az": {
        "category": "Sağlamlıq və idman",
        "statusLine": "iOS və Android üçün hazırlanır",
        "tagline": "Məqsədlə məşq et. Real irəliləyişi izlə.",
        "summary": "İdman zalı, kardio, qida və su izləyicisi: tarixçəni oxuyub növbəti addımı təklif edən AI məşqçi ilə.",
        "body": "Vyntro güc və kardio məşqlərini, yeməkləri və suyu qeyd edir, hamısını telefonunda saxlayır, məşqləri Apple Health-ə yazır. Səslə danışa bildiyin AI məşqçi tarixçəni oxuyub növbəti addımı deyir.",
        "features": [
            "Güc setləri, dəqiqə və məsafə ilə kardio",
            "Animasiyalı hərəkət fiqurları və işlədiyi əzələlər",
            "Qida və su izləmə, çəkiyə görə su hədəfi",
            "Səsli giriş ilə AI məşqçi",
            "Məşqlər Apple Health-ə, ehtiyat nüsxə iCloud və ya Google Drive-a",
            "16 dil",
        ],
    },
}

# The order they are written into the database in.
SEED = [
    FOLTIVA,
    DEVPULSE,
    _from_site("droplio"),
    _from_site("jellypebble"),
    _from_site("safetalk"),
    VYNTRO,
]
MANAGED = {a["slug"] for a in SEED}
