"""Bundle the local Portal concept as one shareable HTML file."""
from base64 import b64encode
from pathlib import Path
import re


ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "ALIE-Portal-Concept-2026-12-02.html"

html = (ROOT / "index.html").read_text(encoding="utf-8")
css = (ROOT / "styles.css").read_text(encoding="utf-8")
js = (ROOT / "app.js").read_text(encoding="utf-8")

for font in (ROOT / "fonts").glob("*.woff2"):
    data = b64encode(font.read_bytes()).decode("ascii")
    css = css.replace(
        f"url('fonts/{font.name}')",
        f"url('data:font/woff2;base64,{data}')",
    )

html, style_count = re.subn(
    r'<link rel="stylesheet" href="styles\.css[^\"]*">',
    lambda _: f"<style>\n{css}\n</style>",
    html,
    count=1,
)
html, script_count = re.subn(
    r'<script src="app\.js[^\"]*"></script>',
    lambda _: f"<script>\n{js}\n</script>",
    html,
    count=1,
)
if style_count != 1 or script_count != 1:
    raise RuntimeError("Expected one stylesheet and one script reference")
if html.count("data:font/woff2;base64,") != 2:
    raise RuntimeError("Expected both bundled font files")
if 'src="app.js' in html or 'href="styles.css' in html or "url('fonts/" in html:
    raise RuntimeError("Standalone HTML has an external asset reference")

OUTPUT.write_text(html, encoding="utf-8")
print(f"{OUTPUT} ({OUTPUT.stat().st_size} bytes, all assets inlined)")
