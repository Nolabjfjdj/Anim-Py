import math
import subprocess
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[2]
LAYERS = Path("output/fury-rigby2d/layers")
OUT = Path("output/fury-rigby2d/animation")
WIDTH, HEIGHT = 512, 640
FPS = 30
FRAME_COUNT = 550
PERIOD = 0.6


def shifted(layer, dy):
    return layer.transform(
        (WIDTH, HEIGHT),
        Image.Transform.AFFINE,
        (1, 0, 0, 0, 1, -dy),
        resample=Image.Resampling.BICUBIC,
    )


def rotated(layer, angle, pivot):
    px, py = pivot
    radians = math.radians(-angle)
    c, s = math.cos(radians), math.sin(radians)
    a = c
    b = -s
    d = s
    e = c
    xoff = px - a * px - b * py
    yoff = py - d * px - e * py
    return layer.transform(
        (WIDTH, HEIGHT),
        Image.Transform.AFFINE,
        (a, b, xoff, d, e, yoff),
        resample=Image.Resampling.BICUBIC,
    )


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    names = [
        "01_tail", "02_left_leg", "03_right_leg", "04_shorts",
        "05_left_arm", "06_right_arm", "07_torso", "08_head",
    ]
    layers = {
        name: Image.open(LAYERS / f"{name}.png").convert("RGBA")
        for name in names
    }
    for frame in range(FRAME_COUNT):
        t = frame / FPS
        phase = 2 * math.pi * t / PERIOD
        bob = 4.5 * math.sin(phase)
        settle = 0.8 * math.sin(2 * phase + 0.3)
        tail_angle = 6.0 * math.sin(2 * math.pi * t / 1.2 + 0.25)

        canvas = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        order = [
            ("01_tail", 0, tail_angle, (331, 405)),
            ("02_left_leg", bob * 0.55, 0, None),
            ("03_right_leg", bob * 0.55, 0, None),
            ("04_shorts", bob * 0.7, 0, None),
            ("05_left_arm", bob * 0.8 + settle, 1.2 * math.sin(phase), (218, 340)),
            ("06_right_arm", bob * 0.8 - settle, -1.2 * math.sin(phase), (345, 340)),
            ("07_torso", bob, 0, None),
            ("08_head", bob + 1.2 * math.sin(phase + 0.2), 0.7 * math.sin(phase), (258, 220)),
        ]
        for name, dy, angle, pivot in order:
            layer = layers[name]
            if angle and pivot:
                layer = rotated(layer, angle, pivot)
            if dy:
                layer = shifted(layer, dy)
            canvas = Image.alpha_composite(canvas, layer)
        canvas.save(OUT / f"frame-{frame:04d}.png", optimize=True)

    target = Path("output/fury-rigby2d/fury-animation.webm")
    command = [
        "ffmpeg", "-y", "-framerate", str(FPS),
        "-i", str(OUT / "frame-%04d.png"),
        "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p",
        "-auto-alt-ref", "0", "-b:v", "0", "-crf", "28",
        str(target),
    ]
    subprocess.run(command, check=True)


if __name__ == "__main__":
    main()
