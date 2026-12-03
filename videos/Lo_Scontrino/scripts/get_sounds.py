#!/usr/bin/env python3
"""Download the sound effects + background piano for "Lo scontrino" from Mixkit (free licence, commercial use OK).
Runs on the RunPod pod (it has internet):   python3 scripts/get_sounds.py      (from videos/Lo_Scontrino)

For every cue in audio/sfx_cues.json it opens a few Mixkit category pages, reads the sound titles + mp3 links,
picks the title that best matches the keywords below, downloads it, checks it is real audio of a sensible length,
and logs it in audio/sfx/LICENSES.csv. Files that already exist are kept (drop your own file in to override one).
A cue it cannot find is simply left out of the mix (mix_audio.py lists it as MISSING).
"""
import csv, html, json, os, re, subprocess, sys, time, urllib.parse, urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
os.chdir(ROOT)
SFX, MUS = "audio/sfx", "audio/music"
os.makedirs(SFX, exist_ok=True); os.makedirs(MUS, exist_ok=True)
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9"}
LICENSE = "Mixkit Free License (https://mixkit.co/license/)"
WM_UA = {"User-Agent": "LoScontrinoSoundFetcher/1.0 (one-off video sound mix; python urllib)"}
OK_LIC = re.compile(r"^(cc0|cc-zero|public domain|pd|cc by \d|cc-by-\d|cc by-\d|cc-by \d)", re.I)
# what to type into Wikimedia Commons search when Mixkit has nothing (all real recordings, CC0 / public domain / CC BY)
PR = ["receipt printer", "dot matrix printer", "printer", "cash register"]
WH = ["whoosh", "swoosh", "swish"]
CL = ["clothes rustling", "fabric rustle", "jacket", "cloth"]
Q = {"paper_slide": ["paper sliding", "paper rustling", "paper"], "house_night": ["room tone", "night ambience", "quiet room"],
     "print_1": PR, "print_2": PR, "print_3": PR, "print_total": PR, "print_long": ["printer printing", "printing"] + PR,
     "whoosh_in": WH, "whoosh_out": WH, "knife_spread": ["spreading butter", "knife scraping", "knife"],
     "paper_bag": ["paper bag", "crumpling paper", "paper"], "birds_day": ["birds singing", "birdsong", "birds"],
     "jacket": CL, "jacket_hook": CL, "sock_toss": ["cloth drop", "fabric", "laundry"],
     "book_slide": ["book table", "book slide", "book"], "newspaper": ["newspaper", "page turn", "turning pages"],
     "book_close": ["book closing", "book close", "book"], "clock_night": ["clock ticking", "clock tick", "ticking"],
     "cloth_water": ["water dripping", "dripping", "water drops"], "crowd_hall": ["crowd murmur", "crowd talking", "audience", "crowd"],
     "applause": ["applause", "clapping"], "fridge_night": ["refrigerator", "fridge", "electric hum"],
     "spoon_cup": ["spoon cup", "teaspoon", "stirring", "cup"], "door_slam": ["door slam", "door slamming", "door closing", "door"],
     "knock_soft": ["knocking door", "door knock", "knock"], "door_creak": ["door creak", "creaking door", "door opening"],
     "msg_sent": ["notification", "message", "bleep"], "phone_pick": ["mobile phone", "phone", "telephone"],
     "sleep_breath": ["breathing", "sleeping", "breath"], "brush_jar": ["brush water glass", "glass water", "stirring water"],
     "marker": ["marker writing", "pen writing", "writing"], "phone_vibrate": ["phone vibrating", "vibration", "vibrate"],
     "counter_click": ["mechanical click", "click", "switch"]}
MUSIC_Q = ["Gymnopedie piano", "Satie Gymnopedie", "Chopin Nocturne piano", "Clair de lune piano"]
credits = []
BAD = {"cartoon", "funny", "comic", "game", "arcade", "laser", "sci", "fi", "horror", "scream", "alarm", "explosion", "magic",
       "monster", "robot", "glitch", "retro", "8", "bit", "zombie", "ghost", "evil", "scary", "siren", "gun", "punch", "fail"}

