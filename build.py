from pathlib import Path
from shutil import copy2

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "dist"
PUBLIC_FILES = ("index.html", "app.js", "style.css", "content.json", "sympolab_logo.jpg")

OUTPUT.mkdir(exist_ok=True)
for filename in PUBLIC_FILES:
    copy2(ROOT / filename, OUTPUT / filename)

print(f"Copied {len(PUBLIC_FILES)} website files to {OUTPUT}")
