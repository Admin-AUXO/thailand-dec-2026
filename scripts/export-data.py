import csv
import json
import re
import shutil
import sys
from pathlib import Path
from urllib.parse import quote_plus

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT.parent
OUT = ROOT / "data"
GM = "https://www.google.com/maps/search/?api=1&query="
TRIP = SRC / "_build-trip"
RATE = 44.5

PNR = re.search(r"PNR\s*=\s*['\"](?:PNR\s*)?([A-Z0-9]{5,8})['\"]", (SRC / "_build-cheatsheet" / "make.py").read_text(encoding="utf-8"))[1]
BAD = re.compile(r"cannabis|\bweed|dispensar|fat buds|fairly good|prescription|joint\b|420|\bPNR\b|dating|brown sugar|smok|" + PNR, re.I)
CODE = re.compile(r"\s*(?:Book(?:ing)?|Bus) code \w+\.?", re.I)
SENT_BAD = re.compile(r"\s*[^.]*\bsmok[^.]*\.", re.I)

legs_src = json.loads((TRIP / "data" / "legs.json").read_text(encoding="utf-8"))
LEGS = {"verm": "#C2410C", "slate": "#475569", "teal": "#0F766E", "green": "#426A0D", "blue": "#1D4ED8", "plum": "#7E22CE", "rose": "#BE185D", "ink": "#0F172A"}


def load_mod(name, folder, file):
    import importlib.util
    sys.path.insert(0, str(SRC / folder))
    sp = importlib.util.spec_from_file_location(name, SRC / folder / file)
    m = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(m)
    return m


def rd(p):
    return json.loads(Path(p).read_text(encoding="utf-8"))


def wr(name, obj):
    (OUT / name).write_text(json.dumps(obj, ensure_ascii=False, indent=1), encoding="utf-8")


def md_links(s):
    return re.sub(r"\[([^\]]+)\]\(([^)]+)\)", lambda m: f'<a href="{m[2]}" target="_blank" rel="noopener">{m[1]}</a>', s)


def clean(s):
    return md_links(CODE.sub("", SENT_BAD.sub("", s)).replace(",)", "),"))


IMGS = {}
IMG_DIR = OUT / "img"


def add_img(key, path, credit=""):
    if key in IMGS or not Path(path).exists():
        return
    im = Image.open(path).convert("RGB")
    im.thumbnail((720, 720))
    im.save(IMG_DIR / f"{key}.jpg", "JPEG", quality=66, optimize=True, progressive=True)
    IMGS[key] = {"w": im.width, "h": im.height, "credit": credit}


def pin_table():
    rows = []
    with open(SRC / "maps" / "thailand-dec-2026-pins.csv", encoding="utf-8") as f:
        rows += list(csv.DictReader(f))
    rows += rd(TRIP / "data" / "extra-pins.json")
    return rows


PINS = {r["Name"]: r for r in pin_table()}


def pin_url(name):
    p = PINS.get(name)
    if p and p.get("Latitude"):
        return f'{GM}{p["Latitude"]},{p["Longitude"]}'
    return GM + quote_plus(p["Query"] if p else name + " Thailand")


def resolve(u):
    if u.startswith("@"):
        return pin_url(u[1:])
    if u.startswith("?"):
        return GM + quote_plus(u[1:])
    return u



DAY_NOTES = {
    "Sat 5": ("Yaowarat after dark is Bangkok at its most vivid: neon, steam and a street made for walking.", "Eat one plate on the main road, skip the rooftop and go straight back to the loft."),
    "Sun 6": ("The Golden Mount at 07:00 is cool and quiet, with the best view of the old city.", "Skip the climb: breakfast at On Lok Yun, then rest before the bus."),
    "Mon 7": ("The bridge at sunrise is misty and almost empty, and the Railway Centre tells the story of the line.", "Skip sunrise and the cave temple. Start with breakfast at Sittisang Café, then the Railway Centre."),
    "Tue 8": ("Erawan's seven tiers of turquoise pools are quietest before 09:00.", "Climb tiers 1–3 only (about 40 min), swim, and rest at the river."),
    "Wed 9": ("A travel day with a pool and an easy dinner at the end of it.", "Skip the souvenir stop and eat at Varvana Cafe, a short walk from the stay."),
    "Thu 10": ("The one night the Train Night Market is open: vintage stalls, food and live music.", "Stay by the pool, book the Thai massage and skip the market."),
    "Fri 11": ("A short, simple morning, so the early start stays easy.", "Pack on Thursday night, so the 04:00 alarm is the only job."),
}