# id: (Mixkit category words to try, keywords that should be in the title)
FIND = {
    "paper_slide":   (["paper"], "paper slide sliding rustle"),
    "house_night":   (["ambience", "room", "night", "house"], "room tone night quiet ambience house interior"),
    "print_1":       (["printer", "print", "machine", "office"], "printer print printing receipt"),
    "whoosh_in":     (["whoosh", "swoosh", "transition"], "soft whoosh swoosh air fast"),
    "knife_spread":  (["knife", "kitchen", "cooking"], "knife spread butter bread scrape spreading"),
    "paper_bag":     (["paper", "bag"], "paper bag crumple crinkle"),
    "birds_day":     (["birds", "bird", "nature", "morning"], "birds chirping morning garden singing"),
    "jacket":        (["clothes", "cloth", "fabric"], "clothes fabric jacket rustle cloth"),
    "sock_toss":     (["clothes", "cloth", "fabric"], "cloth drop fabric soft throw"),
    "print_2":       (["printer", "print", "machine", "office"], "printer print printing receipt"),
    "book_slide":    (["book", "paper", "table"], "book slide table put"),
    "newspaper":     (["newspaper", "paper", "book", "page"], "newspaper page turn turning"),
    "book_close":    (["book"], "book close closing"),
    "whoosh_out":    (["whoosh", "swoosh", "transition"], "soft whoosh swoosh air"),
    "clock_night":   (["clock", "tick"], "clock ticking tick tock"),
    "cloth_water":   (["water", "drip", "drop"], "water drip drops squeeze wet"),
    "crowd_hall":    (["crowd", "people", "audience"], "crowd murmur audience chatter hall people talking"),
    "applause":      (["applause", "clapping", "clap"], "small applause audience clapping"),
    "fridge_night":  (["refrigerator", "fridge", "hum", "ambience", "kitchen"], "refrigerator fridge hum kitchen"),
    "spoon_cup":     (["spoon", "cup", "tea", "coffee", "kitchen"], "spoon stirring cup tea coffee"),
    "door_slam":     (["door"], "door slam slamming close hard"),
    "knock_soft":    (["knock", "knocking", "door"], "knock knocking door soft"),
    "door_creak":    (["door", "creak"], "door open opening creak creaking"),
    "msg_sent":      (["notification", "message", "phone"], "message sent notification whoosh"),
    "phone_pick":    (["phone", "smartphone", "mobile"], "phone pick up table grab"),
    "print_3":       (["printer", "print", "machine", "office"], "printer print printing receipt"),
    "sleep_breath":  (["breath", "breathing", "sleep"], "sleep sleeping breathing slow breath"),
    "brush_jar":     (["brush", "glass", "jar", "paint", "water"], "brush glass jar water paint"),
    "marker":        (["marker", "writing", "pen", "write"], "marker writing pen write"),
    "print_total":   (["printer", "print", "machine", "office"], "printer print printing receipt"),
    "print_long":    (["printer", "print", "machine", "office"], "printer printing long receipt"),
    "jacket_hook":   (["clothes", "cloth", "fabric"], "clothes jacket coat rustle fabric"),
    "phone_vibrate": (["vibration", "vibrate", "phone", "smartphone"], "phone vibrating vibration vibrate"),
    "counter_click": (["click", "mechanical", "switch"], "mechanical click counter switch"),
}
MUSIC_PAGES = ["https://mixkit.co/free-stock-music/tag/piano/", "https://mixkit.co/free-stock-music/mood/sad/",
               "https://mixkit.co/free-stock-music/mood/emotional/", "https://mixkit.co/free-stock-music/mood/sentimental/",
               "https://mixkit.co/free-stock-music/instrument/piano/"]
MUSIC_WORDS = "piano sad emotional soft calm sentimental memories nostalgic tender slow gentle"

_pages = {}


def get(url, binary=False):
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                d = r.read()
                return d if binary else d.decode("utf-8", "replace")
        except Exception as e:
            err = e
            time.sleep(1 + i)
    raise err


MIXKIT = {"ok": True}


def page(url):
    if not MIXKIT["ok"]:
        return ""
    if url not in _pages:
        try:
            _pages[url] = get(url)
        except Exception as e:
            print(f"   (could not open {url}: {e})")
            _pages[url] = ""
        if ".mp3" not in _pages[url]:
            print("   (Mixkit gives no sound links to this script: using Wikimedia Commons only)")
            MIXKIT["ok"] = False
    return _pages[url]


