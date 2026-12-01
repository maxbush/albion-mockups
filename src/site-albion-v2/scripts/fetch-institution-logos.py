from __future__ import annotations

import io
import json
import re
import time
from pathlib import Path
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "images" / "institutions"
REPORT = OUT / "sources.json"
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36"}

# key, display name, city, official domain
UNIVERSITIES = [
    ("oxford", "Oxford", "Oxford", "ox.ac.uk"),
    ("imperial", "Imperial", "London", "imperial.ac.uk"),
    ("warwick", "Warwick", "Coventry", "warwick.ac.uk"),
    ("ucl", "UCL", "London", "ucl.ac.uk"),
    ("kcl", "King's College", "London", "kcl.ac.uk"),
    ("edinburgh", "Edinburgh", "Edinburgh", "ed.ac.uk"),
    ("bocconi", "Bocconi", "Milan", "unibocconi.it"),
    ("bath", "Bath", "Bath", "bath.ac.uk"),
    ("oxford-brookes", "Oxford Brookes", "Oxford", "brookes.ac.uk"),
    ("reading", "Reading", "Reading", "reading.ac.uk"),
    ("loughborough", "Loughborough", "Loughborough", "lboro.ac.uk"),
    ("cuny", "CUNY", "New York", "cuny.edu"),
    ("uc-riverside", "UC Riverside", "Riverside", "ucr.edu"),
    ("nevada-reno", "Nevada Reno", "Reno", "unr.edu"),
    ("temple", "Temple", "Philadelphia", "temple.edu"),
    ("dartmouth", "Dartmouth", "Hanover", "dartmouth.edu"),
]

SCHOOLS = [
    ("nlcs-dubai", "NLCS Dubai", "Dubai", "nlcsdubai.ae"),
    ("natmatsci", "NatMatSci", "Coventry", "natmatsci.ac.uk"),
    ("fulham-prep", "Fulham Prep", "London", "fulhamprep.co.uk"),
    ("canford", "Canford", "Wimborne", "canford.com"),
    ("windlesham", "Windlesham House", "West Sussex", "windlesham.com"),
    ("chandlings", "Chandlings", "Oxford", "chandlings.org.uk"),
    ("oxford-international", "Oxford International", "Oxford", "oxcoll.com"),
    ("kcs-wimbledon", "King's College School", "Wimbledon", "kcs.org.uk"),
    ("highgate", "Highgate", "London", "highgateschool.org.uk"),
    ("magdalen-college-school", "Magdalen College School", "Oxford", "mcsoxford.org"),
    ("brighton-college", "Brighton College", "Brighton", "brightoncollege.org.uk"),
    ("harrow", "Harrow", "London", "harrowschool.org.uk"),
    ("radley", "Radley College", "Abingdon", "radley.org.uk"),
    ("oxford-high", "Oxford High", "Oxford", "oxfordhigh.gdst.net"),
    ("doverbroecks", "d'Overbroeck's", "Oxford", "doverbroecks.com"),
    ("kings-canterbury", "King's Canterbury", "Canterbury", "kings-school.co.uk"),
    ("charterhouse", "Charterhouse", "Godalming", "charterhouse.org.uk"),
    ("marlborough", "Marlborough College", "Marlborough", "marlboroughcollege.org"),
    ("st-edwards-oxford", "St Edward's Oxford", "Oxford", "stedwards.oxon.sch.uk"),
    ("dragon-school", "Dragon School", "Oxford", "dragonschool.org"),
    ("christ-church-cathedral", "Christ Church Cathedral", "Oxford", "cccs.org.uk"),
    ("abingdon", "Abingdon School", "Abingdon", "abingdon.org.uk"),
    ("headington-rye", "Headington Rye", "Oxford", "headingtonrye.co.uk"),
]


def fetch(url: str):
    try:
        r = requests.get(url, timeout=13, headers=UA, allow_redirects=True)
        if r.status_code < 400:
            return r
    except requests.RequestException:
        pass
    return None


def size_score(value):
    m = re.search(r"(\d+)x(\d+)", value or "")
    return min(int(m.group(1)), int(m.group(2))) if m else 0


