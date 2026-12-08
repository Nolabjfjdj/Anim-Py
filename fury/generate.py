import argparse
import shutil
import subprocess
import tempfile
from pathlib import Path

import cairosvg

from renderers.svg import HEIGHT, WIDTH, svg_frame

FPS, SCALE = 30, 2
RENDER_ENGINE = "cairosvg-vector"


def render(output, duration):
    if not shutil.which("ffmpeg"):
        raise RuntimeError("FFmpeg est requis pour encoder la vidéo.")
    output = Path(output)
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="fury-render-") as temp:
        temp = Path(temp)
        for frame in range(round(duration * FPS)):
            svg = svg_frame(frame / FPS).encode("utf-8")
            cairosvg.svg2png(bytestring=svg, write_to=str(temp / f"frame_{frame:06d}.png"),
                            output_width=WIDTH * SCALE, output_height=HEIGHT * SCALE)
        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS),
            "-i", str(temp / "frame_%06d.png"), "-vf", f"scale={WIDTH}:{HEIGHT}:flags=lanczos",
            "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart", str(output)
        ], check=True)
    return output


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Rendu des animations Fury")
    parser.add_argument("--output", default="output/fury-test.mp4")
    parser.add_argument("--duration", type=float, default=4.8)
    args = parser.parse_args()
    if not 1 <= args.duration <= 15:
        raise SystemExit("Duree autorisee : 1 a 15 secondes.")
    print(f"Video creee : {render(args.output, args.duration)}")
