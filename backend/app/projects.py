"""The studio's products, in English and Azerbaijani.

Each entry is what the site shows: a card on the home page and a detail view.
`status` is one of live | beta | building; store links only where the app is
actually published. Edit here and restart: the API serves this list as is.
"""

PROJECTS = [
    {
        "slug": "savedo",
        "name": "Save & Do",
        "icon": "/projects/savedo.png",
        "color": "#6366F1",
        "status": "live",
        "kind": "app",
        "platforms": ["iOS", "Android", "Web"],
        "stack": ["React Native", "Expo", "React", "Django", "Gemini AI"],
        "links": {
            "web": "https://save-do.com",
            "appStore": "https://apps.apple.com/app/id6799036939",
            "googlePlay": "https://play.google.com/store/apps/details?id=app.saveflow",
        },
        "en": {
            "tagline": "Save it. Don't forget it. Do it.",
            "summary": "One place for the links, videos and notes you save, with an AI summary for each and a reminder when it matters.",
            "features": [
                "Save from any app with the share sheet",
                "AI summaries and a chat that searches your saves",
                "Reminders, checklists and home-screen widgets",
                "Shared folders and followed channels",
            ],
        },
        "az": {
            "tagline": "Saxla. Unutma. Et.",
            "summary": "Saxladığın linklər, videolar və qeydlər bir yerdə: hər biri üçün AI xülasəsi, lazım olanda isə xatırlatma.",
            "features": [
                "İstənilən tətbiqdən paylaşma menyusu ilə saxla",
                "AI xülasələr və save-lərində axtaran çat",
                "Xatırlatmalar, siyahılar və ana ekran vidcetləri",
                "Ortaq qovluqlar və izlənən kanallar",
            ],
        },
    },
    {
        "slug": "wearwise",
        "name": "WearWise AI",
        "icon": "/projects/wearwise.png",
        "color": "#3F5E45",
        "status": "beta",
        "kind": "app",
        "platforms": ["iOS", "Android"],
        "stack": ["React Native", "Expo", "Django", "AI"],
        "links": {},
        "en": {
            "tagline": "Your closet, styled for the day.",
            "summary": "Photograph your clothes once; every morning get three outfits that fit the weather, the occasion and your taste.",
            "features": [
                "A digital wardrobe from your own photos",
                "Three daily outfits for weather and occasion",
                "Style that learns what you actually wear",
            ],
        },
        "az": {
            "tagline": "Qarderobun, günə uyğun.",
            "summary": "Paltarlarının şəklini bir dəfə çək, hər səhər havaya, tədbirə və zövqünə uyğun üç kombin al.",
            "features": [
                "Öz şəkillərindən rəqəmsal qarderob",
                "Hava və tədbirə görə gündə üç kombin",
                "Həqiqətən nə geyindiyini öyrənən stil",
            ],
        },
    },
    {
        "slug": "safetalk",
        "name": "SafeTalk",
        "icon": "/projects/safetalk.png",
        "color": "#2563EB",
        "status": "building",
        "kind": "app",
        "platforms": ["iOS", "Android"],
        "stack": ["React Native", "Expo", "FastAPI", "WebRTC"],
        "links": {},
        "en": {
            "tagline": "Private messaging, on your terms.",
            "summary": "A messenger built around privacy settings you control: who can call you, disappearing messages and relay-only calls that hide your IP.",
            "features": [
                "One-to-one and group chats, communities",
                "Voice and video calls over WebRTC",
                "Disappearing messages and call privacy rules",
                "Photos, files, voice notes and location",
            ],
        },
        "az": {
            "tagline": "Məxfi yazışma, sənin qaydalarınla.",
            "summary": "Məxfilik ayarları sənin əlində olan messencer: kim zəng edə bilər, özü silinən mesajlar, IP-ni gizlədən relay zənglər.",
            "features": [
                "Fərdi və qrup çatları, icmalar",
                "WebRTC ilə səsli və görüntülü zənglər",
                "Özü silinən mesajlar və zəng məxfiliyi",
                "Şəkil, fayl, səsli mesaj və məkan",
            ],
        },
    },
    {
        "slug": "setpilot",
        "name": "SetPilot",
        "icon": "/projects/setpilot.png",
        "color": "#16A34A",
        "status": "building",
        "kind": "app",
        "platforms": ["iOS", "Android"],
        "stack": ["React Native", "Expo", "SQLite"],
        "links": {},
        "en": {
            "tagline": "Train with purpose. Track real progress.",
            "summary": "An offline-first gym companion that turns your workout history into clear, careful next-step guidance.",
            "features": [
                "Works fully offline, no account needed",
                "Fast set logging between sets",
                "Progress you can read, next steps you can trust",
            ],
        },
        "az": {
            "tagline": "Məqsədlə məşq et. Real irəliləyişi izlə.",
            "summary": "İnternetsiz işləyən idman yoldaşı: məşq tarixçəni aydın və ehtiyatlı növbəti addım tövsiyələrinə çevirir.",
            "features": [
                "Tam internetsiz, hesab tələb etmir",
                "Setlər arasında sürətli qeyd",
                "Oxunaqlı irəliləyiş, etibarlı növbəti addım",
            ],
        },
    },
    {
        "slug": "droplio",
        "name": "Droplio",
        "icon": "/projects/droplio.png",
        "color": "#8B5CF6",
        "status": "beta",
        "kind": "game",
        "platforms": ["Android", "iOS"],
        "stack": ["React Native", "three.js", "Python tools"],
        "links": {},
        "en": {
            "tagline": "Catch the drop. Match the colour.",
            "summary": "A 3D casual puzzle game: slide the basket and sort falling coloured balls into their bins across 300 levels.",
            "features": [
                "300 levels in 10 worlds, each proven beatable",
                "One-finger controls, real 3D physics",
                "Music and sound made in-house",
            ],
        },
        "az": {
            "tagline": "Damcını tut. Rəngi tap.",
            "summary": "3D casual puzzle oyunu: səbəti sürüşdür, düşən rəngli topları öz bölmələrinə yığ, 300 səviyyə boyu.",
            "features": [
                "10 dünyada 300 səviyyə, hər biri keçilə bilən",
                "Bir barmaqla idarə, real 3D fizika",
                "Musiqi və səslər studiyada hazırlanıb",
            ],
        },
    },
]


def for_lang(lang: str):
    """The list with one language's texts flattened in (az or en)."""
    lang = "az" if lang == "az" else "en"
    out = []
    for p in PROJECTS:
        item = {k: v for k, v in p.items() if k not in ("en", "az")}
        item.update(p[lang])
        out.append(item)
    return out
