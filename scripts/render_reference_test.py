import argparse
import shutil
import subprocess
import tempfile
import time
from pathlib import Path

from playwright.sync_api import sync_playwright


FPS = 24
DEFAULT_DURATION = 42.2


def render(html_path: Path, output_path: Path, duration: float):
    html_path = html_path.resolve()
    output_path = output_path.resolve()
    if not html_path.is_file():
        raise FileNotFoundError(f"Fichier HTML introuvable : {html_path}")
    if duration <= 0 or duration > 180:
        raise ValueError("La durée doit être comprise entre 0 et 180 secondes.")
    if not shutil.which("ffmpeg"):
        raise RuntimeError("FFmpeg est introuvable.")

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="anim-py-reference-") as temp:
        frames = Path(temp)
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch()
            page = browser.new_page(
                viewport={"width": 1920, "height": 1080},
                device_scale_factor=1,
            )
            page.goto(html_path.as_uri(), wait_until="load")
            page.wait_for_function("typeof window.draw === 'function'")
            page.evaluate("document.body.style.margin = '0'")
            canvas = page.locator("canvas")
            if canvas.count() != 1:
                raise RuntimeError("Le rendu doit contenir exactement un canvas.")
            for frame_index in range(int(duration * FPS)):
                current_time = frame_index / FPS
                page.evaluate("(t) => window.draw(t)", current_time)
                canvas.screenshot(
                    path=str(frames / f"frame_{frame_index:06d}.jpg"),
                    type="jpeg",
                    quality=94,
                )
            browser.close()

        command = [
            "ffmpeg", "-y", "-loglevel", "error",
            "-framerate", str(FPS),
            "-i", str(frames / "frame_%06d.jpg"),
            "-c:v", "libx264", "-preset", "medium", "-crf", "18",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            str(output_path),
        ]
        subprocess.run(command, check=True)
    return output_path


def main():
    parser = argparse.ArgumentParser(
        description="Rendu MP4 du moteur d'animation de référence"
    )
    parser.add_argument(
        "--html",
        default="claude-engine/v/s8.html",
        help="Fichier HTML contenant la scène animée",
    )
    parser.add_argument(
        "--output",
        default="output/anim-py-reference-test.mp4",
        help="Chemin du MP4 à créer",
    )
    parser.add_argument(
        "--duration",
        type=float,
        default=DEFAULT_DURATION,
        help="Durée du rendu en secondes",
    )
    args = parser.parse_args()
    result = render(Path(args.html), Path(args.output), args.duration)
    print(f"Vidéo créée : {result}")


if __name__ == "__main__":
    main()
