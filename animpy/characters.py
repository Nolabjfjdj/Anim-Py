import math
from PIL import ImageDraw


DEFAULT_CHARACTER = {
    "name": "Personnage",
    "skin": "#F4C7AE",
    "hair": "#D87532",
    "shirt": "#2378D8",
    "pants": "#263B68",
    "shoes": "#F5F0E8",
    "outline": "#392078",
    "hair_style": "fringe",
}


def _point(cx, fy, x, y, scale):
    return (int(cx + x * scale), int(fy + y * scale))


def _limb(draw, points, color, outline, width, joint_radius=0):
    draw.line(points, fill=outline, width=width + max(3, width // 2), joint="curve")
    draw.line(points, fill=color, width=width, joint="curve")
    if joint_radius:
        for x, y in points[1:-1]:
            r = joint_radius
            draw.ellipse((x-r, y-r, x+r, y+r), fill=color, outline=outline, width=max(2, width // 8))


def draw_character(draw: ImageDraw.ImageDraw, x: float, feet_y: float, character: dict,
                   time_s: float, pose: str = "idle", emotion: str = "neutral",
                   talking: bool = False, scale: float = 1.0):
    c = {**DEFAULT_CHARACTER, **character}
    s = scale
    outline = c["outline"]
    stroke = max(3, int(7 * s))
    walk = math.sin(time_s * 7.5)
    moving = pose in ("walk", "run")
    speed = 13 if pose == "walk" else 21
    bounce = abs(math.cos(time_s * 7.5)) * 5 if moving else math.sin(time_s * 2.4) * 2
    fy = feet_y - bounce * s
    cx = x

    def p(px, py):
        return _point(cx, fy, px, py, s)

    # Legs are drawn behind the body and have visible knees and chunky shoes.
    for side in (-1, 1):
        swing = walk * speed * side if moving else 0
        hip = p(side * 18, -91)
        knee = p(side * 18 + swing * .35, -49)
        ankle = p(side * 18 + swing, -12)
        _limb(draw, [hip, knee, ankle], c["pants"], outline, max(5, int(17*s)), int(7*s))
        sx, sy = ankle
        shoe = (sx-18*s, sy-10*s, sx+18*s, sy+9*s)
        draw.rounded_rectangle(shoe, radius=int(8*s), fill=c["shoes"], outline=outline, width=max(2,int(4*s)))
        draw.line((sx-10*s, sy+2*s, sx+10*s, sy+2*s), fill="#B8B1C4", width=max(1,int(2*s)))

    # Torso: short rounded hoodie/jacket with a central seam.
    body = (cx-43*s, fy-158*s, cx+43*s, fy-76*s)
    draw.rounded_rectangle(body, radius=int(25*s), fill=c["shirt"], outline=outline, width=stroke)
    draw.line((cx, fy-148*s, cx, fy-88*s), fill="#FFFFFF", width=max(2,int(2*s)))
    draw.ellipse((cx-4*s, fy-133*s, cx+4*s, fy-125*s), fill="#F6E7D7")
    draw.arc((cx-28*s, fy-155*s, cx+28*s, fy-105*s), 15, 165, fill="#FFFFFF", width=max(2,int(3*s)))

    # Arms use a simple rig with shoulder, elbow and hand positions.
    arm_swing = walk * 12 if moving else math.sin(time_s*2) * 2
    for side in (-1, 1):
        shoulder = p(side*36, -143)
        if pose == "wave" and side == 1:
            elbow = p(58, -190 + math.sin(time_s*5)*3)
            hand = p(67, -231 + math.sin(time_s*5)*5)
        elif pose == "hug":
            elbow = p(side*47, -111)
            hand = p(side*13, -105)
        else:
            elbow = p(side*(54 + arm_swing*.35), -111)
            hand = p(side*(58 + arm_swing*.6), -82)
        _limb(draw, [shoulder, elbow, hand], c["skin"], outline, max(5,int(13*s)), int(7*s))
        hx, hy = hand
        draw.ellipse((hx-9*s, hy-9*s, hx+9*s, hy+9*s), fill=c["skin"], outline=outline, width=max(2,int(3*s)))

    # Neck and large round head, matching the reference's compact-body proportions.
    draw.rounded_rectangle((cx-13*s, fy-180*s, cx+13*s, fy-151*s),
                           radius=int(7*s), fill=c["skin"], outline=outline, width=max(2,int(3*s)))
    head = (cx-67*s, fy-315*s, cx+67*s, fy-181*s)
    draw.ellipse(head, fill=c["skin"], outline=outline, width=stroke)

    # Hair cap, side locks and separate curved strands.
    hair_top = (cx-68*s, fy-324*s, cx+68*s, fy-220*s)
    draw.pieslice(hair_top, 180, 360, fill=c["hair"], outline=outline, width=max(2,int(4*s)))
    style = c.get("hair_style", "fringe")
    if style in ("fringe", "long"):
        fringe = [p(-60,-270),p(-48,-301),p(-29,-286),p(-8,-316),p(10,-287),p(32,-309),p(56,-278),p(49,-254),p(24,-269),p(0,-255),p(-24,-270)]
        draw.polygon(fringe, fill=c["hair"], outline=outline)
        for offset in (-32, -4, 25):
            draw.arc((cx+(offset-22)*s, fy-318*s, cx+(offset+25)*s, fy-267*s),
                     195, 330, fill="#F3A04E", width=max(2,int(3*s)))
    if style == "long":
        for side in (-1, 1):
            lock = (cx+(side*48-15)*s, fy-278*s, cx+(side*48+16)*s, fy-150*s)
            draw.rounded_rectangle(lock, radius=int(12*s), fill=c["hair"], outline=outline, width=max(2,int(3*s)))
            draw.line((cx+side*48*s, fy-262*s, cx+side*48*s, fy-168*s),
                      fill="#F3A04E", width=max(2,int(3*s)))

    # Face: bold purple eyebrows and tiny eyes, with readable emotions.
    blink = (time_s % 4.1) < .13
    eye_y = fy - 250*s
    for side in (-1, 1):
        ex = cx + side*25*s
        brow_y = fy - (270 if emotion not in ("sad", "surprised") else 267)*s
        if emotion == "angry":
            draw.line((ex-10*s,brow_y-3*s,ex+8*s,brow_y+2*s), fill=outline, width=max(3,int(5*s)))
        elif emotion == "sad":
            draw.line((ex-9*s,brow_y+2*s,ex+8*s,brow_y-4*s), fill=outline, width=max(3,int(5*s)))
        else:
            draw.line((ex-9*s,brow_y,ex+8*s,brow_y), fill=outline, width=max(3,int(5*s)))
        if blink:
            draw.line((ex-6*s,eye_y,ex+6*s,eye_y), fill=outline, width=max(2,int(4*s)))
        else:
            draw.ellipse((ex-5*s,eye_y-5*s,ex+5*s,eye_y+6*s), fill=outline)

    if emotion == "surprised":
        draw.ellipse((cx-7*s,fy-222*s,cx+7*s,fy-202*s), fill="#54234E", outline=outline, width=max(2,int(3*s)))
    elif talking:
        mouth_h = 13 + 5*abs(math.sin(time_s*11))
        draw.ellipse((cx-10*s,fy-224*s,cx+10*s,fy-(224-mouth_h)*s), fill="#54234E", outline=outline, width=max(1,int(2*s)))
    elif emotion == "happy" or emotion == "love":
        draw.arc((cx-15*s,fy-231*s,cx+15*s,fy-207*s), 5, 175, fill=outline, width=max(3,int(4*s)))
    elif emotion == "sad":
        draw.arc((cx-14*s,fy-216*s,cx+14*s,fy-198*s), 190, 350, fill=outline, width=max(3,int(4*s)))
    else:
        draw.line((cx-10*s,fy-214*s,cx+10*s,fy-214*s), fill=outline, width=max(2,int(3*s)))

    if emotion == "love":
        for side in (-1,1):
            ex = cx + side*42*s
            ey = fy-225*s
            r = 5*s
            draw.ellipse((ex-r,ey-r,ex+r,ey+r), fill="#E8759B")
