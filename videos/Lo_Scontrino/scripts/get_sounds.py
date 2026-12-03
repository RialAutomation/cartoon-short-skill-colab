#!/usr/bin/env python3
"""Download the sound effects + background piano for "Lo scontrino" from Mixkit (free licence, commercial use OK).
Runs on the RunPod pod (it has internet):   python3 scripts/get_sounds.py      (from videos/Lo_Scontrino)

For every cue in audio/sfx_cues.json it opens a few Mixkit category pages, reads the sound titles + mp3 links,
picks the title that best matches the keywords below, downloads it, checks it is real audio of a sensible length,
and logs it in audio/sfx/LICENSES.csv. Files that already exist are kept (drop your own file in to override one).
A cue it cannot find is simply left out of the mix (mix_audio.py lists it as MISSING).
"""
import csv, html, json, os, re, subprocess, sys, time, urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
os.chdir(ROOT)
SFX, MUS = "audio/sfx", "audio/music"
os.makedirs(SFX, exist_ok=True); os.makedirs(MUS, exist_ok=True)
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9"}
LICENSE = "Mixkit Free License (https://mixkit.co/license/)"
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


def page(url):
    if url not in _pages:
        try:
            _pages[url] = get(url)
        except Exception as e:
            print(f"   (could not open {url}: {e})")
            _pages[url] = ""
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
        return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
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


def have(stem):
    return next((stem + e for e in (".mp3", ".wav", ".ogg", ".m4a") if os.path.exists(stem + e)), None)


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
    got = fetch(os.path.join(SFX, cid), best(cands, want, used), 0.15, hi, used)
    if got:
        dest, title, u, d = got
        rows[cid] = {"id": cid, "file": os.path.basename(dest), "source_url": u, "license": LICENSE, "title": title}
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
    got = fetch(os.path.join(MUS, "music"), best(cands, MUSIC_WORDS, set()), 60, 600, set())
    if got:
        dest, title, u, d = got
        rows["music"] = {"id": "music", "file": "music/" + os.path.basename(dest), "source_url": u, "license": LICENSE, "title": title}
        print(f"ok   music: '{title}' ({d:.0f} s)")
    else:
        missing.append("music")
        print("MISS music: no piano track found")

with open(lic_path, "w", newline="") as f:
    wr = csv.DictWriter(f, fieldnames=["id", "file", "source_url", "license", "title"])
    wr.writeheader()
    for r in rows.values():
        wr.writerow({k: r.get(k, "") for k in wr.fieldnames})
print(f"\nsounds found: {len(cues) + 1 - len(missing)}/{len(cues) + 1}" + (f"   missing: {', '.join(missing)}" if missing else ""))
