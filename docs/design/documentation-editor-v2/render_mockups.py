"""Render the three static documentation concepts to shareable JPEGs."""

from pathlib import Path
import subprocess
import tempfile
from PIL import Image

HERE = Path(__file__).resolve().parent
EDGE = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")

for name, source in (
    ("import-flow-mockup", "import-flow-mockup.html"),
    ("review-flow-mockup", "review-flow-mockup.html"),
    ("reader-flow-mockup", "reader-flow-mockup.html"),
    ("simple-upload", "simple-flow-mockup.html?step=1"),
    ("simple-preview", "simple-flow-mockup.html?step=2"),
    ("simple-reader", "simple-flow-mockup.html?step=3"),
    ("simple-reader-workflow", "simple-flow-mockup.html?step=3&type=workflow"),
    ("simple-reader-technical", "simple-flow-mockup.html?step=3&type=technical"),
):
    png = HERE / f"{name}.png"
    jpg = HERE / f"{name}.jpg"
    with tempfile.TemporaryDirectory(prefix="alie-doc-mock-") as profile:
        subprocess.run(
            [
                str(EDGE),
                "--headless",
                "--disable-gpu",
                "--hide-scrollbars",
                "--no-first-run",
                f"--user-data-dir={profile}",
                "--window-size=1440,1100",
                f"--screenshot={png}",
                (HERE / source.split("?", 1)[0]).as_uri()
                + ("?" + source.split("?", 1)[1] if "?" in source else ""),
            ],
            check=True,
            timeout=30,
        )
    with Image.open(png) as image:
        image.convert("RGB").save(jpg, quality=91, optimize=True)
    png.unlink()
    print(jpg)