MAXW = 9
CUTS = (" (", ", ", "; ", " \u2014 ", " \u2013 ", ". ")
LINKS = (" for ", " and ", " then ", " with ", " by ", " from ", " before ", " after ")


def scan(text):
    out, bold, i = [], False, 0
    while i < len(text):
        if text.startswith("**", i):
            bold = not bold
            i += 2
            out.append((i, "b", bold))
            continue
        if text[i] == "<":
            j = text.find(">", i)
            i = j + 1 if j > 0 else i + 1
            continue
        out.append((i, "c", bold))
        i += 1
    return out


def nwords(t):
    return len(re.sub(r"<[^>]+>|\*\*", "", t).split())


def split_what(text):
    marks = scan(text)
    cut = None
    for i, kind, bold in marks:
        if kind != "c" or bold:
            continue
        if any(text.startswith(c, i) for c in CUTS) and 2 <= nwords(text[:i]) <= MAXW:
            cut = i
            break
    if cut is None and nwords(text) > MAXW:
        for i, kind, bold in marks:
            if kind == "b" and not bold and 2 <= nwords(text[:i]) <= MAXW and i < len(text):
                cut = i
                break
        if cut is None:
            best = None
            for i, kind, bold in marks:
                if kind == "c" and not bold and any(text.startswith(c, i) for c in LINKS) and 3 <= nwords(text[:i]) <= MAXW:
                    best = i
            cut = best
        if cut is None:
            words = 0
            for i, kind, bold in marks:
                if kind == "c" and not bold and text[i] == " ":
                    words += 1
                    if words >= MAXW:
                        cut = i
                        break
    if cut is None:
        return text, ""
    head, rest = text[:cut].rstrip(" :,;"), text[cut:].strip(" ,;.\u2014\u2013")
    if rest.startswith("(") and rest.endswith(")") and rest.count("(") == 1:
        rest = rest[1:-1]
    if rest[:1].islower():
        rest = rest[:1].upper() + rest[1:]
    return head, rest


def join_note(extra, notes):
    if extra and notes:
        return extra + ("" if extra.endswith((".", "!", "?")) else ".") + " " + notes
    return extra or notes


def cell(c):
    if isinstance(c, str):
        return {"t": clean(c)}
    d = dict(c)
    if "u" in d:
        d["u"] = resolve(d["u"])
    for k in ("t", "s"):
        if k in d:
            d[k] = clean(d[k])
    return d


def norm_block(b, img_keys):
    t = b["type"]
    o = {"type": t}
    for k in ("title", "icon", "leg", "head", "cols", "mini"):
        if k in b:
            o[k] = b[k]
    if t == "table":
        o["rows"] = [n for n in ([cell(c) for c in r] for r in b["rows"]) if not BAD.search(json.dumps([[c.get("t", ""), c.get("s", "")] for c in n], ensure_ascii=False))]
        if o.get("head") and o["head"][0].lower() == "time":
            for r in o["rows"]:
                c = r[1]
                head, extra = split_what(c["t"])
                if extra:
                    c["t"] = head
                    c["s"] = join_note(extra, c.get("s", ""))
    elif t in ("bullets", "check"):
        o["items"] = [clean(i) for i in b["items"] if not BAD.search(i)]
    elif t in ("note", "text"):
        o["html"] = clean(b["html"])
    elif t == "kv":
        o["rows"] = [[clean(x) if isinstance(x, str) else x for x in r] for r in b["rows"]]
    elif t == "stats":
        o["items"] = b["items"]
    elif t == "legend":
        o["items"] = b["items"]
    elif t == "photos":
        o["items"] = []
        for it in b["items"]:
            key = Path(it[0]).stem
            img_keys.add(key)
            o["items"].append({"img": key, "cap": it[1]})
    elif t == "stays":
        o["rows"] = [dict(r, u=resolve(r["u"]) if "u" in r else "") for r in b["rows"]]
    elif t in ("map", "pins", "credits"):
        return None
    return o


