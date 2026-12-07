import argparse
import math
import shutil
import subprocess
import tempfile
from pathlib import Path
from PIL import Image, ImageDraw

W, H, FPS = 576, 720, 30
OUTLINE = '#49352F'


def poly(draw, points, fill, outline=OUTLINE, width=3):
    draw.polygon(points, fill=fill)
    draw.line(points + [points[0]], fill=outline, width=width, joint='curve')


def ellipse(draw, box, fill, outline=OUTLINE, width=3):
    draw.ellipse(box, fill=fill, outline=outline, width=width)


def draw_frame(t):
    image = Image.new('RGB', (W, H), '#FCEAF1')
    pixels = image.load()
    for y in range(H):
        q = y / H
        color = (255, int(239 - 9 * q), int(245 - 2 * q))
        for x in range(W):
            pixels[x, y] = color
    draw = ImageDraw.Draw(image)
    phase = 2 * math.pi * 1.25 * t
    bounce = (1 - math.cos(phase)) * 0.5
    lift = 9 * bounce
    cx, base = 286, 620 - lift

    def p(x, y):
        return (int(cx + x), int(base + y))

    draw.ellipse((115, 624, 465, 666), fill='#E9CAD5')

    tail_sway = math.sin(phase - 0.55) * 9
    tail = [p(55, -178), p(111, -218 + tail_sway), p(171, -202 + tail_sway), p(204, -157 + tail_sway), p(181, -113 + tail_sway), p(130, -103), p(91, -128)]
    poly(draw, tail, '#A96F53', width=4)
    poly(draw, [p(117, -193 + tail_sway), p(165, -181 + tail_sway), p(184, -151 + tail_sway), p(160, -127 + tail_sway), p(126, -143)], '#F1D6C7', '#F1D6C7', 1)

    leg_shift = math.sin(phase) * 2.5
    for side in (-1, 1):
        x = side * 25
        ellipse(draw, (p(x - 18, -125)[0], p(x - 18, -125)[1], p(x + 18, -49)[0], p(x + 18, -49)[1]), '#A96F53')
        ellipse(draw, (p(x - 25, -64 + leg_shift)[0], p(x - 25, -64 + leg_shift)[1], p(x + 24, -6 + leg_shift)[0], p(x + 24, -6 + leg_shift)[1]), '#F6E5D9')

    poly(draw, [p(-48, -329), p(47, -329), p(73, -220), p(56, -123), p(-57, -123), p(-73, -220)], '#292323', width=5)
    for side in (-1, 1):
        arm = [p(side * 48, -314), p(side * 75, -296), p(side * 96, -225), p(side * 81, -207), p(side * 62, -223)]
        poly(draw, arm, '#292323', width=4)
        ellipse(draw, (p(side * 90 - 12, -229)[0], p(side * 90 - 12, -229)[1], p(side * 90 + 13, -201)[0], p(side * 90 + 13, -201)[1]), '#F1D8C8')

    ellipse(draw, (p(-20, -372)[0], p(-20, -372)[1], p(20, -320)[0], p(20, -320)[1]), '#F2DCCF')
    poly(draw, [p(-91, -480), p(-105, -574), p(-34, -536), p(-5, -481)], '#A96F53', width=5)
    poly(draw, [p(91, -480), p(105, -574), p(34, -536), p(5, -481)], '#A96F53', width=5)
    poly(draw, [p(-82, -493), p(-94, -555), p(-43, -529), p(-23, -492)], '#EFB8B1', '#EFB8B1', 1)
    poly(draw, [p(82, -493), p(94, -555), p(43, -529), p(23, -492)], '#EFB8B1', '#EFB8B1', 1)
    ellipse(draw, (p(-91, -535)[0], p(-91, -535)[1], p(91, -360)[0], p(91, -360)[1]), '#F1D9C9', width=5)

    poly(draw, [p(-86, -431), p(-108, -417), p(-85, -402), p(-102, -388), p(-63, -389)], '#F4E6DC', width=3)
    poly(draw, [p(86, -431), p(108, -417), p(85, -402), p(102, -388), p(63, -389)], '#F4E6DC', width=3)

    poly(draw, [p(-91, -457), p(-103, -496), p(-78, -519), p(-89, -550), p(-43, -534), p(-18, -570), p(10, -540), p(53, -554), p(75, -522), p(102, -496), p(88, -451)], '#76503E', width=5)
    poly(draw, [p(-89, -463), p(-73, -492), p(-50, -503), p(-30, -487), p(-7, -512), p(18, -490), p(42, -508), p(72, -486), p(91, -459), p(60, -442), p(31, -455), p(0, -441), p(-31, -453)], '#8A604A', width=3)
    for points in ([p(-66, -489), p(-44, -516), p(-20, -523)], [p(-28, -478), p(-8, -516), p(12, -526)], [p(9, -479), p(33, -510), p(57, -510)], [p(45, -468), p(68, -490), p(80, -482)]):
        draw.line(points, fill='#B9876D', width=3)

    blink = (t % 3.8) < 0.12
    for side in (-1, 1):
        ex, ey = p(side * 34, -451)
        if blink:
            draw.line((ex - 15, ey, ex + 15, ey), fill='#392A28', width=5)
        else:
            ellipse(draw, (ex - 15, ey - 20, ex + 15, ey + 20), '#392A28', '#392A28', 1)
            ellipse(draw, (ex - 7, ey - 12, ex + 1, ey - 3), '#FFF7F2', '#FFF7F2', 1)
        draw.arc((ex - 18, ey - 34, ex + 17, ey - 22), 190, 350, fill=OUTLINE, width=3)
    ellipse(draw, (p(-6, -414)[0], p(-6, -414)[1], p(6, -408)[0], p(6, -408)[1]), '#805448', '#805448', 1)
    draw.arc((p(-13, -405)[0], p(-13, -405)[1], p(13, -389)[0], p(13, -389)[1]), 5, 175, fill='#75483E', width=3)
    poly(draw, [p(-29, -333), p(-17, -350), p(0, -338), p(17, -350), p(29, -333), p(13, -320), p(-13, -320)], '#F4E6DC', width=2)
    return image


def render(output, duration):
    if not shutil.which('ffmpeg'):
        raise RuntimeError('FFmpeg est requis.')
    output = Path(output)
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='fury-render-') as folder:
        folder = Path(folder)
        for index in range(round(duration * FPS)):
            draw_frame(index / FPS).save(folder / f'frame_{index:06d}.jpg', quality=94)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', str(folder / 'frame_%06d.jpg'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(output)], check=True)
    return output


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Rendu vidéo indépendant Fury')
    parser.add_argument('--output', default='output/fury-test.mp4')
    parser.add_argument('--duration', type=float, default=4.8)
    args = parser.parse_args()
    if not 1 <= args.duration <= 15:
        raise SystemExit('Durée autorisée : 1 à 15 secondes.')
    print(f'Vidéo créée : {render(args.output, args.duration)}')
