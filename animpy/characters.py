import math
from PIL import ImageDraw


DEFAULT_CHARACTER = {
    "name": "Personnage",
    "skin": "#F2C6A5",
    "hair": "#493126",
    "shirt": "#E45B55",
    "pants": "#354A70",
    "shoes": "#F4F0E8",
    "eyes": "#28243A",
    "hair_style": "short",
}


def _mix(a, b, t):
    return a + (b - a) * t


def draw_character(draw: ImageDraw.ImageDraw, x: float, feet_y: float, character: dict,
                   time_s: float, pose: str = "idle", emotion: str = "neutral",
                   talking: bool = False, scale: float = 1.0):
    c = {**DEFAULT_CHARACTER, **character}
    s = scale
    walk = math.sin(time_s * 8) if pose == "walk" else 0.0
    bounce = abs(math.cos(time_s * 8)) * 5 * s if pose == "walk" else math.sin(time_s * 2.2) * 2 * s
    cx = x
    fy = feet_y - bounce

    def pt(px, py):
        return (int(cx + px * s), int(fy + py * s))

    outline = "#29233D"
    line = max(2, int(5 * s))

    # Legs and shoes
    for side in (-1, 1):
        swing = walk * 13 * side
        hip = pt(side * 17, -83)
        knee = pt(side * 17 + swing * 0.35, -45)
        ankle = pt(side * 17 + swing, -12)
        draw.line([hip, knee, ankle], fill=outline, width=line + int(8*s))
        draw.line([hip, knee, ankle], fill=c["pants"], width=line)
        sx, sy = ankle
        draw.ellipse((sx-13*s, sy-7*s, sx+15*s, sy+5*s), fill=c["shoes"], outline=outline, width=max(1,int(3*s)))

    # Body
    draw.rounded_rectangle((int(cx-34*s), int(fy-119*s), int(cx+34*s), int(fy-68*s)),
                           radius=int(18*s), fill=c["shirt"], outline=outline, width=line)

    # Arms
    arm_swing = walk * 10
    for side in (-1, 1):
        shoulder = pt(side * 29, -110)
        elbow = pt(side * (43 + arm_swing * 0.25), -91)
        hand = pt(side * (46 + arm_swing * 0.5), -70)
        draw.line([shoulder, elbow, hand], fill=outline, width=line + int(7*s))
        draw.line([shoulder, elbow, hand], fill=c["skin"], width=line)

    # Neck and oversized head
    draw.rectangle((int(cx-10*s), int(fy-145*s), int(cx+10*s), int(fy-119*s)), fill=c["skin"])
    head_box = (int(cx-48*s), int(fy-236*s), int(cx+48*s), int(fy-139*s))
    draw.ellipse(head_box, fill=c["skin"], outline=outline, width=line)

    # Hair cap and simple hairstyle
    draw.pieslice((int(cx-50*s), int(fy-246*s), int(cx+50*s), int(fy-154*s)),
                  180, 360, fill=c["hair"], outline=outline, width=max(1,int(3*s)))
    if c.get("hair_style") == "long":
        draw.rounded_rectangle((int(cx-48*s), int(fy-207*s), int(cx-34*s), int(fy-133*s)),
                               radius=int(8*s), fill=c["hair"], outline=outline, width=max(1,int(2*s)))
        draw.rounded_rectangle((int(cx+34*s), int(fy-207*s), int(cx+48*s), int(fy-133*s)),
                               radius=int(8*s), fill=c["hair"], outline=outline, width=max(1,int(2*s)))
    elif c.get("hair_style") == "fringe":
        draw.polygon([pt(-43,-205),pt(-30,-225),pt(-13,-205),pt(2,-228),pt(20,-204),pt(39,-220),pt(44,-188)],
                     fill=c["hair"], outline=outline)

    # Face
    eye_y = fy - 192*s
    blink = (time_s % 3.7) < 0.12
    eye_h = max(1, int((1 if blink else 7) * s))
    for ex in (-19, 19):
        draw.ellipse((int(cx+(ex-4)*s), int(eye_y-3*s), int(cx+(ex+4)*s), int(eye_y+eye_h*s)),
                     fill=c["eyes"])
    if emotion == "surprised":
        draw.ellipse((int(cx-5*s), int(fy-174*s), int(cx+5*s), int(fy-160*s)), outline=outline, width=max(1,int(3*s)))
    elif talking:
        draw.ellipse((int(cx-7*s), int(fy-178*s), int(cx+7*s), int(fy-164*s)), fill="#542C36")
    else:
        draw.arc((int(cx-12*s), int(fy-181*s), int(cx+12*s), int(fy-163*s)),
                 10 if emotion == "sad" else 190, 160 if emotion == "sad" else 350,
                 fill=outline, width=max(1,int(3*s)))
    if emotion == "love":
        for ex in (-27, 27):
            draw.ellipse((int(cx+(ex-5)*s), int(fy-179*s), int(cx+(ex+5)*s), int(fy-173*s)), fill="#E98791")


def default_character(name, **overrides):
    return {**DEFAULT_CHARACTER, "name": name, **overrides}