def build_her():
    pages = rd(TRIP / "data" / "her-pages.json")
    maps = rd(TRIP / "data" / "maps.json")
    img_keys = set()
    days, order = {}, []
    blocks = {"welcome": [], "arrival": [], "stays": [], "safety": [], "eat": [], "eatwell": [], "shop": [], "photos": [], "costs": [], "phrases": []}
    places = []
    page_of = {2: "arrival", 7: "safety", 8: "eat", 9: "eatwell", 10: "shop", 11: "photos", 12: "phrases", 13: "costs"}
    day_re = re.compile(r"^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) (\d+) ·")
    welcome = {}
    for i, p in enumerate(pages):
        if i == 0:
            continue
        leg = p.get("leg", "ink")
        for r in p["rows"]:
            for col in r["cols"]:
                for b in col:
                    if b["type"] == "pins":
                        m = maps[b["map"]]
                        m = maps.get(m.get("like"), m)
                        names = m.get("names", {})
                        for n in m.get("pins", []):
                            if BAD.search(n):
                                continue
                            places.append({"base": p["title"], "leg": leg, "name": names.get(n, n), "note": m.get("notes", {}).get(n, ""), "url": pin_url(n)})
                        continue
                    nb = norm_block(b, img_keys)
                    if nb is None:
                        continue
                    if i == 1:
                        if b["type"] == "stats":
                            welcome["stats"] = nb["items"]
                        elif b["type"] == "stays":
                            welcome["sleep"] = nb["rows"]
                        elif b["type"] == "bullets":
                            welcome["short"] = nb["items"]
                        continue
                    m = day_re.match(b.get("title", ""))
                    if b["type"] == "table" and m:
                        did = f"{m[1]} {m[2]}"
                        if did not in days:
                            days[did] = {"id": did, "date": f"2026-12-{int(m[2]):02d}", "label": did, "leg": b.get("leg", leg), "sections": [], "photos": []}
                            order.append(did)
                        nb["title"] = (lambda x: x[:1].upper() + x[1:])(nb["title"].split(" · ", 1)[-1])
                        days[did]["sections"].append(nb)
                    elif b["type"] == "photos" and i in (3, 4, 5, 6):
                        days_on_page = [d for d in order if any(s for s in days[d]["sections"])]
                        tgt = [d for d in order if d in days][-1] if not days_on_page else days_on_page[-1]
                        days[tgt]["photos"] += nb["items"]
                    elif i in page_of:
                        if i == 2 and b["type"] == "table" and b.get("title") == "Your four stays":
                            blocks["stays"].append(nb)
                        elif i == 2 and b["type"] in ("check", "note"):
                            blocks["arrival"].append(nb)
                        elif i == 7 and b["type"] == "check":
                            continue
                        else:
                            blocks[page_of[i]].append(nb)
    day_list = [days[d] for d in order]
    for d in day_list:
        d["title"] = " · ".join(s["title"] for s in d["sections"][:1])
        d["intro"] = ""
        d["why"], d["tired"] = DAY_NOTES.get(d["label"], ("", ""))
    return {"welcome": welcome, "days": day_list, "blocks": blocks, "places": places}, img_keys


def add_pack(h):
    mk = load_mod("checklist_make", "_build-checklist", "make.py")
    mk.compute()
    slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
    used = set()

    def uid(prefix, t):
        base = f"{prefix}-{slug(t)[:48]}"
        n, u = 1, base
        while u in used:
            n += 1
            u = f"{base}-{n}"
        used.add(u)
        return u

    def qs(items, pre):
        return [{"id": uid(pre, t), "t": t, "d": d, "p": p} for t, d, p in items]

    tags = lambda s: re.sub(r"<[^>]+>", "", s)
    cards = []
    for label, title, sub, color, items in mk.DAYS:
        cards.append({"id": uid("day", label + title), "kind": "day", "label": label, "title": title, "sub": sub, "color": color, "items": qs(items, "q")})
    for key, title, sub, color, items, rose in [
        ("food", "Seventeen Thai tastes", "Anywhere on the route", mk.T, mk.FOOD, False),
        ("seven", "The 7-Eleven shelf hunt", "The shop on every corner", mk.V, mk.SEVEN, False),
        ("say", "Five Thai phrases", "Say it to a real person", mk.B, mk.PHRASES + [mk.PHRASE_BONUS], False),
        ("bonus", "Side-quests", "Any time, anywhere", mk.R, mk.BONUS, True),
        ("secret", "Secret quests", "Tell no one until done", mk.R, mk.SECRET, True),
    ]:
        cards.append({"id": f"card-{key}", "kind": key, "label": key.title(), "title": title, "sub": sub, "color": color, "rose": rose, "items": qs(items, "q")})
    pack = [{"title": g[0], "color": g[1], "items": [{"id": uid("pk", t), "t": t, "d": d, "he": bool(he)} for t, d, he in g[2]]} for g in mk.PACK]
    badges = [{"id": uid("bd", n), "t": n, "d": (f"Reach {mk.TOTALS['half']} points" if r == "__HALF__" else r)} for n, r in mk.BADGES]
    return {
        "cards": cards,
        "pack": pack,
        "badges": badges,
        "tiers": mk.tiers(mk.TOTALS["max"]),
        "max": mk.TOTALS["max"],
        "half": mk.TOTALS["half"],
        "journal": [{"id": uid("jr", j or "moment-extra"), "t": j} for j in mk.JOURNAL],
        "tip": tags(mk.TIP_BAGS),
        "colors": {"rose": mk.R},
    }


