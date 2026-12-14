import argparse
import base64
import math
from pathlib import Path

from playwright.sync_api import sync_playwright

FPS = 24
ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "output" / "movie.html"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=ROOT / "output" / "preview")
    parser.add_argument("--scenes", default="all", help="ex: all ou 0,3,5")
    args = parser.parse_args()

    if not HTML.is_file():
        raise FileNotFoundError("movie.html absent. Lance d'abord scripts/build_movie.py.")
    args.output.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.goto(HTML.resolve().as_uri(), wait_until="load")
        page.wait_for_function("typeof window.draw === 'function' && Array.isArray(window.SCENE_RANGES)")
        ranges = page.evaluate("window.SCENE_RANGES")

        if args.scenes == "all":
            wanted = list(range(len(ranges)))
        else:
            wanted = [int(s) for s in args.scenes.split(",") if s.strip() != ""]

        for index in wanted:
            if index < 0 or index >= len(ranges):
                print(f"Scene {index} ignoree (hors limites)")
                continue
            start = float(ranges[index]["start"])
            end = float(ranges[index]["end"])
            duration = end - start
            targets = [start + 0.4, start + duration * 0.5, end - 0.3]
            targets = [max(start, min(end - 1 / FPS, t)) for t in targets]

            # Echauffement : camera et mouvements dependent des images precedentes
            frame = math.floor(max(0.0, start - 1.6) * FPS)
            for number, target in enumerate(targets):
                target_frame = math.floor(target * FPS)
                while frame < target_frame:
                    page.evaluate("(t) => window.draw(t)", frame / FPS)
                    frame += 1
                encoded = page.evaluate(
                    "(t) => { window.draw(t); return document.getElementById('c').toDataURL('image/png').split(',')[1]; }",
                    target_frame / FPS,
                )
                frame = target_frame + 1
                path = args.output / f"scene-{index}-{number + 1}.png"
                path.write_bytes(base64.b64decode(encoded))
                print(f"{path.name} (t={target:.2f}s)")

        browser.close()

    if errors:
        (args.output / "console-errors.txt").write_text("\n".join(errors), encoding="utf-8")
        print(f"{len(errors)} erreur(s) console, voir console-errors.txt")


if __name__ == "__main__":
    main()
