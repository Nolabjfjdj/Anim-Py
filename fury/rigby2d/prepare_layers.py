import argparse
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw


PARTS = [
    ("01_tail", [(318,343),(345,329),(377,334),(409,323),(439,344),(460,376),(460,424),(447,461),(416,484),(374,488),(340,470),(320,448),(330,417),(321,390)]),
    ("02_left_leg", [(184,429),(225,430),(252,437),(254,475),(251,516),(247,550),(218,554),(185,545),(183,515)]),
    ("03_right_leg", [(270,430),(300,426),(345,430),(350,475),(348,520),(344,550),(313,555),(283,550),(267,530)]),
    ("04_shorts", [(176,375),(213,380),(252,385),(288,387),(326,381),(355,375),(354,440),(340,457),(300,455),(287,448),(270,455),(230,456),(194,446),(177,429)]),
    ("05_left_arm", [(204,318),(239,322),(237,364),(225,398),(211,411),(192,399),(186,380),(190,350)]),
    ("06_right_arm", [(321,319),(350,322),(363,347),(369,379),(360,400),(345,408),(330,394),(321,361)]),
    ("07_torso", [(215,244),(251,242),(287,247),(323,242),(349,260),(372,306),(367,357),(356,393),(331,400),(288,399),(244,399),(217,390),(197,357),(202,306)]),
    ("08_head", [(149,66),(367,66),(369,248),(350,267),(321,266),(288,261),(251,265),(220,264),(181,251),(148,220)]),
]


def make_layers(source: Path, output: Path):
    image = cv2.imread(str(source), cv2.IMREAD_COLOR)
    if image is None:
        raise SystemExit(f"Impossible de lire l'image source : {source}")
    height, width = image.shape[:2]
    if width * 640 != height * 512:
        raise SystemExit(f"Format de reference inattendu : {width}x{height}")
    sx, sy = width / 512.0, height / 640.0

    gc_mask = np.zeros((height, width), np.uint8)
    bg_model = np.zeros((1, 65), np.float64)
    fg_model = np.zeros((1, 65), np.float64)
    rect = (round(140*sx), round(65*sy), round(330*sx), round(490*sy))
    cv2.grabCut(image, gc_mask, rect, bg_model, fg_model, 8, cv2.GC_INIT_WITH_RECT)
    foreground = np.where(
        (gc_mask == cv2.GC_FGD) | (gc_mask == cv2.GC_PR_FGD), 255, 0
    ).astype(np.uint8)
    foreground = cv2.GaussianBlur(foreground, (3, 3), 0.55)

    output.mkdir(parents=True, exist_ok=True)
    rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    composite = Image.new("RGBA", (width, height), (0, 0, 0, 0))

    for name, points in PARTS:
        region = Image.new("L", (width, height), 0)
        scaled_points = [(round(x*sx), round(y*sy)) for x, y in points]
        ImageDraw.Draw(region).polygon(scaled_points, fill=255)
        region_mask = cv2.GaussianBlur(np.asarray(region), (3, 3), 0.45)
        alpha = (
            foreground.astype(np.float32) / 255.0
            * region_mask.astype(np.float32) / 255.0
        )
        alpha = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)
        rgba = np.dstack((rgb, alpha))
        layer = Image.fromarray(rgba, "RGBA")
        layer_path = output / f"{name}.png"
        layer.save(layer_path, optimize=True)
        composite = Image.alpha_composite(composite, layer)

    composite.save(output / "assembled-preview.png", optimize=True)
    (output / "LAYER_ORDER.txt").write_text(
        "Back to front draw order:\n" + "\n".join(name for name, _ in PARTS) + "\n",
        encoding="utf-8",
    )


def main():
    parser = argparse.ArgumentParser(description="Prepare layered Fury PNG artwork for Rigby2D")
    parser.add_argument("--input", default="fury/rigby2d/source/reference.webp")
    parser.add_argument("--output", default="output/fury-rigby2d/layers")
    args = parser.parse_args()
    make_layers(Path(args.input), Path(args.output))


if __name__ == "__main__":
    main()
