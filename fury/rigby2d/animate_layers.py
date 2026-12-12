import math
import subprocess
from pathlib import Path

import cv2
import numpy as np
from PIL import Image


SOURCE = Path("fury/rigby2d/source/reference.webp")
OUT = Path("output/fury-rigby2d")
WIDTH, HEIGHT = 512, 640
FPS = 30
DURATION = 18.368
FRAME_COUNT = round(FPS * DURATION)


def extract_character(path):
    image = cv2.imread(str(path), cv2.IMREAD_COLOR)
    if image is None:
        raise SystemExit(f"Impossible de lire la reference : {path}")
    height, width = image.shape[:2]
    if (width, height) != (WIDTH, HEIGHT):
        image = cv2.resize(image, (WIDTH, HEIGHT), interpolation=cv2.INTER_CUBIC)
    mask = np.zeros((HEIGHT, WIDTH), np.uint8)
    bg_model = np.zeros((1, 65), np.float64)
    fg_model = np.zeros((1, 65), np.float64)
    cv2.grabCut(
        image,
        mask,
        (125, 45, 365, 525),
        bg_model,
        fg_model,
        12,
        cv2.GC_INIT_WITH_RECT,
    )
    alpha = np.where(
        (mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0
    ).astype(np.uint8)
    alpha = cv2.medianBlur(alpha, 3)
    alpha = cv2.GaussianBlur(alpha, (3, 3), 0.45)
    rgba = cv2.cvtColor(image, cv2.COLOR_BGR2RGBA)
    rgba[:, :, 3] = alpha
    return rgba


def animate_frame(source, frame):
    t = frame / FPS
    phase = 2.0 * math.pi * t / 0.72

    bob = 2.2 * math.sin(phase)
    squash = 0.009 * (0.5 + 0.5 * math.cos(phase))
    body_sway = 0.7 * math.sin(phase + 0.35)
    tail_angle = math.radians(5.5 * math.sin(2.0 * math.pi * t / 1.65 + 0.2))

    yy, xx = np.mgrid[0:HEIGHT, 0:WIDTH].astype(np.float32)

    hip_x, hip_y = 258.0, 405.0
    map_y = hip_y + (yy - hip_y) / (1.0 - squash) - bob
    map_x = xx - body_sway

    tail_x, tail_y = 338.0, 407.0
    dx = xx - tail_x
    dy = yy - tail_y
    distance = ((xx - 402.0) / 88.0) ** 2 + ((yy - 414.0) / 82.0) ** 2
    weight = np.exp(-0.5 * distance).astype(np.float32)
    c = math.cos(tail_angle)
    s = math.sin(tail_angle)
    rotated_x = dx * c + dy * s
    rotated_y = -dx * s + dy * c
    map_x += weight * (rotated_x - dx)
    map_y += weight * (rotated_y - dy)

    map_x = np.clip(map_x, 0, WIDTH - 1).astype(np.float32)
    map_y = np.clip(map_y, 0, HEIGHT - 1).astype(np.float32)
    warped = cv2.remap(
        source,
        map_x,
        map_y,
        interpolation=cv2.INTER_CUBIC,
        borderMode=cv2.BORDER_CONSTANT,
        borderValue=(0, 0, 0, 0),
    )
    return Image.fromarray(warped, "RGBA")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    source = extract_character(SOURCE)
    Image.fromarray(source, "RGBA").save(OUT / "character-cutout.png")
    frame_dir = OUT / "frames"
    frame_dir.mkdir(parents=True, exist_ok=True)

    for frame in range(FRAME_COUNT):
        animate_frame(source, frame).save(
            frame_dir / f"frame-{frame:04d}.png", optimize=True
        )

    target = OUT / "fury-animation.webm"
    subprocess.run(
        [
            "ffmpeg", "-y", "-framerate", str(FPS),
            "-i", str(frame_dir / "frame-%04d.png"),
            "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p",
            "-auto-alt-ref", "0", "-b:v", "0", "-crf", "24",
            str(target),
        ],
        check=True,
    )


if __name__ == "__main__":
    main()
