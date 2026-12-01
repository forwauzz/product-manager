"""Render the three static documentation concepts to shareable JPEGs."""

from pathlib import Path
import subprocess
import tempfile
from PIL import Image

HERE = Path(__file__).resolve().parent
EDGE = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")

for name in ("import-flow-mockup", "review-flow-mockup", "reader-flow-mockup"):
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
                (HERE / f"{name}.html").as_uri(),
            ],
            check=True,
            timeout=30,
        )
    with Image.open(png) as image:
        image.convert("RGB").save(jpg, quality=91, optimize=True)
    png.unlink()
    print(jpg)
