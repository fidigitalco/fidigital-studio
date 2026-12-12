"""The products, in English and Azerbaijani.

Each entry is a card on the site: a group (apps | games), a category, a status
(live | beta | building), an honest status line, a paragraph, features and,
only where the product is actually published, store and web links. Edit here
and restart: the API serves this list as is.
"""

PROJECTS = [
    {
        "slug": "savedo",
        "name": "Save & Do",
        "icon": "/projects/savedo.png",
        "color": "#6366F1",
        "group": "apps",
        "status": "live",
        "platforms": ["iOS", "Android", "Web"],
        "stack": ["React Native", "Expo", "React", "Django", "Gemini AI"],
        "links": {
            "web": "https://save-do.com",
            "appStore": "https://apps.apple.com/app/id6799036939",
            "googlePlay": "https://play.google.com/store/apps/details?id=app.saveflow",
        },
        "en": {
            "category": "Productivity",
            "statusLine": "Live on iOS, Android and the web",
            "tagline": "Save it. Don't forget it. Do it.",
            "summary": "One place for the links, videos and notes you save, with an AI summary for each and a reminder when it matters.",
            "body": "Everyone saves posts and videos to come back to later, and almost no one does. Save & Do collects them from any app, explains each one in a few lines and turns the ones that matter into reminders and checklists, so a saved recipe becomes a shopping list and a saved workout becomes tomorrow's plan.",
            "features": [
                "Save from YouTube, Instagram, TikTok or any app through the share sheet",
                "An AI summary for every save, and a chat that searches your library",
                "Reminders, calendar and checklists made from a save",
                "Home-screen widgets for today's reminders and one-tap saving",
                "Shared folders with friends and followed channels",
                "Voice, photo and screenshot saves with AI descriptions",
            ],
        },
        "az": {
            "category": "Məhsuldarlıq",
            "statusLine": "iOS, Android və vebdə yayımdadır",
            "tagline": "Saxla. Unutma. Et.",
            "summary": "Saxladığın linklər, videolar və qeydlər bir yerdə: hər biri üçün AI xülasəsi, lazım olanda isə xatırlatma.",
            "body": "Hamı postları və videoları sonra baxmaq üçün saxlayır, amma demək olar ki, heç kim qayıtmır. Save & Do onları istənilən tətbiqdən yığır, hər birini bir neçə sətirlə izah edir, vacib olanları isə xatırlatma və siyahıya çevirir: saxlanmış resept bazarlıq siyahısı, saxlanmış məşq isə sabahın planı olur.",
            "features": [
                "YouTube, Instagram, TikTok və ya istənilən tətbiqdən paylaşma menyusu ilə saxla",
                "Hər save üçün AI xülasəsi və kitabxananda axtaran çat",
                "Save-dən yaranan xatırlatmalar, təqvim və siyahılar",
                "Bugünkü xatırlatmalar və bir toxunuşla saxlama üçün ana ekran vidcetləri",
                "Dostlarla ortaq qovluqlar və izlənən kanallar",
                "AI təsvirli səsli, şəkil və ekran görüntüsü save-ləri",
            ],
        },
    },
    {
        "slug": "wearwise",
        "name": "WearWise AI",
        "icon": "/projects/wearwise.png",
        "color": "#3F5E45",
        "group": "apps",
        "status": "beta",
        "platforms": ["iOS", "Android"],
        "stack": ["React Native", "Expo", "Django", "Computer vision"],
        "links": {},
        "en": {
            "category": "Fashion · AI",
            "statusLine": "In beta on iOS and Android",
            "tagline": "Your closet, styled for the day.",
            "summary": "Photograph your clothes once; every morning get three outfits that fit the weather, the occasion and your taste.",
            "body": "Most people wear a fraction of what they own because putting outfits together takes time. WearWise turns photos of your own clothes into a digital wardrobe, then suggests complete looks from it for the day ahead, and gets better at your taste with every outfit you keep or skip.",
            "features": [
                "A digital wardrobe built from photos of your own pieces",
                "Automatic background removal for clean, catalogue-style items",
                "Three outfits a day matched to weather and occasion",
                "Suggestions that learn from what you actually wear",
                "A colour and style engine grounded in fashion rules",
            ],
        },
        "az": {
            "category": "Moda · AI",
            "statusLine": "iOS və Android-də beta mərhələsindədir",
            "tagline": "Qarderobun, günə uyğun.",
            "summary": "Paltarlarının şəklini bir dəfə çək, hər səhər havaya, tədbirə və zövqünə uyğun üç kombin al.",
            "body": "İnsanların çoxu sahib olduğu paltarların kiçik bir hissəsini geyinir, çünki kombin qurmaq vaxt aparır. WearWise öz paltarlarının şəkillərini rəqəmsal qarderoba çevirir, ondan günə uyğun tam kombinlər təklif edir və saxladığın və ya keçdiyin hər kombinlə zövqünü daha yaxşı öyrənir.",
            "features": [
                "Öz paltarlarının şəkillərindən rəqəmsal qarderob",
                "Kataloq görünüşü üçün avtomatik fon silmə",
                "Hava və tədbirə uyğun gündə üç kombin",
                "Həqiqətən nə geyindiyindən öyrənən təkliflər",
                "Moda qaydalarına əsaslanan rəng və stil mühərriki",
            ],
        },
    },
    {
        "slug": "safetalk",
        "name": "SafeTalk",
        "icon": "/projects/safetalk.png",
        "color": "#2563EB",
        "group": "apps",
        "status": "building",
        "platforms": ["iOS", "Android"],
        "stack": ["React Native", "Expo", "FastAPI", "WebRTC"],
        "links": {},
        "en": {
            "category": "Communication · Privacy",
            "statusLine": "In development for iOS and Android",
            "tagline": "Private messaging, on your terms.",
            "summary": "A messenger built around privacy settings you control: who can call you, disappearing messages and relay-only calls that hide your IP.",
            "body": "SafeTalk is a full messenger, chats, groups, communities and calls, designed so that privacy is a setting you choose rather than a promise. You decide who can reach you and how, and calls can run through a relay so the other side never sees your network address.",
            "features": [
                "One-to-one and group chats, and communities of groups",
                "Voice and video calls over WebRTC",
                "Call rules: everybody, contacts or nobody, with allow and block lists",
                "Relay-only calls that keep your IP address hidden",
                "Disappearing messages and read-receipt controls",
                "Photos, videos, files, voice notes, location and contacts",
            ],
        },
        "az": {
            "category": "Ünsiyyət · Məxfilik",
            "statusLine": "iOS və Android üçün hazırlanır",
            "tagline": "Məxfi yazışma, sənin qaydalarınla.",
            "summary": "Məxfilik ayarları sənin əlində olan messencer: kim zəng edə bilər, özü silinən mesajlar, IP-ni gizlədən relay zənglər.",
            "body": "SafeTalk tam messencerdir: çatlar, qruplar, icmalar və zənglər. Burada məxfilik vəd deyil, sənin seçdiyin ayardır. Sənə kimin və necə yaza biləcəyinə özün qərar verirsən, zənglər isə relay üzərindən gedə bilər ki, qarşı tərəf şəbəkə ünvanını görməsin.",
            "features": [
                "Fərdi və qrup çatları, qrupları birləşdirən icmalar",
                "WebRTC ilə səsli və görüntülü zənglər",
                "Zəng qaydaları: hamı, kontaktlar və ya heç kim, icazə və blok siyahıları ilə",
                "IP ünvanını gizli saxlayan relay zənglər",
                "Özü silinən mesajlar və oxundu bildirişi ayarları",
                "Şəkil, video, fayl, səsli mesaj, məkan və kontakt",
            ],
        },
    },
    {
        "slug": "droplio",
        "name": "Droplio",
        "icon": "/projects/droplio.png",
        "color": "#8B5CF6",
        "group": "games",
        "status": "live",
        "platforms": ["Android", "iOS"],
        "stack": ["React Native", "three.js", "Python tools"],
        "links": {
            "googlePlay": "https://play.google.com/store/apps/details?id=com.droplio.game",
        },
        "en": {
            "category": "Casual · Puzzle",
            "statusLine": "On Google Play, coming to the App Store",
            "tagline": "Catch the drop. Match the colour.",
            "summary": "A 3D casual puzzle game: slide the basket and sort falling coloured balls into their bins across 300 levels.",
            "body": "Coloured balls fall; you slide the basket with one finger and catch each one in the bin of its colour. It starts calm and builds up through bombs, double and triple drops and speed rushes. Every one of the 300 levels is generated by a tool and checked by a bot to be beatable at human speed.",
            "features": [
                "300 levels across 10 worlds, from basics to Grandmaster",
                "Every level verified beatable by a playtesting bot",
                "One-finger controls with real 3D rendering",
                "Gold, slow and rainbow balls, bombs and combo drops",
                "Music and sound effects synthesised in-house",
            ],
        },
        "az": {
            "category": "Casual · Puzzle",
            "statusLine": "Google Play-də, tezliklə App Store-da",
            "tagline": "Damcını tut. Rəngi tap.",
            "summary": "3D casual puzzle oyunu: səbəti sürüşdür, düşən rəngli topları öz bölmələrinə yığ, 300 səviyyə boyu.",
            "body": "Rəngli toplar düşür, sən səbəti bir barmaqla sürüşdürüb hər topu öz rənginin bölməsində tutursan. Sakit başlayır, sonra bombalar, cüt və üçlü düşmələr və sürət anları ilə çətinləşir. 300 səviyyənin hər biri alətlə yaradılıb və botla insan sürətində keçilə bilən olduğu yoxlanılıb.",
            "features": [
                "10 dünyada 300 səviyyə, əsaslardan Grandmaster-ə qədər",
                "Hər səviyyə test botu ilə keçilə bilən olaraq yoxlanılıb",
                "Bir barmaqla idarə, real 3D görüntü",
                "Qızıl, yavaş və göy qurşağı toplar, bombalar və kombo düşmələr",
                "Musiqi və səs effektləri öz alətlərimizlə sintez olunub",
            ],
        },
    },
    {
        "slug": "jellypebble",
        "name": "JellyPebble",
        "icon": "/projects/jellypebble.png",
        "color": "#6C63FF",
        "group": "games",
        "status": "live",
        "platforms": ["iOS", "Android"],
        "stack": ["Godot 4", "GDScript", "Python tools"],
        "links": {
            "appStore": "https://apps.apple.com/app/id6839735489",
            "googlePlay": "https://play.google.com/store/apps/details?id=com.fidigital.jellypebble",
        },
        "en": {
            "category": "Casual · Puzzle",
            "statusLine": "On the App Store and Google Play",
            "tagline": "Drop. Merge. Grow.",
            "summary": "A relaxing physics merge puzzle: drop squishy jelly pebbles, merge matching colours and grow them into a glowing Moonpebble.",
            "body": "Pebbles fall into a glass jar; two of the same colour merge into a bigger one, and quick merges in a row set off chain bonuses. Keep the pile below the red line and plan each drop. There is an endless Classic mode and 100 handcrafted levels with goals such as creating a special pebble, chain reactions or reaching a score within a limited number of drops.",
            "features": [
                "100 handcrafted levels plus an endless Classic mode",
                "Every level checked by a playtesting bot",
                "Real physics with glossy, squishy jelly visuals",
                "Daily rewards, daily challenges, 14 achievements and collectible skins",
                "Music and sound effects synthesised in-house",
                "Plays offline, in English, Azerbaijani, Russian and Turkish",
            ],
        },
        "az": {
            "category": "Casual · Puzzle",
            "statusLine": "App Store və Google Play-də",
            "tagline": "At. Birləşdir. Böyüt.",
            "summary": "Rahatladıcı fizika birləşdirmə tapmacası: yumşaq jele daşları at, eyni rəngləri birləşdir və onları parlayan Ay daşına qədər böyüt.",
            "body": "Daşlar şüşə qaba düşür, eyni rəngli iki daş birləşib daha böyüyünə çevrilir, ard-arda sürətli birləşmələr isə zəncir bonusu verir. Yığını qırmızı xəttin altında saxla və hər atışı planla. Sonsuz Klassik rejim və xüsusi daş yaratmaq, zəncir reaksiyası və ya məhdud atışla xal toplamaq kimi məqsədləri olan 100 əl ilə hazırlanmış səviyyə var.",
            "features": [
                "100 əl ilə hazırlanmış səviyyə və sonsuz Klassik rejim",
                "Hər səviyyə test botu ilə yoxlanılıb",
                "Real fizika, parlaq və yumşaq jele görünüşü",
                "Gündəlik mükafatlar, gündəlik tapşırıqlar, 14 nailiyyət və görünüşlər",
                "Musiqi və səs effektləri öz alətlərimizlə sintez olunub",
                "İnternetsiz oynanılır, Azərbaycan, ingilis, rus və türk dillərində",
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