def build_phrases():
    sys.path.insert(0, str(SRC / "_build-phrases"))
    import phrases as ph
    import thai as th

    def conv(pages, secs, dating):
        out = []
        cols = dict(secs)
        for p in pages:
            sec = p["sec"]
            grp = {"sec": sec, "color": cols.get(sec, "#555"), "emoji": p["emoji"], "title": p["title"], "tip": re.sub(r"<[^>]+>", "", p.get("tip", "")), "dating": dating, "cards": [], "tiles": []}
            for c in p.get("cards", []):
                k = c[0]
                if k in ("p", "s"):
                    en = c[2]
                    thai = c[5] if k == "s" else th.T.get(en, "")
                    grp["cards"].append({"en": en, "pron": c[3].replace("{i}", "pom / chan"), "thai": thai, "polite": bool(c[4]), "show": k == "s", "emoji": c[1]})
                elif k == "c":
                    grp["cards"].append({"en": c[2], "tip": c[3], "culture": True, "emoji": c[1]})
                else:
                    grp["cards"].append({"en": c[3], "pron": c[2], "thai": th.T.get(c[2], ""), "polite": False, "hear": True, "emoji": c[1]})
            for t in p.get("tiles", []):
                grp["tiles"].append({"en": t[1], "pron": t[2], "thai": th.T.get(t[1], ""), "emoji": t[0]})
            out.append(grp)
        return out

    return conv(ph.PAGES, ph.SECTIONS, False), conv(ph.DATING, ph.DATING_SECTIONS, True)


def build_poses():
    sys.path.insert(0, str(SRC / "_build-poses"))
    import data as D
    import text as T

    pose_src = {
        "st": "img-web/pose-solo-lookaway.jpg", "wa": "img-web/pose-solo-walk.jpg", "si": "img-web/pose-solo-sitting.jpg",
        "os": "img-web/pose-solo-shoulder.jpg", "ss": "img/src_ss.jpg", "water": "img-web/pose-solo-waterfall.jpg",
        "bike": "img-web/pose-solo-moto.jpg", "dt": "img-web/pose-detail-hands.jpg", "neon": "img-web/pose-solo-neon.jpg",
        "fm": "img/src_fm.jpg", "hw": "img-web/pose-walk-hand.jpg", "ft": "img-web/pose-forehead.jpg",
        "bb": "img-web/pose-backtoback.jpg", "pb": "img-web/pose-piggyback.jpg", "kayak": "img-web/pose-kayak.jpg",
        "wh": "img-web/pose-laugh.jpg", "sl": "img-web/pose-silhouette.jpg", "helmet": "img-web/pose-helmet.jpg",
    }
    meta = rd(SRC / "_build-poses" / "img" / "meta.json")
    for k, p in pose_src.items():
        cr = ""
        if k in ("ss", "fm"):
            r = meta[k]
            cr = f'"{r["title"]}" by {r["creator"]}, {r["license"].upper()} {r["license_version"]}, {r["foreign_landing_url"]}'
        else:
            cr = "Web photo, personal use only"
        add_img("pose-" + k, SRC / "_build-poses" / p, cr)
    leg_of = {"Bangkok": "verm", "Kanchanaburi": "teal", "Erawan": "green", "Lat Krabang": "blue", "Solo": "plum"}
    cards = []
    for c in D.CARDS:
        cards.append({"n": c["n"], "leg": leg_of.get(c["leg"], "slate"), "day": c["day"], "when": c["when"], "stand": c["stand"], "phone": c["phone"],
                      "shots": [{"who": s[0], "pose": s[1], "t": s[2]} for s in c["shots"]]})
    return {
        "poses": [{"k": k, "n": n, "d": d} for k, n, d in D.POSES],
        "cards": cards,
        "dayplan": [list(x) for x in D.DAY_PLAN],
        "two": [{"t": t, "items": i} for t, i in T.TWO],
        "edit": T.EDIT, "etiq": [list(x) for x in T.ETIQ], "light": [list(x) for x in T.LIGHT],
        "phoneFor": [list(x) for x in T.PHONE_FOR], "pixel": T.PIXEL_SET, "galaxy": T.GALAXY_SET,
        "video": [list(x) for x in T.VIDEO], "moon": [list(x) for x in T.MOON], "stars": T.STARS, "gear": T.GEAR,
        "cheat": [list(x) for x in T.CHEAT], "prompts": T.PROMPTS, "bingo": T.BINGO,
    }


