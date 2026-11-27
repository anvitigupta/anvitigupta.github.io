"""
Fetches the site's images/videos from the current live site into assets/images/,
then compresses large photos. Runs automatically in GitHub Actions on every push
(only missing files are downloaded). Can also be run locally:
    python .github/scripts/fetch_assets.py
"""
import os, sys, urllib.request, urllib.parse

BASE = "https://www.dranvitigupta.in/assets/front/images/"
FILES = {
    # original file name                                  : local name
    "favicon.png": "favicon.png",
    "logo-bg.png": "logo-bg.png",
    "1777529438_hero-1.jpg": "hero-1.jpg",
    "1777529526_hero-2.jpg": "hero-2.jpg",
    "doctor-what-we-dp.png": "doctor-what-we-dp.png",
    "contact.png": "contact.png",
    "award-about.jpeg": "award-about.jpeg",
    "why-choose-vdo.mp4": "why-choose-vdo.mp4",
    "why-choose-vdo2.mp4": "why-choose-vdo2.mp4",
    "doctor.jpg": "doctor.jpg",
    "icon-how-work-step-1.svg": "icon-how-work-step-1.svg",
    "icon-how-work-step-2.svg": "icon-how-work-step-2.svg",
    "icon-how-work-step-3.svg": "icon-how-work-step-3.svg",
    "icon-how-work-step-4.svg": "icon-how-work-step-4.svg",
    "img-new.jpg": "img-new.jpg",
    "1777531361_user (1).png": "user-1.png",
    "1777531537_user (1).png": "user-2.png",
    "1777531560_user (1).png": "user-3.png",
    "1777531615_user (1).png": "user-4.png",
    "1777531643_user (1).png": "user-5.png",
    "galley-62.jpg": "galley-62.jpg",
    "galley-52.jpg": "galley-52.jpg",
    "galley-42.jpg": "galley-42.jpg",
    "galley-32.jpg": "galley-32.jpg",
    "galley-22.jpg": "galley-22.jpg",
    "galley-12.jpg": "galley-12.jpg",
    "g-31.jpg": "g-31.jpg",
    "g-21.jpg": "g-21.jpg",
    "WhatsApp_Image_2026-04-25_at_3_29_16_PM.jpeg": "result-2026-04-25-1.jpeg",
    "WhatsApp_Image_2026-04-25_at_3_29_16_PM_(1).jpeg": "result-2026-04-25-2.jpeg",
    "WhatsApp_Image_2026-04-25_at_3_29_06_PM_(1).jpeg": "result-2026-04-25-3.jpeg",
    "WhatsApp_Image_2026-04-25_at_3_29_06_PM.jpeg": "result-2026-04-25-4.jpeg",
    "WhatsApp_Image_2026-04-25_at_3_29_05_PM.jpeg": "result-2026-04-25-5.jpeg",
    "experience.png": "experience.png",
    "patient.png": "patient.png",
    "satisfaction.png": "satisfaction.png",
    "medical.png": "medical.png",
    "appt-image.png": "appt-image.png",
    "whatsapp.gif": "whatsapp.gif",
    "call.gif": "call.gif",
    "arrow-white.svg": "arrow-white.svg",
}

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, "..", "..", "assets", "images"))
os.makedirs(OUT, exist_ok=True)

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (site-migration)"})
    with urllib.request.urlopen(req, timeout=90) as r:
        data = r.read()
        if len(data) < 100: raise ValueError("empty file")
        return data

def optimise(path):
    try:
        from PIL import Image
    except ImportError:
        return
    ext = path.lower().rsplit(".", 1)[-1]
    if ext not in ("jpg", "jpeg", "png"): return
    try:
        before = os.path.getsize(path)
        im = Image.open(path)
        if im.width > 1920:
            im = im.resize((1920, round(im.height * 1920 / im.width)), Image.LANCZOS)
        tmp = path + ".tmp"
        if ext in ("jpg", "jpeg"):
            im.convert("RGB").save(tmp, "JPEG", quality=82, optimize=True, progressive=True)
        else:
            im.save(tmp, "PNG", optimize=True)
        if os.path.getsize(tmp) < before: os.replace(tmp, path)
        else: os.remove(tmp)
    except Exception as e:
        print("  (skip optimise)", os.path.basename(path), e)

ok = skipped = fail = 0
for src, dst in FILES.items():
    path = os.path.join(OUT, dst)
    if os.path.exists(path) and os.path.getsize(path) > 100:
        skipped += 1; continue
    live = BASE + urllib.parse.quote(src)
    data = None
    for url in (live, "https://web.archive.org/web/2026id_/" + live):
        try:
            data = get(url); break
        except Exception as e:
            print("  try failed:", url, "-", e)
    if data is None:
        print("FAIL", dst); fail += 1; continue
    open(path, "wb").write(data); optimise(path)
    print("OK  ", dst); ok += 1

print(f"\nDownloaded {ok}, already present {skipped}, failed {fail}.")
sys.exit(0)  # never block the deploy
