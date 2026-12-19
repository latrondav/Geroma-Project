"""Check that every internal link and asset in dist/ resolves to a built file.

Usage: python scripts/check_links.py [base_path]   e.g. "/" or "/Geroma-Project/"
"""
import re
import sys
from pathlib import Path
from urllib.parse import urlparse, unquote

DIST = Path(__file__).resolve().parent.parent / "dist"
BASE = sys.argv[1] if len(sys.argv) > 1 else "/"
ATTR = re.compile(r'(?:href|src|data-src|data-hs|data-vehicles|data-estimator)="([^"]+)"|srcset="([^"]+)"')

bad = []
for page in DIST.rglob("*.html"):
    html = page.read_text(encoding="utf-8")
    refs = []
    for m in ATTR.finditer(html):
        if m.group(1):
            refs.append(m.group(1))
        else:
            refs += [p.strip().split(" ")[0] for p in m.group(2).split(",")]
    for ref in refs:
        u = urlparse(ref)
        if u.scheme or ref.startswith(("#", "mailto:", "tel:", "//")):
            continue
        path = unquote(u.path)
        if not path.startswith(BASE):
            bad.append(f"{page.relative_to(DIST)}: {ref} (outside base {BASE})")
            continue
        rel = path[len(BASE):]
        target = DIST / rel
        if path.endswith("/"):
            target = target / "index.html"
        if not target.exists():
            bad.append(f"{page.relative_to(DIST)}: {ref}")

print("\n".join(sorted(set(bad))) or f"all internal links OK (base {BASE})")
sys.exit(1 if bad else 0)