def words(s):
    return set(re.findall(r"[a-z0-9]+", s.lower()))


def items(src):
    """(title, mp3 url) pairs: every mp3 link in the page + the nearest title-like text before it."""
    out, seen = [], set()
    for m in re.finditer(r"https?:\\?/\\?/[^\"'\s<>]+?\.mp3", src):
        u = m.group(0).replace("\\/", "/")
        if u in seen:
            continue
        seen.add(u)
        before = src[max(0, m.start() - 4000): m.start()]
        t = re.findall(r"(?:title|name|aria-label|alt)=\"([^\"]{3,90})\"|<h[1-6][^>]*>\s*([^<]{3,90})<|\"(?:title|name)\"\s*:\s*\"([^\"]{3,90})\"", before)
        title = next((x for x in reversed([a or b or c for a, b, c in t]) if x.strip()), "")
        if not title:  # fall back to the words in the url itself
            title = re.sub(r"[-_/]", " ", u.rsplit("/", 1)[-1])
        out.append((html.unescape(title).strip(), u))
    return out


def dur(path):
    try:
        return float(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                                    capture_output=True, text=True).stdout.strip())
    except Exception:
        return 0.0


def best(cands, want, used):
    w = words(want)
    scored = []
    for title, u in cands:
        tw = words(title)
        s = 3 * len(tw & w) - 4 * len(tw & BAD) - (2 if u in used else 0)
        scored.append((s, title, u))
    scored.sort(key=lambda x: -x[0])
    return [x for x in scored if x[0] > 0]


def fetch(dest_stem, cands, lo, hi, used):
    for s, title, u in cands[:6]:
        ext = os.path.splitext(u)[1] or ".mp3"
        dest = dest_stem + ext
        try:
            data = get(u, binary=True)
        except Exception as e:
            print(f"   download failed: {u} ({e})")
            continue
        open(dest, "wb").write(data)
        d = dur(dest)
        if lo <= d <= hi:
            used.add(u)
            return dest, title, u, d
        print(f"   skipped '{title}' ({d:.1f} s, wanted {lo}-{hi} s)")
        os.remove(dest)
    return None


def commons(query, want, lo, hi, used, max_mb):
    """Search Wikimedia Commons audio files; return the same shape as fetch() or None."""
    api = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
        "action": "query", "format": "json", "generator": "search", "gsrsearch": query + " filetype:audio",
        "gsrnamespace": 6, "gsrlimit": 25, "prop": "imageinfo", "iiprop": "url|size|extmetadata"})
    try:
        req = urllib.request.Request(api, headers=WM_UA)
        res = json.load(urllib.request.urlopen(req, timeout=30)).get("query", {}).get("pages", {})
    except Exception as e:
        print(f"   (Commons search failed: {e})")
        return None
    w, picks = words(want + " " + query), []
    for pg in sorted(res.values(), key=lambda p: p.get("index", 99)):
        ii = (pg.get("imageinfo") or [{}])[0]
        meta = ii.get("extmetadata", {})
        lic = meta.get("LicenseShortName", {}).get("value", "")
        if not OK_LIC.match(lic.strip()) or re.search(r"\b(sa|nc|nd)\b", lic, re.I):
            continue
        if ii.get("size", 0) > max_mb * 1e6:
            continue
        tw = words(pg.get("title", ""))
        sc = 3 * len(tw & w) - 4 * len(tw & BAD) - (1 if ii.get("url") in used else 0)
        if sc > 0:
            artist = re.sub(r"<[^>]+>", "", meta.get("Artist", {}).get("value", "")).strip()
            picks.append((sc, pg["title"], ii["url"], lic, artist, ii.get("descriptionurl", "")))
    picks.sort(key=lambda x: -x[0])
    return picks


def fetch_commons(dest_stem, picks, lo, hi, used):
    for sc, title, u, lic, artist, page_url in (picks or [])[:5]:
        dest = dest_stem + os.path.splitext(u)[1].lower()
        try:
            data = urllib.request.urlopen(urllib.request.Request(u, headers=WM_UA), timeout=60).read()
        except Exception as e:
            print(f"   download failed: {u} ({e})")
            continue
        open(dest, "wb").write(data)
        d = dur(dest)
        if lo <= d <= hi:
            used.add(u)
            if not lic.lower().startswith(("cc0", "public", "pd")):
                credits.append(f"{title.replace('File:', '')} by {artist or 'unknown'} ({lic}) {page_url}")
            return dest, title, u, d, f"{lic} (Wikimedia Commons) {page_url}"
        print(f"   skipped '{title}' ({d:.1f} s, wanted {lo}-{hi} s)")
        os.remove(dest)
    return None


