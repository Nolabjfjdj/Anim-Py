import math
from PIL import Image, ImageDraw, ImageFilter


DEFAULT_CHARACTER = {
    "name": "Personnage",
    "skin": "#F4C9B8",
    "hair": "#E87927",
    "shirt": "#2478D5",
    "pants": "#34466D",
    "shoes": "#F2EEE8",
    "outline": "#392078",
    "hair_style": "bald",
    "character_type": "boy",
}


def _scaled_box(cx, fy, box, scale):
    return tuple(int(v) for v in (cx + box[0] * scale, fy + box[1] * scale,
                                  cx + box[2] * scale, fy + box[3] * scale))


def _gradient_ellipse(image, box, top, bottom, outline, width):
    x0, y0, x1, y1 = [int(v) for v in box]
    grad = Image.new("RGBA", (max(1, x1 - x0), max(1, y1 - y0)), (0, 0, 0, 0))
    pixels = grad.load()

    def rgb(value):
        value = value.lstrip("#")
        return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))

    a, b = rgb(top), rgb(bottom)
    for y in range(grad.height):
        t = y / max(1, grad.height - 1)
        color = tuple(int(a[k] * (1 - t) + b[k] * t) for k in range(3)) + (255,)
        for x in range(grad.width):
            pixels[x, y] = color

    mask = Image.new("L", grad.size, 0)
    ImageDraw.Draw(mask).ellipse((0, 0, grad.width - 1, grad.height - 1), fill=255)
    image.alpha_composite(Image.composite(grad, Image.new("RGBA", grad.size), mask), (x0, y0))
    ImageDraw.Draw(image).ellipse((x0, y0, x1, y1), outline=outline, width=width)


def _line(draw, points, fill, width):
    draw.line(points, fill=fill, width=width, joint="curve")