def parse_md_days(path, only_colon=True):
    lines = Path(path).read_text(encoding="utf-8").splitlines()
    out, cur, i = {}, None, 0
    hre = re.compile(r"^### (Mon|Tue|Wed|Thu|Fri|Sat|Sun) (\d+): (.*)$")
    while i < len(lines):
        m = hre.match(lines[i])
        if m:
            cur = {"label": f"{m[1]} {m[2]}", "day": int(m[2]), "title": m[3], "intro": [], "head": None, "rows": [], "after": []}
            out[cur["day"]] = cur
            i += 1
            continue
        if lines[i].startswith("## ") or (lines[i].startswith("### ") and not hre.match(lines[i])):
            if cur is not None and not lines[i].startswith("### Stay shortlist"):
                cur = None
        if cur is not None:
            ln = lines[i]
            if ln.startswith("|") and cur["head"] is None:
                head = [c.strip() for c in ln.strip("|").split("|")]
                cur["head"] = head
                i += 2
                while i < len(lines) and lines[i].startswith("|"):
                    cur["rows"].append([c.strip() for c in re.split(r"(?<!\\)\|", lines[i].strip().strip("|"))])
                    i += 1
                continue
            (cur["after"] if cur["head"] else cur["intro"]).append(ln)
        i += 1
    for d in out.values():
        d["intro"] = "\n".join(d["intro"]).strip()
        d["after"] = "\n".join(d["after"]).strip()
    return out


def build_trip():
    it = parse_md_days(SRC / "itinerary-4-16-dec.md")
    solo = parse_md_days(SRC / "solo" / "solo-10-16-dec.md")
    leg = {4: "verm", 5: "verm", 6: "verm", 7: "teal", 8: "green", 9: "slate", 10: "blue", 11: "slate"}
    days = []
    for n in range(4, 17):
        a, b = it.get(n), solo.get(n)
        rows, intro, after, title = [], [], [], ""
        for src in (a, b):
            if not src:
                continue
            title = title or src["title"]
            if src["intro"] and not src["intro"].startswith("Back from"):
                intro.append(src["intro"])
            for r in src["rows"]:
                head, extra = split_what(r[1])
                rows.append({"time": r[0], "what": head, "notes": join_note(extra, r[2] if len(r) > 2 else "")})
            if src["after"]:
                after.append(src["after"])
        if n == 10 and not rows:
            rows = [{"time": "All day", "what": " ".join(intro), "notes": ""}]
            intro = []
        days.append({"id": f"d{n}", "date": f"2026-12-{n:02d}", "label": (a or b)["label"], "title": title, "leg": leg.get(n, "plum"), "intro": "\n\n".join(intro), "rows": rows, "after": "\n\n".join(after)})
    cs = load_mod("cheat_make", "_build-cheatsheet", "make.py")

    stays = [{"date": s[0], "name": s[1], "en": s[2], "th": s[3], "phone": s[4], "times": s[5], "url": GM + quote_plus(s[1] + " " + s[2])} for s in cs.STAYS]
    return {
        "days": days,
        "stays": stays,
        "flights": [list(f) for f in cs.FLIGHTS],
        "pnr": cs.PNR,
        "moves": [list(m) for m in cs.MOVES],
        "fares": [list(f) for f in cs.FARES],
        "sos": [list(s) for s in cs.SOS],
        "pharm": [list(p) for p in cs.PHARM],
        "sun": cs.SUN,
        "pins": [{"name": r["Name"], "layer": r["Layer"], "day": r["Day"], "note": r["Note"], "url": pin_url(r["Name"])} for r in PINS.values()],
    }