def have(stem):
    return next((stem + e for e in (".mp3", ".wav", ".ogg", ".oga", ".opus", ".m4a", ".flac", ".aac", ".webm") if os.path.exists(stem + e)), None)


lic_path = os.path.join(SFX, "LICENSES.csv")
rows = {}
if os.path.exists(lic_path):
    rows = {r["id"]: r for r in csv.DictReader(open(lic_path))}
cues = json.load(open("audio/sfx_cues.json"))["cues"]
used, missing = set(r["source_url"] for r in rows.values()), []
for c in cues:
    cid = c["id"]
    if have(os.path.join(SFX, cid)):
        print(f"ok   {cid}: already there")
        continue
    cats, want = FIND[cid]
    cands = []
    for cat in cats:
        cands += items(page(f"https://mixkit.co/free-sound-effects/{cat}/"))
        if len(best(cands, want, used)) >= 3:
            break
    hi = 30 if c["kind"] == "hit" else 240
    got = fetch(os.path.join(SFX, cid), [x for x in best(cands, want, used) if x[0] >= 3], 0.15, hi, used)
    lic = LICENSE
    if not got:
        for q in Q[cid]:
            got = fetch_commons(os.path.join(SFX, cid), commons(q, want, 0.15, hi, used, 25), 0.15, hi, used)
            if got:
                break
        if got:
            got, lic = got[:4], got[4]
    if got:
        dest, title, u, d = got
        rows[cid] = {"id": cid, "file": os.path.basename(dest), "source_url": u, "license": lic, "title": title}
        print(f"ok   {cid}: '{title}' ({d:.1f} s)")
    else:
        missing.append(cid)
        print(f"MISS {cid}: nothing good found on Mixkit")

if have(os.path.join(MUS, "music")):
    print("ok   music: already there")
else:
    cands = []
    for p in MUSIC_PAGES:
        cands += items(page(p))
    cands = [(t, u) for t, u in cands if "vocal" not in t.lower() and "voice" not in t.lower()]
    got = fetch(os.path.join(MUS, "music"), [x for x in best(cands, MUSIC_WORDS, set()) if x[0] >= 3], 60, 900, set())
    lic = LICENSE
    for q in ([] if got else MUSIC_Q):
        got = fetch_commons(os.path.join(MUS, "music"), commons(q, "piano gymnopedie nocturne", 60, 900, set(), 60), 60, 900, set())
        if got:
            got, lic = got[:4], got[4]
            break
    if got:
        dest, title, u, d = got
        rows["music"] = {"id": "music", "file": "music/" + os.path.basename(dest), "source_url": u, "license": lic, "title": title}
        print(f"ok   music: '{title}' ({d:.0f} s)")
    else:
        missing.append("music")
        print("MISS music: no piano track found")

with open(lic_path, "w", newline="") as f:
    wr = csv.DictWriter(f, fieldnames=["id", "file", "source_url", "license", "title"])
    wr.writeheader()
    for r in rows.values():
        wr.writerow({k: r.get(k, "") for k in wr.fieldnames})
# list of what is where (full paths): the mixer reads this first
man = {}
for c in cues:
    f = have(os.path.join(SFX, c["id"]))
    if f: man[c["id"]] = os.path.abspath(f)
f = have(os.path.join(MUS, "music"))
if f: man["music"] = os.path.abspath(f)
json.dump(man, open(os.path.join(SFX, "manifest.json"), "w"), indent=1)
print(f"saved {len(man)} files listed in {os.path.abspath(os.path.join(SFX, 'manifest.json'))}")
os.makedirs("out", exist_ok=True)
open("out/CREDITS.txt", "w").write(("Sounds/music under CC BY (put these lines in the video description):\n" + "\n".join(credits) + "\n") if credits else "")
print(f"\nsounds found: {len(cues) + 1 - len(missing)}/{len(cues) + 1}" + (f"   missing: {', '.join(missing)}" if missing else ""))