def _limb(image, points, fill, shade, outline, width):
    draw = ImageDraw.Draw(image)
    _line(draw, points, outline, width + max(3, width // 5))
    _line(draw, points, fill, width - max(2, width // 7))
    if len(points) > 2:
        for x, y in points[1:-1]:
            radius = max(3, width // 2)
            draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=fill)
    if len(points) >= 2:
        x0, y0 = points[0]
        x1, y1 = points[-1]
        draw.line((x0 - width * .18, y0 - width * .18,
                   x1 - width * .18, y1 - width * .18), fill=shade,
                  width=max(2, width // 7))


def draw_character(draw: ImageDraw.ImageDraw, x: float, feet_y: float, character: dict,
                   time_s: float, pose: str = "idle", emotion: str = "neutral",
                   talking: bool = False, scale: float = 1.0):
    c = {**DEFAULT_CHARACTER, **character}
    image = draw._image
    s = scale
    outline = c["outline"]
    kind = c.get("character_type", "boy")
    stroke = max(3, int(7 * s))
    walk = math.sin(time_s * 7.5)
    moving = pose in ("walk", "run", "approach")
    bounce = abs(math.cos(time_s * 7.5)) * 4 if moving else math.sin(time_s * 2.1) * 1.5
    fy = feet_y - bounce * s
    cx = x

    def box(values):
        return _scaled_box(cx, fy, values, s)

    def pt(px, py):
        return (int(cx + px * s), int(fy + py * s))

    shadow = Image.new("RGBA", image.size, (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadow)
    shadow_draw.ellipse((cx - 66 * s, fy - 13 * s, cx + 66 * s, fy + 8 * s),
                        fill=(16, 10, 30, 95))
    image.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(max(2, int(12 * s)))))

    # Legs start behind the waist so the trousers visibly join the top.
    leg_width = max(8, int(24 * s))
    for side in (-1, 1):
        swing = walk * 13 * side if moving else 0
        hip = pt(side * 18, -99)
        knee = pt(side * 19 + swing * .35, -53)
        ankle = pt(side * 19 + swing, -14)
        _limb(image, [hip, knee, ankle], c["pants"], "#566487", outline, leg_width)
        d = ImageDraw.Draw(image)
        shoe = box((side * 19 - 20 + swing, -27, side * 19 + 21 + swing, -3))
        d.rounded_rectangle(shoe, radius=int(10 * s), fill=c["shoes"],
                            outline=outline, width=max(2, int(4 * s)))
        d.arc(box((side * 19 - 14 + swing, -24, side * 19 + 14 + swing, -7)),
              190, 345, fill="#B7B4C0", width=max(2, int(3 * s)))

    d = ImageDraw.Draw(image)

    # Neck is behind both the head and the collar. The overlaps remove the visible gap.
    neck = box((-17, -224, 17, -163))
    d.rounded_rectangle(neck, radius=int(9 * s), fill=c["skin"],
                        outline=outline, width=max(2, int(4 * s)))

    # One continuous torso silhouette, with a shaped waist and shoulders.
    torso_points = [
        pt(-23, -190), pt(-43, -181), pt(-54, -160), pt(-48, -111),
        pt(-42, -83), pt(42, -83), pt(48, -111), pt(54, -160),
        pt(43, -181), pt(23, -190)
    ]
    d.polygon(torso_points, fill=c["shirt"])
    d.line(torso_points + [torso_points[0]], fill=outline, width=stroke, joint="curve")
    if kind == "boy":
        d.polygon([pt(-37, -169), pt(-23, -180), pt(-16, -91), pt(-37, -91)],
                  fill="#4C9BEA")
        d.polygon([pt(37, -169), pt(23, -180), pt(16, -91), pt(37, -91)],
                  fill="#1556A9")
    else:
        d.line([pt(-38, -91), pt(38, -91)], fill="#B7AA9A", width=max(2, int(3 * s)))
        d.arc(box((-25, -198, 25, -158)), 8, 172, fill="#A99B8C", width=max(2, int(3 * s)))

    # Sleeves belong to the shirt. Exposed arms begin only after a clear cuff.
    arm_swing = walk * 10 if moving else math.sin(time_s * 1.7) * 1.5
    for side in (-1, 1):
        shoulder = pt(side * 39, -164)
        if pose == "wave" and side == 1:
            elbow = pt(59, -201 + math.sin(time_s * 5) * 3)
            hand = pt(68, -246 + math.sin(time_s * 5) * 4)
        elif pose == "hug":
            elbow = pt(side * 48, -126)
            hand = pt(side * 13, -116)
        else:
            elbow = pt(side * (55 + arm_swing * .35), -125)
            hand = pt(side * (60 + arm_swing * .6), -91)

        sleeve_width = max(8, int(21 * s))
        _limb(image, [shoulder, elbow], c["shirt"], "#1556A9", outline, sleeve_width)
        d = ImageDraw.Draw(image)
        ex, ey = elbow
        cuff_width = max(3, int(4 * s))
        d.ellipse((ex - sleeve_width // 2, ey - sleeve_width // 2,
                   ex + sleeve_width // 2, ey + sleeve_width // 2),
                  fill=c["shirt"], outline=outline, width=cuff_width)

        forearm_width = max(7, int(14 * s))
        _limb(image, [elbow, hand], c["skin"], "#E6A997", outline, forearm_width)
        hx, hy = hand
        hand_radius = 8 * s
        d.ellipse((hx - hand_radius, hy - hand_radius,
                   hx + hand_radius, hy + hand_radius),
                  fill=c["skin"], outline=outline, width=max(2, int(3 * s)))

    # Collar and hoodie details are drawn over the torso, not floating on it.
    d = ImageDraw.Draw(image)
    if kind == "boy":
        d.arc(box((-27, -198, 27, -158)), 8, 172, fill=outline, width=max(3, int(5 * s)))
        d.line([pt(-3, -166), pt(-3, -96)], fill="#9BC9F4", width=max(2, int(3 * s)))
        d.line([pt(-29, -145), pt(-19, -121)], fill="#A6D3F4", width=max(2, int(3 * s)))
        d.line([pt(29, -145), pt(18, -121)], fill="#164E99", width=max(2, int(3 * s)))
        d.arc(box((-23, -158, 23, -111)), 10, 170, fill="#A8D4F5", width=max(2, int(3 * s)))
    else:
        d.arc(box((-27, -198, 27, -158)), 8, 172, fill=outline, width=max(3, int(4 * s)))
        d.line([pt(-38, -111), pt(38, -111)], fill="#E9DED0", width=max(2, int(3 * s)))

    # Head overlaps the neck so the silhouette reads as one connected character.
    head = box((-76, -356, 76, -194))
    _gradient_ellipse(image, head, "#FFE0D2", c["skin"], outline, stroke)


    hair_style = c.get("hair_style", "bald")
    d = ImageDraw.Draw(image)
    if kind == "girl" or hair_style in ("bob", "long", "fringe"):
        d.pieslice(box((-78, -368, 78, -215)), 180, 360,
                   fill=c["hair"], outline=outline, width=max(3, int(5 * s)))
        d.polygon([pt(-74, -291), pt(-65, -337), pt(-35, -361), pt(5, -366),
                   pt(49, -348), pt(74, -311), pt(61, -276), pt(47, -301),
                   pt(21, -319), pt(-10, -306), pt(-38, -322)],
                  fill=c["hair"], outline=outline)
        for side in (-1, 1):
            lock = box((side * 53 - 22, -310, side * 73 + 3, -177))
            d.rounded_rectangle(lock, radius=int(17 * s), fill=c["hair"],
                                outline=outline, width=max(3, int(4 * s)))
            d.line([pt(side * 61, -300), pt(side * 62, -213)],
                   fill="#FFAA51", width=max(2, int(4 * s)))
        for points in (
            [pt(-67, -307), pt(-39, -337), pt(-14, -344), pt(5, -337)],
            [pt(-40, -315), pt(-15, -347), pt(10, -354), pt(31, -340)],
            [pt(9, -340), pt(36, -346), pt(60, -326)]
        ):
            _line(d, points, "#FFB15B", max(2, int(4 * s)))
        _line(d, [pt(-66, -307), pt(-35, -329), pt(-12, -333)],
              "#6A2B70", max(2, int(3 * s)))

    romantic_blush = emotion in ("love", "shy")
    blush_alpha = 190 if romantic_blush else 24
    cheek_layer = Image.new("RGBA", image.size, (0, 0, 0, 0))
    cheek_draw = ImageDraw.Draw(cheek_layer)
    for side in (-1, 1):
        cheek_draw.ellipse(box((side * 51 - 10, -250, side * 51 + 10, -235)),
                           fill=(230, 105, 125, blush_alpha))
    cheek_layer = cheek_layer.filter(ImageFilter.GaussianBlur(max(2, int(5 * s))))
    image.alpha_composite(cheek_layer)
    d = ImageDraw.Draw(image)
    line_alpha = 210 if romantic_blush else 32
    for side in (-1, 1):
        for offset in (-6, 0, 6):
            x0 = cx + (side * 51 + offset - 2) * s
            y0 = fy - 247 * s
            x1 = cx + (side * 51 + offset + 2) * s
            y1 = fy - 239 * s
            d.line((x0, y0, x1, y1), fill=(194, 55, 79, line_alpha),
                   width=max(1, int(2 * s)))

    blink = (time_s % 4.3) < .12
    for side in (-1, 1):
        ex = cx + side * 31 * s
        ey = fy - 275 * s
        brow_y = fy - 303 * s
        if emotion == "angry":
            d.line((ex - 15 * s, brow_y - 3 * s, ex + 12 * s, brow_y + 5 * s),
                   fill=outline, width=max(4, int(7 * s)))
        elif emotion == "sad":
            d.line((ex - 14 * s, brow_y + 3 * s, ex + 13 * s, brow_y - 5 * s),
                   fill=outline, width=max(4, int(7 * s)))
        else:
            d.arc((ex - 18 * s, brow_y - 7 * s, ex + 17 * s, brow_y + 10 * s),
                  190, 350, fill=outline, width=max(3, int(6 * s)))
        if blink:
            d.line((ex - 9 * s, ey, ex + 9 * s, ey), fill=outline,
                   width=max(3, int(5 * s)))
        else:
            d.ellipse(box((side * 31 - 13, -294, side * 31 + 13, -254)),
                      fill="#4B247F")
            d.ellipse(box((side * 31 - 7, -286, side * 31 + 2, -275)),
                      fill="#F8D8CF")
            d.ellipse(box((side * 31 + 4, -265, side * 31 + 9, -260)),
                      fill="#F8D8CF")
        if emotion in ("love", "shy"):
            d.ellipse(box((side * 54 - 7, -251, side * 54 + 7, -238)),
                      fill="#E88991")
            d.line((ex - 12 * s, fy - 247 * s, ex - 18 * s, fy - 237 * s),
                   fill="#E88991", width=max(2, int(3 * s)))

    if kind == "girl":
        for side in (-1, 1):
            ex = cx + side * 31 * s
            d.line((ex - 13 * s, fy - 272 * s, ex - 20 * s, fy - 280 * s),
                   fill=outline, width=max(3, int(5 * s)))
            d.line((ex + 11 * s, fy - 272 * s, ex + 18 * s, fy - 280 * s),
                   fill=outline, width=max(3, int(5 * s)))

    if emotion == "surprised":
        d.ellipse(box((-9, -238, 9, -216)), fill="#54234E")
    elif talking:
        mouth_h = 12 + 7 * abs(math.sin(time_s * 10))
        d.ellipse(box((-12, -238, 12, -238 + mouth_h)), fill="#54234E")
    elif emotion in ("happy", "love", "shy"):
        d.arc(box((-17, -246, 17, -217)), 5, 175,
              fill=outline, width=max(3, int(5 * s)))
    elif emotion == "sad":
        d.arc(box((-15, -222, 15, -204)), 190, 350,
              fill=outline, width=max(3, int(5 * s)))
    else:
        d.ellipse(box((-8, -231, 8, -225)), fill=outline)