def care_md():
    return (SRC / "care-one-pager.md").read_text(encoding="utf-8")


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "md").mkdir(parents=True)
    IMG_DIR.mkdir()
    her, keys = build_her()
    credits = rd(TRIP / "data" / "images.json")
    for k in sorted(keys):
        src = TRIP / "img" / f"{k}.jpg"
        add_img(k, src, credits.get(k, {}).get("credit", ""))
    for k in [x for x in credits if x.startswith("x-") or x in ("wat-pho", "night-market", "w-goldenmount-1", "w-iconsiam-1", "street-food-stall", "thai-tea", "w-yaowarat-2", "w-flowers-2", "scape-balcony-tub", "w-kwainight-2", "scape-rafts-mountain", "w-erawan-1", "w-yaowarat-1")]:
        add_img(k, TRIP / "img" / f"{k}.jpg", credits[k].get("credit", ""))
    her["quest"] = add_pack(her)
    gp, gd = build_phrases()
    her_ph = []
    for g in gp:
        g2 = dict(g)
        g2["cards"] = [c for c in g["cards"] if not BAD.search(json.dumps(c, ensure_ascii=False))]
        g2["tiles"] = [t for t in g["tiles"] if not BAD.search(json.dumps(t, ensure_ascii=False))]
        if BAD.search(g2["tip"]):
            g2["tip"] = ""
        g2["cards"] = [dict(c, pron="khop khun ka", polite=False) if c.get("en") == "Thank you" and not c.get("show") else c for c in g2["cards"]]
        g2["title"] = g2["title"].replace(" and weed shops", "")
        g2["tip"] = g2["tip"].replace("khrap or ka", "ka")
        g2["cards"] = [dict(c, pron=c["pron"].replace("pom / chan", "chan")) if c.get("pron") else c for c in g2["cards"]]
        her_ph.append(g2)
    assert not BAD.search(json.dumps([[g["title"], g["tip"], [list(c.values()) for c in g["cards"]], g["tiles"]] for g in her_ph], ensure_ascii=False)), "her phrases hold private content"
    ess = [b for b in her["blocks"]["phrases"] if b["type"] == "table"]
    her["blocks"]["phrases"] = [b for b in her["blocks"]["phrases"] if b["type"] == "note"]
    if ess:
        her_ph.insert(0, {"sec": "Essentials", "color": "#1D4ED8", "emoji": "\U0001F4AC", "title": "Say it with ka", "tip": "", "dating": False, "tiles": [],
                          "cards": [{"en": r[0]["t"], "pron": r[2]["t"], "thai": r[1]["t"], "polite": False, "show": True, "emoji": ""} for r in ess[0]["rows"]]})
    trip = build_trip()
    poses = build_poses()
    meta = {"legs": LEGS, "rate": RATE, "built": __import__("datetime").date.today().isoformat()}
    wr("meta.json", meta)
    wr("her.json", her)
    wr("her-phrases.json", her_ph)
    wr("trip.json", trip)
    wr("trip-phrases.json", gp + gd)
    wr("poses.json", poses)
    wr("images.json", IMGS)
    for f in ["itinerary-4-16-dec.md", "pins-and-stops.md", "costs.md", "care-one-pager.md"]:
        shutil.copy(SRC / f, OUT / "md" / f)
    shutil.copy(SRC / "solo" / "solo-10-16-dec.md", OUT / "md" / "solo-10-16-dec.md")
    wr("care.json", rd(SRC / "care-now.json"))
    shutil.copy(SRC / "prep" / "packing.md", OUT / "md" / "packing.md")
    print("her days", [d["label"] for d in her["days"]], "images", len(IMGS), "quests", sum(len(c["items"]) for c in her["quest"]["cards"]), "trip days", len(trip["days"]), "pins", len(trip["pins"]))


if __name__ == "__main__":
    main()
