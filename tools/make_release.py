"""Package Math Coach for GitHub Pages (or any static host).

Copies only the files the app needs into release/math-coach-site/ and zips them to
release/math-coach-site.zip. Run from the math-coach folder:

    python3 tools/make_release.py
"""
import json
import pathlib
import re
import shutil
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "release" / "math-coach-site"
ZIP = ROOT / "release" / "math-coach-site.zip"

FILES = ["index.html", "manifest.webmanifest", "sw.js", "css/styles.css", "INSTALL.md", "tests.html", "tests-hs.html"]
FILES += [f"js/{p.name}" for p in sorted((ROOT / "js").glob("*.js"))]
FILES += [f"icons/{p.name}" for p in sorted((ROOT / "icons").glob("*.png"))]

# Every file the service worker pre-caches must exist in the release, or offline install fails.
sw = (ROOT / "sw.js").read_text()
cached = re.findall(r'"([^"]+\.(?:html|webmanifest|css|js|png))"', sw)
missing = [f for f in cached if not (ROOT / f).exists()]
if missing:
    raise SystemExit(f"sw.js caches files that don't exist: {missing}")
uncached = [f for f in FILES if f.startswith("js/") and f not in cached]
if uncached:
    raise SystemExit(f"js files missing from sw.js FILES list (won't work offline): {uncached}")
json.loads((ROOT / "manifest.webmanifest").read_text())  # must be valid JSON

if OUT.exists():
    shutil.rmtree(OUT)
for f in FILES:
    dst = OUT / f
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(ROOT / f, dst)
(OUT / ".nojekyll").write_text("")  # tell GitHub Pages to serve the files as-is

with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED) as z:
    for p in sorted(OUT.rglob("*")):
        if p.is_file():
            z.write(p, p.relative_to(OUT))

version = re.search(r'VERSION = "([^"]+)"', sw).group(1)
size = sum(p.stat().st_size for p in OUT.rglob("*") if p.is_file())
print(f"{version}: {len(FILES) + 1} files, {size / 1024:.0f} KB -> {OUT}")
print(f"zip: {ZIP} ({ZIP.stat().st_size / 1024:.0f} KB)")
