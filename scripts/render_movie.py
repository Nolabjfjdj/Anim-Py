import argparse
import base64
import math
import shutil
import subprocess
from pathlib import Path

from playwright.sync_api import sync_playwright

FPS = 24
ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "output" / "movie.html"

def render(scene_index: int, output: Path):
    if not HTML.is_file():
        raise FileNotFoundError("movie.html absent. Lance d'abord scripts/build_movie.py.")
    if not shutil.which("ffmpeg"):
        raise RuntimeError("FFmpeg est introuvable.")
    output.parent.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
        page.goto(HTML.resolve().as_uri(), wait_until="load")
        page.wait_for_function("typeof window.draw === 'function' && Array.isArray(window.SCENE_RANGES)")
        ranges = page.evaluate("window.SCENE_RANGES")
        if scene_index < 0 or scene_index >= len(ranges):
            raise ValueError(f"Numéro de scène invalide : {scene_index}")
        start = float(ranges[scene_index]["start"])
        end = float(ranges[scene_index]["end"])
        first = max(0.0, start - 1.6)
        for frame in range(math.floor(first * FPS), math.ceil(start * FPS)):
            page.evaluate("(t) => window.draw(t)", frame / FPS)

        command = [
            "ffmpeg", "-y", "-loglevel", "error",
            "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", str(FPS), "-i", "-",
            "-an", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "20",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(output)
        ]
        process = subprocess.Popen(command, stdin=subprocess.PIPE)
        try:
            frame_count = math.ceil((end - start) * FPS)
            for index in range(frame_count):
                timestamp = start + index / FPS
                encoded = page.evaluate(
                    "(t) => { window.draw(t); return document.getElementById('c').toDataURL('image/jpeg', 0.88).split(',')[1]; }",
                    timestamp
                )
                process.stdin.write(base64.b64decode(encoded))
        finally:
            process.stdin.close()
        result = process.wait()
        browser.close()
        if result != 0:
            raise RuntimeError(f"FFmpeg a échoué avec le code {result}.")
    print(f"Scène {scene_index + 1} exportée : {output} ({end - start:.1f} s)")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--scene", type=int, required=True, help="Index de scène, de 0 à 7")
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    render(args.scene, args.output)

if __name__ == "__main__":
    main()
