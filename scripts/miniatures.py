#!/usr/bin/env python3
"""Fabrique les miniatures des photos (public/t) et la liste src/lib/thumbs.json.
À relancer de temps en temps pour les nouvelles photos : python3 -I scripts/miniatures.py
(macOS : utilise « sips »). Les photos sans miniature s'affichent telles quelles."""
import json, os, re, subprocess, tempfile, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "t")
WIDTHS = [(400, 52), (800, 52), (1200, 55)]
env = dict(l.strip().split("=", 1) for l in open(os.path.join(ROOT, ".env.local")) if "=" in l and not l.startswith("#"))
URL, KEY = env["NEXT_PUBLIC_SUPABASE_URL"].strip('"'), env["NEXT_PUBLIC_SUPABASE_ANON_KEY"].strip('"')

def rows(q):
    r = urllib.request.Request(f"{URL}/rest/v1/{q}", headers={"apikey": KEY})
    return json.load(urllib.request.urlopen(r, timeout=60))

def key(src):  # même règle que src/lib/imageLoader.ts
    return re.sub(r"\.[a-zA-Z]+$", "", src.split("?")[0].rsplit("/", 1)[-1])

sources = set()
data = rows("recipes?select=cover_image,gallery,steps&limit=2000") + rows("categories?select=cover_image")
for url in re.findall(r'(?:https://[^"\\ ]+?/storage/v1/object/public/|/img/)[^"\\ ]+?\.(?:jpe?g|png|webp)', json.dumps(data)):
    sources.add(url)
for base, _, files in os.walk(os.path.join(ROOT, "public", "img")):
    for f in files:
        if re.search(r"\.(jpe?g|png)$", f, re.I):
            sources.add("/" + os.path.relpath(os.path.join(base, f), os.path.join(ROOT, "public")))

os.makedirs(OUT, exist_ok=True)
done, failed, seen = [], [], {}
with tempfile.TemporaryDirectory() as tmp:
    for src in sorted(sources):
        k = key(src)
        assert seen.setdefault(k, src) == src, f"deux photos portent le nom {k}"
        targets = [os.path.join(OUT, f"{k}-{w}.jpg") for w, _ in WIDTHS]
        if all(os.path.exists(t) for t in targets):
            done.append(k); continue
        try:
            if src.startswith("/"):
                path = os.path.join(ROOT, "public", src.lstrip("/"))
            else:
                path = os.path.join(tmp, "source")
                urllib.request.urlretrieve(src, path)
            info = subprocess.run(["sips", "-g", "pixelWidth", path], capture_output=True, text=True, check=True).stdout
            real = int(info.split("pixelWidth:")[1])
            for (w, q), t in zip(WIDTHS, targets):
                subprocess.run(["sips", "--resampleWidth", str(min(w, real)), "-s", "format", "jpeg", "-s", "formatOptions", str(q), path, "--out", t], capture_output=True, check=True)
            done.append(k)
        except Exception as e:
            failed.append((src, str(e)[:80]))

json.dump(sorted(done), open(os.path.join(ROOT, "src", "lib", "thumbs.json"), "w"), separators=(",", ":"))
print(len(sources), "photos,", len(done), "avec miniatures,", len(failed), "en échec", failed[:5])