def candidates(domain):
    home = None
    html = None
    for url in (f"https://{domain}/", f"https://www.{domain}/"):
        r = fetch(url)
        if r and "html" in (r.headers.get("content-type") or ""):
            home, html = r.url, r.text
            break
    base = home or f"https://{domain}/"
    out = []
    if html:
        soup = BeautifulSoup(html, "html.parser")
        for link in soup.find_all("link"):
            rel = " ".join(link.get("rel", [])).lower()
            href = link.get("href")
            if not href:
                continue
            if "icon" in rel or "apple-touch" in rel:
                bonus = 35 if "apple-touch" in rel else 20 if "svg" in (link.get("type") or "") else 0
                out.append((urljoin(home, href), size_score(link.get("sizes")), bonus, "site-icon"))
            elif "manifest" in rel:
                mr = fetch(urljoin(home, href))
                if mr:
                    try:
                        for icon in mr.json().get("icons", []):
                            if icon.get("src"):
                                out.append((urljoin(mr.url, icon["src"]), size_score(icon.get("sizes")), 25, "site-manifest"))
                    except Exception:
                        pass
    for suffix in ("/favicon.ico", "/apple-touch-icon.png", "/apple-touch-icon-precomposed.png"):
        out.append((urljoin(base, suffix), 0, 0, "site-common"))
    out.append((f"https://www.google.com/s2/favicons?domain={domain}&sz=128", 128, -20, "domain-icon-fallback"))
    seen, dedup = set(), []
    for item in out:
        if item[0] not in seen:
            seen.add(item[0])
            dedup.append(item)
    return dedup, home


def inspect(content, ctype, url):
    is_svg = "svg" in ctype or url.lower().split("?")[0].endswith(".svg") or content.lstrip().lower().startswith(b"<svg")
    if is_svg:
        text = content.decode("utf-8", "ignore")
        if "<svg" not in text[:800].lower():
            return None
        width = height = 256
        m = re.search(r'viewBox=["\'][^"\']*?([\d.]+)\s+([\d.]+)["\']', text[:1500], re.I)
        if m:
            width, height = int(float(m.group(1))), int(float(m.group(2)))
        return {"kind": "svg", "width": width, "height": height, "svg": content, "image": None}
    try:
        im = Image.open(io.BytesIO(content))
        im.load()
        return {"kind": "raster", "width": im.width, "height": im.height, "svg": None, "image": im.copy()}
    except Exception:
        return None


def quality(info, declared, bonus):
    w, h = info["width"] or 0, info["height"] or 0
    if not w or not h:
        return 0
    ratio = min(w, h) / max(w, h)
    if ratio < 0.42:
        return 0
    base = 265 if info["kind"] == "svg" else min(w, h)
    return base + declared * 0.15 + bonus + ratio * 20


def normalized(info):
    if info["kind"] == "svg":
        return info["svg"], "svg"
    im = info["image"].convert("RGBA")
    bbox = im.getchannel("A").getbbox()
    if bbox:
        im = im.crop(bbox)
    im.thumbnail((224, 224), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (256, 256), (255, 255, 255, 0))
    canvas.alpha_composite(im, ((256 - im.width) // 2, (256 - im.height) // 2))
    buf = io.BytesIO()
    canvas.save(buf, "WEBP", quality=92, method=6)
    return buf.getvalue(), "webp"


def choose(entry):
    key, name, city, domain = entry
    result = {"key": key, "name": name, "city": city, "domain": domain, "ok": False, "tried": []}
    options, home = candidates(domain)
    result["homepage"] = home
    best = None
    for url, declared, bonus, origin in options[:18]:
        r = fetch(url)
        if not r or len(r.content) < 80:
            result["tried"].append({"url": url, "error": "download failed"})
            continue
        info = inspect(r.content, r.headers.get("content-type") or "", url)
        if not info:
            result["tried"].append({"url": url, "error": "not an image"})
            continue
        q = quality(info, declared, bonus)
        row = {"url": url, "origin": origin, "quality": q, "width": info["width"], "height": info["height"], "kind": info["kind"]}
        result["tried"].append(row)
        if q and (best is None or q > best[0]):
            best = (q, info, row)
    if best:
        q, info, row = best
        data, ext = normalized(info)
        filename = f"{key}.{ext}"
        (OUT / filename).write_bytes(data)
        result.update(ok=True, file=filename, source=row["url"], origin=row["origin"], width=row["width"], height=row["height"], kind=row["kind"])
    return result


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    results = {}
    for group, entries in (("universities", UNIVERSITIES), ("schools", SCHOOLS)):
        for entry in entries:
            print(entry[0], flush=True)
            results[entry[0]] = choose(entry)
            print(" ", "OK" if results[entry[0]]["ok"] else "FAIL", results[entry[0]].get("source", ""), flush=True)
            time.sleep(0.12)
    REPORT.write_text(json.dumps({"universities": UNIVERSITIES, "schools": SCHOOLS, "results": results}, ensure_ascii=False, indent=2), encoding="utf-8")
    print("wrote", REPORT)


if __name__ == "__main__":
    main()
